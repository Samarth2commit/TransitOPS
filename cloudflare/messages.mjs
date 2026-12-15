import { setDelivery } from './store.mjs';

const text = value => new TextEncoder().encode(value);
const val = v => (v || '').trim();
const metaReady = env => Boolean(val(env.ENABLE_WHATSAPP)==='true' && env.WA_APP_SECRET && env.WA_VERIFY_TOKEN && env.WA_TOKEN && /^\d+$/.test(val(env.WA_PHONE_ID)) && /^v\d+\.\d+$/.test(val(env.WA_VERSION)));
const twilioReady = env => Boolean(val(env.ENABLE_WHATSAPP)==='true' && val(env.TWILIO_ACCOUNT_SID) && val(env.TWILIO_AUTH_TOKEN) && /^\+[1-9]\d{7,14}$/.test(val(env.TWILIO_WHATSAPP_FROM)));
export function channels(env) {
  return {
    email:Boolean(val(env.GMAIL_CLIENT_ID) && val(env.GMAIL_CLIENT_SECRET) && val(env.GMAIL_REFRESH_TOKEN) && val(env.ENABLE_EMAIL)==='true'),
    whatsapp:metaReady(env)||twilioReady(env)
  };
}

async function post(url,body,token,send) {
  const headers=token?{Authorization:'Bearer '+token,'Content-Type':'application/json'}:{};
  const result=await send(url,{method:'POST',headers,body:token?JSON.stringify(body):body,redirect:'manual',signal:AbortSignal.timeout(9000)});
  return result.ok ? result.json() : null;
}

async function gmail(env,n,driver,send) {
  if (!/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(driver.email)) return {status:'invalid address'};
  const auth=await post('https://oauth2.googleapis.com/token',new URLSearchParams({
    client_id:env.GMAIL_CLIENT_ID,client_secret:env.GMAIL_CLIENT_SECRET,
    grant_type:'refresh_token',refresh_token:env.GMAIL_REFRESH_TOKEN
  }),null,send);
  if (!auth?.access_token) return {status:'reconnect Gmail'};
  const mime=['To: '+driver.email,'Subject: TransitOPS - '+n.event,'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: 8bit','',n.message].join('\r\n');
  const raw=btoa(String.fromCharCode(...text(mime))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  const sent=await post('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{raw},auth.access_token,send);
  return {status:sent?.id?'submitted':'failed',provider:sent?.id};
}

async function twilioWhatsapp(env,n,driver,send) {
  const sid=val(env.TWILIO_ACCOUNT_SID),token=val(env.TWILIO_AUTH_TOKEN),from=val(env.TWILIO_WHATSAPP_FROM),csid=val(env.TWILIO_CONTENT_SID);
  const url='https://api.twilio.com/2010-04-01/Accounts/'+encodeURIComponent(sid)+'/Messages.json';
  const auth=btoa(sid+':'+token);
  const body=new URLSearchParams({
    From:'whatsapp:'+from,
    To:'whatsapp:'+driver.phone,
    ...(csid
      ? {ContentSid:csid,ContentVariables:JSON.stringify({'1':n.event||'TransitOPS','2':n.message})}
      : {Body:n.message})
  });
  const result=await send(url,{method:'POST',headers:{Authorization:'Basic '+auth},body,redirect:'manual',signal:AbortSignal.timeout(9000)});
  if (!result.ok) return {status:'failed'};
  const sent=await result.json();
  return {status:sent?.sid?'submitted':'failed',provider:sent?.sid};
}

async function whatsapp(env,n,driver,send) {
  if (!driver.whatsapp || !/^\+[1-9]\d{7,14}$/.test(driver.phone)) return {status:'no consent'};
  if (!metaReady(env) && twilioReady(env)) return twilioWhatsapp(env,n,driver,send);
  const phone=driver.phone.slice(1);
  const window=await env.DB.prepare('SELECT * FROM conversations WHERE phone=?').bind(phone).first();
  if (window?.stopped) return {status:'opted out'};
  const elapsed=Date.now() - window?.last_inbound;
  // Free-form service messages only. Allow five minutes for delivery before the window closes.
  if (!(elapsed>=0 && elapsed<24*3600000-300000)) return {status:'awaiting driver message'};
  const sent=await post('https://graph.facebook.com/'+env.WA_VERSION+'/'+env.WA_PHONE_ID+'/messages',{
    messaging_product:'whatsapp',to:phone,type:'text',text:{preview_url:false,body:n.message}
  },env.WA_TOKEN,send);
  const provider=sent?.messages?.[0]?.id;
  return {status:provider?'submitted':'failed',provider};
}

export async function deliver(env,n,driver,send=fetch) {
  const db=env.DB;
  const lock=await db.prepare("UPDATE delivery SET status='sending' WHERE id=? AND status='pending'").bind(n.id).run();
  if (!lock.meta.changes) return;
  let result={status:'disabled'};
  try {
    if (n.channel==='Email' && channels(env).email) result=await gmail(env,n,driver,send);
    if (n.channel==='WhatsApp' && channels(env).whatsapp) result=await whatsapp(env,n,driver,send);
  } catch { result={status:'unconfirmed'}; }
  await setDelivery(db,n.id,result.status,result.provider);
}

async function signed(raw,signature,secret) {
  if (!/^sha256=[0-9a-f]{64}$/.test(signature)) return false;
  const key=await crypto.subtle.importKey('raw',text(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  const bytes=Uint8Array.from(signature.slice(7).match(/../g),hex=>parseInt(hex,16));
  return crypto.subtle.verify('HMAC',key,bytes,text(raw));
}

export async function webhook(env,url,raw,signature) {
  const db=env.DB;
  const denied=()=>new Response(null,{status:403});
  if (raw===undefined) {
    const q=url.searchParams;
    if (q.get('hub.mode')!=='subscribe'||q.get('hub.verify_token')!==env.WA_VERIFY_TOKEN) return denied();
    return new Response(q.get('hub.challenge'),{headers:{'Content-Type':'text/plain','Cache-Control':'no-store'}});
  }
  if (!await signed(raw,signature,env.WA_APP_SECRET)) return denied();
  const body=JSON.parse(raw);
  if (body.object!=='whatsapp_business_account') return denied();
  for (const entry of body.entry||[]) for (const {value} of entry.changes||[]) {
    if (value?.metadata?.phone_number_id!==env.WA_PHONE_ID) continue;
    for (const msg of value.messages||[]) {
      const time=Number(msg.timestamp)*1000;
      if (msg.type!=='text'||!/^\d{8,15}$/.test(msg.from)||!(time>0&&time<=Date.now()+30000)) continue;
      const command=msg.text?.body?.trim().toUpperCase();
      const stop=['STOP','UNSUBSCRIBE'].includes(command)?1:0;
      await db.prepare('INSERT INTO conversations(phone,last_inbound,stopped) VALUES (?,?,?) ON CONFLICT(phone) DO UPDATE SET last_inbound=excluded.last_inbound, stopped=CASE WHEN ? THEN excluded.stopped ELSE conversations.stopped END WHERE excluded.last_inbound>conversations.last_inbound OR (excluded.last_inbound=conversations.last_inbound AND excluded.stopped=1)').bind(msg.from,time,stop,stop||command==='START'?1:0).run();
    }
    for (const s of value.statuses||[]) {
      const order=['submitted','sent','failed','delivered','read'];
      if (!s.id||order.indexOf(s.status)<1) continue;
      const row=await db.prepare("SELECT id,status FROM delivery WHERE provider_id=? AND channel='WhatsApp'").bind(s.id).first();
      if (row && order.indexOf(row.status)<order.indexOf(s.status)) await setDelivery(db,row.id,s.status);
    }
  }
  return new Response('OK');
}
