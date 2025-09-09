import { secureCall } from '../guard.js';
import { getFirestore } from 'firebase-admin/firestore';
import { allocate, Env } from './allocate.js';

export const projectCashflow = secureCall('projectCashflow', async ({ data }) => {
  const { sid, months = 2 } = data as { sid: string; months?: number };
  const db = getFirestore();
  const budgetDoc = await db.collection('spaces').doc(sid).collection('budgets').doc('default').get();
  const budget = budgetDoc.exists ? (budgetDoc.data() as any) : { paySchedule: { kind: 'biweekly', anchorDate: new Date().toISOString().slice(0, 10) } };
  const envSnap = await db.collection('spaces').doc(sid).collection('envelopes').where('active', '==', true).get();
  const envs = envSnap.docs.map(d => ({ id: d.id, ...(d.data() as any) })) as Env[];
  const payDates = computeUpcomingPaydates(budget.paySchedule, months);

  const projections: any[] = [];
  for (const payDate of payDates) {
    const expectedNetC = await estimateNetForPaydate(db, sid, payDate); // stubbed for now
    const allocations = allocate(expectedNetC, envs, { todayISO: payDate, schedule: budget.paySchedule });
    const total = Object.values(allocations).reduce((a, b) => a + b, 0);
    projections.push({ payDate, expectedNetC, allocations, surplusC: Math.max(0, expectedNetC - total), shortfallC: Math.max(0, total - expectedNetC) });
  }
  await db.collection('spaces').doc(sid).collection('cashflow').doc(payDates[0].slice(0, 7)).set({ month: payDates[0].slice(0, 7), projections, computedAt: new Date() }, { merge: true });
  return { projections };
});

function computeUpcomingPaydates(schedule: { kind: string; anchorDate: string; semimonthDays?: number[] }, months: number) {
  const out: string[] = [];
  const start = new Date().toISOString().slice(0, 10);
  const anchor = new Date(schedule.anchorDate + 'T00:00:00Z').getTime();
  const now = new Date(start + 'T00:00:00Z').getTime();
  const horizon = now + months * 30 * 86_400_000;
  let t = anchor;
  const step = (days: number) => { t += days * 86_400_000; };
  const pushIfFuture = () => { if (t >= now && t <= horizon) out.push(new Date(t).toISOString().slice(0, 10)); };

  if (schedule.kind === 'semimonthly') {
    // naive generator: 1st/15th like cadence
    const days = schedule.semimonthDays || [1, 15];
    let cur = new Date(); cur.setDate(1); cur.setHours(0, 0, 0, 0);
    for (let m = 0; m < months + 1; m++) {
      for (const d of days) {
        const dt = new Date(cur.getTime()); dt.setDate(d);
        const iso = dt.toISOString().slice(0, 10);
        if (dt.getTime() >= now && dt.getTime() <= horizon) out.push(iso);
      }
      cur.setMonth(cur.getMonth() + 1);
    }
    return out.sort();
  }
  // weekly / biweekly / monthly from anchor
  const delta = schedule.kind === 'weekly' ? 7 : schedule.kind === 'biweekly' ? 14 : 30;
  // move forward to >= now
  while (t < now) step(delta);
  while (t <= horizon) { pushIfFuture(); step(delta); }
  return out;
}

async function estimateNetForPaydate(db: FirebaseFirestore.Firestore, sid: string, payISO: string) {
  // TODO: integrate ShiftEngine + Tax; for now, use recent median deposit
  const txSnap = await db.collection('spaces').doc(sid).collection('transactions').orderBy('isoDate', 'desc').limit(20).get();
  const deposits = txSnap.docs.map(d => d.data() as any).filter(x => x.amountC > 0).map(x => x.amountC).sort((a, b) => a - b);
  if (!deposits.length) return 0;
  const mid = Math.floor(deposits.length / 2);
  return deposits[mid];
}
