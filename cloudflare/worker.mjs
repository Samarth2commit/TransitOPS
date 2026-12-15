import { createRemoteJWKSet, jwtVerify } from 'jose';
import { applyAction } from '../frontend/src/domain/fleet.js';
import { publicTrip } from '../frontend/src/domain/operations.js';
import { permitted, scopeFleet } from './permissions.mjs';
import { snapshot, save, addStatuses } from './store.mjs';
import { channels, deliver, webhook } from './messages.mjs';
import { projectConfig } from '../frontend/src/services/firebaseProject.js';

const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com'));
const json = (body,status=200) => Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const error = (status,message) => json({error:message},status);
const denied = () => error(403,'Your account does not have access to this operation.');
const conflict = () => error(409,'Fleet changed. Refresh and try again.');
const managers = env => (env.MANAGER_EMAILS || '').toLowerCase().split(',').map(s=>s.trim()).filter(Boolean);

// The sign-in button can appear after domain activation without another deployment.
// This is a readiness hint only. Every private request still needs a verified ID token.
const projectCache={};
export async function googleReady(env,hostname,send=fetch,cache=projectCache) {
  if (!managers(env).length || env.FIREBASE_PROJECT_ID!==projectConfig.projectId) return false;
  try {
    if (!(cache.expires>Date.now())) {
      const ac=new AbortController();
      const timer=setTimeout(()=>ac.abort(),4000);
      let response;
      try {
        response=await send('https://identitytoolkit.googleapis.com/v1/projects?key='+projectConfig.apiKey,
          {headers:{Referer:'https://'+hostname+'/'},signal:ac.signal,redirect:'manual'});
      } finally { clearTimeout(timer); }
      if (!response.ok) return false;
      const details=await response.json();
      if (String(details.projectId)!==projectConfig.appId.split(':')[1] || !Array.isArray(details.authorizedDomains)) return false;
      cache.domains=details.authorizedDomains;
      cache.expires=Date.now()+60000;
    }
    return cache.domains.includes(hostname);
  } catch { return false; }
}

export async function identify(token,project,key=keys) {
  const {payload:p} = await jwtVerify(token,key,{
    issuer:'https://securetoken.google.com/'+project,audience:project,algorithms:['RS256'],
    requiredClaims:['sub','exp','iat','auth_time'],maxTokenAge:3600,clockTolerance:15
  });
  if (!p.sub || p.sub.length>128 || !Number.isFinite(p.auth_time) || p.auth_time>Date.now()/1000+15 ||
    p.firebase?.sign_in_provider!=='google.com' || p.email_verified!==true || !p.email) throw Error('Invalid Google identity');
  return {uid:p.sub,email:p.email.toLowerCase(),name:p.name || p.email};
}

async function readBody(request,limit) {
  if (!request.headers.get('content-type')?.startsWith('application/json')) throw Error();
  if (Number(request.headers.get('content-length'))>limit) throw Error();
  const reader = request.body.getReader();
  const bytes = new Uint8Array(limit);
  let size = 0;
  for (;;) {
    const {done,value} = await reader.read();
    if (done) break;
    if (size+value.length>limit) { await reader.cancel(); throw Error(); }
    bytes.set(value,size);
    size+=value.length;
  }
  return new TextDecoder().decode(bytes.subarray(0,size));
}

export async function handle(request,env,ctx,authenticate=identify) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;
  const db = env.DB;
  if (path==='/api/health' && method==='GET') {
    const state = await db.prepare('SELECT id FROM fleet_state WHERE id=1').first();
    return json({status:state?'ok':'unavailable',database:'D1',google:!!state && await googleReady(env,url.hostname),...channels(env)},state?200:503);
  }
  if (path==='/api/whatsapp' && channels(env).whatsapp) {
    if (method==='GET') return webhook(env,url);
    if (method==='POST') {
      let raw;
      try { raw=await readBody(request,256*1024); } catch { return error(400,'Invalid webhook.'); }
      return webhook(env,url,raw,request.headers.get('x-hub-signature-256'));
    }
  }
  if (path==='/api/fleet/tracking' && method==='POST') {
    let key;
    try { key=JSON.parse(await readBody(request,1024)).key; } catch { return error(400,'Missing tracking key.'); }
    if (typeof key!=='string' || !/^[0-9a-f-]{36}$/.test(key)) return error(404,'Shipment unavailable.');
    const row = await db.prepare("SELECT payload FROM records WHERE collection='trips' AND json_extract(payload,'$.share.key')=?").bind(key).first();
    const shipment=publicTrip(row && JSON.parse(row.payload),new Date().toISOString());
    return shipment?json({shipment}):error(404,'Shipment unavailable.');
  }
  if (!(path==='/api/session' && method==='GET') && !(path==='/api/fleet' && ['GET','POST'].includes(method))) return error(404,'Unknown API route.');
  const token=request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return error(401,'Sign in with Google to continue.');
  const owners=managers(env);
  if (!owners.length) return error(503,'Shared sign-in is pending activation. Explore the local demo.');
  let user;
  try { user=await authenticate(token,env.FIREBASE_PROJECT_ID); } catch { return error(401,'Please sign in again.'); }
  const state=await snapshot(db);
  const {fleet,revision}=state;
  const member=owners.includes(user.email)?{role:'Fleet Manager'}:fleet.members.find(m=>m.email===user.email);
  if (!member) return denied();
  if (path==='/api/session') return json({...user,role:member.role,awaitingRoster:member.role==='Driver'&&!member.driverId});
  const flags=channels(env);
  const view=(revision,message)=>{
    addStatuses(fleet,state.deliveries);
    return json({revision,channels:flags,fleet:scopeFleet(fleet,member,user.uid),message});
  };
  if (method==='GET') return view(revision);
  let body;
  try { body=JSON.parse(await readBody(request,72*1024)); } catch { return error(400,'Invalid or oversized update.'); }
  if (body?.revision!==revision) return conflict();
  const {action,data={}}=body;
  if (typeof action!=='string'||!data||typeof data!=='object'||Array.isArray(data)) return error(400,'Invalid update.');
  if (!permitted(member,action,data,fleet)) return denied();
  if (action==='setRole' && [user.email,...owners].includes(String(data.email).trim().toLowerCase())) return denied();
  const start=fleet.notifications.length;
  let message;
  try {
    const issue=['dispatch','share'].includes(action)?crypto.randomUUID():'';
    message=applyAction(fleet,action,data,crypto.randomUUID(),new Date().toISOString(),flags,user.uid,issue);
  } catch(e) { return error(400,e.message); }
  const pending=fleet.notifications.slice(0,fleet.notifications.length-start).filter(n=>n.status==='pending');
  try { await save(db,state,pending); } catch(e) {
    if (String(e.message).includes('valid_revision')) return conflict();
    throw e;
  }
  for (const n of pending) {
    const trip=fleet.trips.find(t=>t.id===n.tripId);
    const driver=fleet.drivers.find(d=>d.id===trip?.driverId);
    ctx.waitUntil(deliver(env,n,driver));
  }
  return view(revision+1,message);
}

export default {
  async fetch(request,env,ctx) {
    try { return await handle(request,env,ctx); }
    catch { return error(503,'Could not confirm the update. Refresh before retrying.'); }
  }
};
