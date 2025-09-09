import { secureCall } from './guard.js';
import { getFirestore } from 'firebase-admin/firestore';
export const reconcilePay = secureCall('reconcilePay', async ({ data })=>{
  const { sid, pid } = data as { sid:string; pid:string };
  const db = getFirestore();
  const pay = (await db.collection('spaces').doc(sid).collection('paystubs').doc(pid).get()).data()!;
  const shiftEarningsC = 0; // TODO integrate engines-shift
  const varianceC = (pay.grossC ?? 0) - shiftEarningsC;
  const recRef = db.collection('spaces').doc(sid).collection('reconPay').doc(pid);
  await recRef.set({ pid, shiftEarningsC, paystubEarningsC: pay.grossC ?? 0, varianceC, createdAt: new Date() }, { merge: true });
  return { varianceC };
});
