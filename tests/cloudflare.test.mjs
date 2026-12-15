import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { generateKeyPair, SignJWT } from 'jose';
import { handle, identify, googleReady } from '../cloudflare/worker.mjs';
import { projectConfig } from '../frontend/src/services/firebaseProject.js';
import { deliver, webhook } from '../cloudflare/messages.mjs';
import { save,snapshot } from '../cloudflare/store.mjs';
import { vehicleCode } from '../frontend/src/domain/fleet.js';

function fixture() {
  const sql=new DatabaseSync(':memory:');
  sql.exec(readFileSync(new URL('../cloudflare/migrations/0001_fleet.sql',import.meta.url),'utf8'));
  const DB={
    prepare(query) {
      const cmd=sql.prepare(query);
      let args=[];
      return {bind(...values){args=values;return this;},first:()=>cmd.get(...args),run:()=>({meta:cmd.run(...args)}),all:()=>({results:cmd.all(...args)})};
    },
    batch(statements){
      sql.exec('BEGIN');
      try { const result=statements.map(s=>s.all()); sql.exec('COMMIT');return result; }
      catch(e){sql.exec('ROLLBACK');throw e;}
    }
  };
  const env={DB,MANAGER_EMAILS:'owner@example.com'};
  const api=async (action,data,revision,role='owner',path='/api/fleet')=>{
    const request=new Request('https://example.com'+path,{method:action?'POST':'GET',headers:{'content-type':'application/json',authorization:role?'Bearer '+role:''},body:action?JSON.stringify({action,data,revision,...(path.endsWith('tracking')?data:{})}):undefined});
    const response=await handle(request,env,{},async user=>({email:user+'@example.com',uid:user}));
    return {status:response.status,...await response.json()};
  };
  return {env,api};
}

test('Owner setup is closed by default and a real signed Firebase Google identity is required',async()=>{
  const {env,api}=fixture();
  assert.equal((await api(null,null,null,'')).status,401);
  assert.equal((await api(null,null,null,'unknown')).status,403);
  delete env.MANAGER_EMAILS;
  assert.equal((await api()).status,503);
  const {publicKey,privateKey}=await generateKeyPair('RS256');
  const sign=provider=>new SignJWT({auth_time:Math.floor(Date.now()/1000),email:'owner@example.com',email_verified:true,firebase:{sign_in_provider:provider}}).setProtectedHeader({alg:'RS256'}).setSubject('owner').setAudience('demo').setIssuer('https://securetoken.google.com/demo').setIssuedAt().setExpirationTime('10m').sign(privateKey);
  const token=await sign('google.com');
  assert.equal((await identify(token,'demo',publicKey)).uid,'owner');
  await assert.rejects(identify(token,'other',publicKey));
  await assert.rejects(identify(await sign('password'),'demo',publicKey));
});

test('Google entry requires an owner and the exact Firebase-authorized host', async()=>{
  const env={FIREBASE_PROJECT_ID:projectConfig.projectId};
  let count=0;
  const lookup=async()=>{
    count++;
    return Response.json({projectId:projectConfig.appId.split(':')[1],authorizedDomains:['fleet.example.com']});
  };
  const cache={};
  assert.equal(await googleReady(env,'fleet.example.com',lookup,cache),false);
  assert.equal(count,0);
  env.MANAGER_EMAILS='owner@example.com';
  assert.equal(await googleReady(env,'other.example.com',lookup,cache),false);
  assert.equal(await googleReady(env,'fleet.example.com',lookup,cache),true);
  assert.equal(count,1);
  cache.expires=0;
  assert.equal(await googleReady(env,'fleet.example.com',async()=>new Response(null,{status:503}),cache),false);
});

test('A reserved driver account sees no draft or alerts before roster linking',async()=>{
  const {env,api}=fixture();
  const state=await snapshot(env.DB);
  state.fleet.members.push({id:'pilot',role:'Driver',email:'driver@example.com',driverId:''});
  state.fleet.trips.push({id:'draft',driverId:'',status:'Draft'});
  state.fleet.notifications.push({id:'a',channel:'In-app',tripId:'draft'});
  await save(env.DB,state,[]);
  const user=await api(null,null,null,'driver','/api/session');
  assert.equal(user.awaitingRoster,true);
  const {fleet}=await api(null,null,null,'driver');
  assert.deepEqual(fleet.trips,[]);
  assert.deepEqual(fleet.notifications,[]);
  assert.equal((await api('markRead',{},1,'driver')).status,403);
  assert.equal((await api('acceptTrip',{id:'draft'},1,'driver')).status,403);
  const driver=(await api('addDriver',{name:'Test',license:'ABC',expiryDate:'2099-01-01'},1)).fleet.drivers[0];
  await api('setRole',{role:'Driver',driverId:driver.id,email:user.email},2);
  assert.equal((await api(null,null,null,'driver','/api/session')).awaitingRoster,false);
});

test('D1 persists the full handoff, driver scope, QR and customer tracking without live notifications',async()=>{
  const {api}=fixture();
  const vehicle=(await api('addVehicle',{reg:'TEST-10',capacity:1200},0)).fleet.vehicles[0];
  const driver=(await api('addDriver',{name:'Test',license:'ABC',email:'driver@example.com',expiryDate:'2099-01-01'},1)).fleet.drivers[0];
  assert.equal((await api('setRole',{email:'driver@example.com',driverId:driver.id,role:'Driver'},2)).revision,3);
  const assigned=await api('dispatch',{source:'Pune',destination:'Mumbai',distance:150,cargoWeight:1100,vehicleId:vehicle.id,driverId:driver.id},3);
  const trip=assigned.fleet.trips[0];
  const id=trip.id;
  assert.equal(assigned.fleet.notifications.find(n=>n.channel==='Email').status,'disabled');
  const view=(await api(null,null,null,'driver')).fleet;
  assert.equal(view.vehicles.length,0);
  assert.equal(view.trips[0].qrIssue,undefined);
  assert.equal((await api('setRole',{email:'driver@example.com',role:'Fleet Manager'},4,'driver')).status,403);
  assert.equal((await api('acceptTrip',{id},4,'driver')).revision,5);
  assert.equal((await api('checkIn',{id,code:vehicleCode(trip)},5,'driver')).revision,6);
  const shared=await api('share',{id,hours:1},6);
  const key=shared.fleet.trips[0].share.key;
  const tracking=()=>api('track',{key},null,'','/api/fleet/tracking');
  const shipment=(await tracking()).shipment;
  assert.equal(shipment.status,'In Transit');
  assert.equal(shipment.driverId,undefined);
  assert.equal((await api('revokeLink',{id},7)).revision,8);
  assert.equal((await tracking()).status,404);
  assert.equal((await api('deliverTrip',{id},8,'driver')).revision,9);
  assert.equal((await api('completeTrip',{id},9)).fleet.vehicles[0].status,'Available');
});

test('Stale D1 writers roll back before creating duplicate notifications',async()=>{
  const {env,api}=fixture();
  const stale=await snapshot(env.DB);
  await api('addVehicle',{reg:'MH10',capacity:1500},0);
  await assert.rejects(save(env.DB,stale,[{id:'extra',channel:'Email'}]),/valid_revision/);
  assert.equal((await snapshot(env.DB)).deliveries.length,0);
  assert.equal((await api()).revision,1);
});

test('Gmail uses an OAuth grant once and records submission without claiming delivery',async()=>{
  const {env}=fixture();
  Object.assign(env,{ENABLE_EMAIL:'true',GMAIL_CLIENT_ID:'test',GMAIL_CLIENT_SECRET:'test',GMAIL_REFRESH_TOKEN:'test'});
  const n={id:'mail',channel:'Email',message:'Pune → Mumbai',event:'Assigned'};
  await save(env.DB,await snapshot(env.DB),[n]);
  const calls=[];
  const send=async(url,opts)=>{ calls.push([url,opts]);return Response.json(calls.length===1?{access_token:'test'}:{id:'ok'}); };
  for(let i=0;i<2;i++) await deliver(env,n,{email:'driver@example.com'},send);
  assert.equal(calls.length,2);
  assert.match(Buffer.from(JSON.parse(calls[1][1].body).raw,'base64url').toString(),/Pune → Mumbai/);
  assert.equal((await snapshot(env.DB)).deliveries[0].status,'submitted');
});

test('WhatsApp requires a signed recent inbound message, honours STOP and records delivery',async()=>{
  const {env}=fixture();
  Object.assign(env,{ENABLE_WHATSAPP:'true',WA_PHONE_ID:'12345',WA_VERSION:'v24.0',WA_TOKEN:'test',WA_VERIFY_TOKEN:'test',WA_APP_SECRET:'test'});
  const url=new URL('https://example.com/api/whatsapp');
  const emit=async event=>{
    const raw=JSON.stringify({object:'whatsapp_business_account',entry:[{changes:[{value:{metadata:{phone_number_id:'12345'},...event}}]}]});
    const key=await crypto.subtle.importKey('raw',Buffer.from('test'),{name:'HMAC',hash:'SHA-256'},false,['sign']);
    const signature='sha256='+Buffer.from(await crypto.subtle.sign('HMAC',key,Buffer.from(raw))).toString('hex');
    return webhook(env,url,raw,signature);
  };
  const message=(body,age)=>emit({messages:[{type:'text',text:{body},from:'919000000000',timestamp:Math.floor(Date.now()/1000)-age}]});
  const driver={whatsapp:true,phone:'+919000000000'};
  const calls=[];
  async function dispatch(id) {
    const n={id,channel:'WhatsApp',message:'Assigned'};
    await save(env.DB,await snapshot(env.DB),[n]);
    await deliver(env,n,driver,async (url,opts)=>{calls.push(JSON.parse(opts.body));return Response.json({messages:[{id:'wa1'}]});});
  }
  assert.equal((await webhook(env,url,'{}','invalid')).status,403);
  await dispatch('missing');
  await message('Hi',90000);
  await dispatch('expired');
  await message('START',30);
  await dispatch('ok');
  await emit({statuses:[{status:'delivered',id:'wa1'}]});
  await message('STOP',4);
  await dispatch('stopped');
  assert.equal(calls.length,1);
  assert.equal(calls[0].type,'text');
  assert.equal((await snapshot(env.DB)).deliveries.find(d=>d.id==='ok').status,'delivered');
});
