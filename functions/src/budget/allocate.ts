import { secureCall } from '../guard.js';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

export type Env = {
  id: string;
  name: string;
  type: 'fixed' | 'percent' | 'sinking' | 'goal' | 'buffer';
  priority: number;
  rule: { amountC?: number; percent?: number; targetC?: number; deadline?: string; minFundC?: number };
  active?: boolean;
};

/** Pure allocator (no I/O). */
export function allocate(netC: number, envs: Env[], ctx?: { todayISO?: string; schedule?: any }) {
  let remaining = Math.max(0, Math.floor(netC));
  const out: Record<string, number> = {};
  const order = (t: Env['type']) => envs.filter(e => e.type === t && e.active !== false).sort((a, b) => a.priority - b.priority);

  // 1) Fixed
  for (const e of order('fixed')) {
    const amt = Math.max(0, Math.floor(e.rule.amountC || 0));
    const f = Math.min(amt, remaining);
    out[e.id] = (out[e.id] || 0) + f; remaining -= f;
  }
  // 2) Sinking / Goal
  for (const e of [...order('sinking'), ...order('goal')]) {
    const need = Math.max(Math.floor(e.rule.minFundC || 0), estimateNeededPerPay(e, ctx));
    const f = Math.min(need, remaining);
    out[e.id] = (out[e.id] || 0) + f; remaining -= f;
  }
  // 3) Percent
  const pct = order('percent'); const total = pct.reduce((a, e) => a + (e.rule.percent || 0), 0) || 1;
  for (const e of pct) {
    const f = Math.floor(remaining * (e.rule.percent || 0) / total);
    out[e.id] = (out[e.id] || 0) + f;
  }
  // Residue → buffer
  const funded = Object.values(out).reduce((a, b) => a + b, 0);
  remaining = netC - funded;
  const buffer = envs.find(e => e.type === 'buffer');
  if (buffer) out[buffer.id] = (out[buffer.id] || 0) + Math.max(0, remaining);
  return out; // eid -> cents
}

/** Rough needed-per-pay estimate for sinking/goal. */
function estimateNeededPerPay(e: Env, ctx?: { todayISO?: string; schedule?: any }) {
  const target = Math.max(0, Math.floor(e.rule.targetC || 0));
  if (!target) return Math.max(0, Math.floor(e.rule.minFundC || 0));
  const todayISO = ctx?.todayISO || new Date().toISOString().slice(0, 10);
  const periods = Math.max(1, remainingPayPeriods(todayISO, e.rule.deadline || undefined, ctx?.schedule));
  return Math.ceil(target / periods);
}

/** Count pay periods until deadline (very coarse). */
function remainingPayPeriods(todayISO: string, deadline?: string, schedule?: { kind: string }) {
  if (!deadline) return 6; // default 6 periods horizon
  const today = new Date(todayISO + 'T00:00:00Z').getTime();
  const end = new Date(deadline.length === 7 ? deadline + '-28' : deadline).getTime();
  const days = Math.max(1, Math.floor((end - today) / 86_400_000));
  switch (schedule?.kind) {
    case 'weekly': return Math.ceil(days / 7);
    case 'biweekly': return Math.ceil(days / 14);
    case 'semimonthly': return Math.ceil(days / 15);
    default: return Math.ceil(days / 30);
  }
}

/**
 * allocatePaycheck – commits ledger entries based on provided netC.
 * Body: { sid, netC }
 */
export const allocatePaycheck = secureCall('allocatePaycheck', async ({ data }) => {
  const { sid, netC } = data as { sid: string; netC: number };
  const db = getFirestore();
  const envSnap = await db.collection('spaces').doc(sid).collection('envelopes').where('active', '==', true).get();
  const envs = envSnap.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as Env[];
  const result = allocate(netC, envs);
  const etx = db.collection('spaces').doc(sid).collection('envelopeTx');
  const batch = db.batch(); const ts = new Date();
  for (const [eid, fundC] of Object.entries(result)) if (fundC > 0) batch.set(etx.doc(), { eid, kind: 'fund', amountC: fundC, ts });
  await batch.commit();
  return { allocations: result };
});
