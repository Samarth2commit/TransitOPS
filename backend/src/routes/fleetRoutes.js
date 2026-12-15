const express = require('express');
const { verifyIdentity } = require('../middleware/authMiddleware');

const router = express.Router();
router.post('/tracking',async(req,res)=>{
  const key=req.body?.key;
  if(!sheetsConfigured() || typeof key!=='string' || !/^[a-f0-9-]{36}$/i.test(key))return res.sendStatus(404);
  try {
    const response=await fetch(process.env.SHEETS_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'track',secret:process.env.SHEETS_SECRET,data:{key}}),signal:AbortSignal.timeout(15000)});
    const {shipment}=await response.json();
    if(!shipment)return res.sendStatus(404);
    res.json({shipment});
  } catch {res.sendStatus(503);}
});
router.use(verifyIdentity);

function sheetsConfigured() {
  return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(process.env.SHEETS_URL) &&
    process.env.SHEETS_SECRET?.length >= 32;
}

async function requestFleet(req, res, session = false) {
  if (session && req.user.role) return res.json(req.user);
  if (!req.user.role && !sheetsConfigured()) return res.status(403).json({error:'This account does not have access to this fleet.'});
  if (!sheetsConfigured()) {
    return res.status(503).json({ error: 'Google Sheets is not configured. Check SHEETS_URL and SHEETS_SECRET on the server.' });
  }
  const { action, data, revision } = req.method === 'GET' ? { action: session ? 'session' : 'read' } : req.body || {};
  if (typeof action !== 'string' || (action !== 'read' && !Number.isSafeInteger(revision))) {
    return res.status(400).json({ error: 'Expected a fleet action and revision.' });
  }
  try {
    const response = await fetch(process.env.SHEETS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: process.env.SHEETS_SECRET, action, data, revision, actor: req.user.email, actorId: req.user.uid, manager: req.user.role === 'Fleet Manager' }),
      signal: AbortSignal.timeout(25000)
    });
    if (!response.ok) throw new Error('Sheets request failed');
    const result = await response.json();
    if (result.error && [400, 403, 409, 503].includes(result.status)) {
      return res.status(result.status).json({ error: result.error });
    }
    if (session && ['Driver','Financial Analyst','Safety Officer','Fleet Manager'].includes(result.role)) return res.json({...req.user, role: result.role});
    if (!result.fleet || !Number.isSafeInteger(result.revision)) throw new Error('Unexpected response');
    res.json({ fleet: result.fleet, revision: result.revision, message: result.message, channels: result.channels });
  } catch {
    res.status(502).json({ error: 'Could not confirm the Sheets response. Refresh the fleet before trying again.' });
  }
}

router.get('/', (req, res) => requestFleet(req, res));
router.post('/', (req, res) => requestFleet(req, res));
module.exports = { router, sheetsConfigured, session: (req,res) => requestFleet(req,res,true) };
