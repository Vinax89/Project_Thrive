import { secureCall } from '../guard.js';
import { getFirestore } from 'firebase-admin/firestore';

/** Assign a transaction as a spend against an envelope. */
export const assignTx = secureCall('assignTx', async ({ data }) => {
  const { sid, tid, eid, amountC } = data as { sid: string; tid: string; eid: string; amountC?: number };
  const db = getFirestore();
  const tx = await db.collection('spaces').doc(sid).collection('transactions').doc(tid).get();
  if (!tx.exists) throw new Error('tx_not_found');
  const amt = Math.max(0, Math.floor(amountC ?? Math.abs((tx.data() as any).amountC)));
  await db.collection('spaces').doc(sid).collection('envelopeTx').doc().set({ eid, kind: 'spend', amountC: amt, txRef: tid, ts: new Date() });
  return { ok: true };
});
