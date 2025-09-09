import { onCall } from 'firebase-functions/v2/https';
import { getFirestore } from 'firebase-admin/firestore';

export type Handler<TReq, TRes> = (ctx: { uid: string; data: TReq }) => Promise<TRes>;

async function rateLimit(uid: string, ep: string) {
  const db = getFirestore();
  const ref = db.collection('rl').doc(`${uid}:${ep}`);
  await db.runTransaction(async tx => {
    const now = Date.now();
    const cap = 60;      // 60 tokens per minute
    const win = 60000;  // 1 min window
    const snap = await tx.get(ref);
    const d = snap.exists ? (snap.data() as any) : { tokens: cap, ts: now };
    const refill = Math.floor((now - (d.ts ?? now)) / (win / cap));
    const tokens = Math.min(cap, (d.tokens ?? cap) + refill) - 1;
    if (tokens < 0) throw new Error('rate-limit-exceeded');
    tx.set(ref, { tokens, ts: now }, { merge: true });
  });
}

export function secureCall<TReq = any, TRes = any>(name: string, fn: Handler<TReq, TRes>) {
  return onCall({ region: 'us-central1', cors: true }, async req => {
    if (!req.auth) throw new Error('unauthenticated');
    if (!req.app) throw new Error('app-check-required');
    await rateLimit(req.auth.uid, name);
    return fn({ uid: req.auth.uid, data: req.data as TReq });
  });
}

export const ping = secureCall('ping', async ({ uid }) => ({ ok: true, uid, ts: Date.now() }));
