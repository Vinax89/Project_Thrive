
import { onObjectFinalized } from 'firebase-functions/v2/storage';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import vision from '@google-cloud/vision';
import { extractDateISO, extractMoneyC, confidenceFromHits } from './ocr/regex.js';
import { BUCKET } from './params.js';

const v = new vision.ImageAnnotatorClient();

// Bind to region only; let any bucket trigger, filter by path prefix.
export const ocrReceipt = onObjectFinalized(
  { region: 'us-central1', secrets: [BUCKET] },
  async (e) => {
    const bucketName = BUCKET.value() || e.data!.bucket;
    const name = e.data?.name || '';
    if (!name.startsWith('receipts/')) return;

    // Path: receipts/{sid}/{rid}.jpg|png
    const [, sid, file] = name.split('/');
    if (!sid || !file) return;

    const rid = file.replace(/\.(jpg|jpeg|png)$/i, '');
    const gcsUri = `gs://${bucketName}/${name}`;

    const [res] = await v.textDetection(gcsUri);
    const text = (res.fullTextAnnotation?.text || '').replace(/\r/g, '');

    const totalC = extractMoneyC(text, 'Total', 'Amount Due', 'Grand Total');
    const taxesC = extractMoneyC(text, 'Tax', 'Sales Tax');
    const dateISO = extractDateISO(text);
    const merchant = (text.match(/^[A-Z0-9][A-Z0-9 '&.-]{2,}\n/m)?.[0] || '').trim();
    const conf = confidenceFromHits(totalC, dateISO ? 1 : null, merchant ? 1 : null);

    const db = getFirestore();
    await db.collection('spaces').doc(sid).collection('receipts').doc(rid).set({
      status: conf >= 60 ? 'parsed' : 'needs_review',
      merchant: merchant || null,
      dateISO: dateISO || null,
      totalC: totalC ?? null,
      taxesC: taxesC ?? null,
      confidence: conf,
      bucket: bucketName,
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
  }
);
