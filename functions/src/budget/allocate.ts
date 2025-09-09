import { secureCall } from '../guard.js';
import { getFirestore } from 'firebase-admin/firestore';

type Env = { id:string; type:'fixed'|'percent'|'sinking'|'goal'|'buffer'; priority:number; rule:any };
export function allocate(netC:number, envs:Env[]){
  let remaining = netC; const out:Record<string,number> = {};
  const order = (t:Env['type'])=>envs.filter(e=>e.type===t).sort((a,b)=>a.priority-b.priority);
  for(const e of order('fixed')){ const amt = Math.max(0, e.rule.amountC||0); const f = Math.min(amt, remaining); out[e.id]=(out[e.id]||0)+f; remaining-=f; }
  for(const e of [...order('sinking'), ...order('goal')]){ const need = Math.max(e.rule.minFundC||0, e.rule.estimateC||0); const f = Math.min(need, remaining); out[e.id]=(out[e.id]||0)+f; remaining-=f; }
  const pct = order('percent'); const total = pct.reduce((a,e)=>a+(e.rule.percent||0),0) || 1;
  for(const e of pct){ const f = Math.floor(remaining * (e.rule.percent||0)/total); out[e.id]=(out[e.id]||0)+f; }
  const funded = Object.values(out).reduce((a,b)=>a+b,0); remaining = netC - funded;
  const buffer = envs.find(e=>e.type==='buffer'); if (buffer) out[buffer.id]=(out[buffer.id]||0)+Math.max(0,remaining);
  return out;
}

export const allocatePaycheck = secureCall('allocatePaycheck', async ({ uid, data })=>{
  const { sid, netC } = data as { sid:string; netC:number };
  const db = getFirestore();
  const envSnap = await db.collection('spaces').doc(sid).collection('envelopes').where('active','==',true).get();
  const envs = envSnap.docs.map(d=>({ id:d.id, ...(d.data() as any) })) as Env[];
  const result = allocate(netC, envs);
  const etx = db.collection('spaces').doc(sid).collection('envelopeTx');
  const batch = db.batch(); const ts = new Date();
  for(const [eid, fundC] of Object.entries(result)) if (fundC>0) batch.set(etx.doc(), { eid, kind:'fund', amountC: fundC, ts });
  await batch.commit();
  return { allocations: result };
});
