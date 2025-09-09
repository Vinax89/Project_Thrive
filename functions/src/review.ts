import { secureCall } from './guard.js';
import { getFirestore } from 'firebase-admin/firestore';

export const confirmReceipt = secureCall('confirmReceipt', async ({ data }) => {
  const { sid, rid, patch } = data as { sid: string; rid: string; patch: any };
  const db = getFirestore();
  await db.collection('spaces').doc(sid).collection('receipts').doc(rid).set({ ...patch, status: 'confirmed' }, { merge: true });
  return { ok: true };
});

export const confirmPaystub = secureCall('confirmPaystub', async ({ data }) => {
  const { sid, pid, patch } = data as { sid: string; pid: string; patch: any };
  const db = getFirestore();
  await db.collection('spaces').doc(sid).collection('paystubs').doc(pid).set({ ...patch, status: 'confirmed' }, { merge: true });
  return { ok: true };
});

export const linkReceiptToTx = secureCall('linkReceiptToTx', async ({ data }) => {
  const { sid, rid, tid } = data as { sid: string; rid: string; tid: string };
  const db = getFirestore();
  await db.collection('spaces').doc(sid).collection('receipts').doc(rid).set({ txRef: tid }, { merge: true });
  return { ok: true };
});
