import { onRequest } from 'firebase-functions/v2/https';

export const ping = onRequest({ region: 'us-central1' }, (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});
