
import { onObjectFinalized } from 'firebase-functions/v2/storage';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import vision from '@google-cloud/vision';
import { extractMoneyC, extractDateISO } from './ocr/regex.js';
import { BUCKET } from './params.js';

const v = new vision.ImageAnnotatorClient();

export const ocrParsePaystub = onObjectFinalized(
  { region: 'us-central1', secrets: [BUCKET] },
  async (e) => {
    const bucketName = BUCKET.value() || e.data!.bucket;
    const name = e.data?.name || '';
    if (!name.startsWith('paystubs/')) return;

    // Path: paystubs/{sid}/{pid}.pdf|jpg|png
    const [, sid, file] = name.split('/');
    if (!sid || !file) return;

    const pid = file.replace(/\.(pdf|jpg|jpeg|png)$/i, '');
    const gcsUri = `gs://${bucketName}/${name}`;

    const [res] = await v.documentTextDetection(gcsUri);
    const text = (res.fullTextAnnotation?.text || '').replace(/\r/g, '');

    const employer = (text.match(/Employer\s*:?\s*(.*)/i)?.[1] || '').split('\n')[0].trim() || null;
    const grossC = extractMoneyC(text, 'Gross', 'Gross Pay', 'Earnings');
    const netC = extractMoneyC(text, 'Net', 'Net Pay', 'Deposit');
    const m = /Pay\s*Period.*?(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}).*?-.*?(\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4})/is.exec(text);
    const period = m ? { start: extractDateISO(m[1])!, end: extractDateISO(m[2])! } : null;
    const warnings: string[] = [];
    if (!grossC || !netC) warnings.push('missing_gross_or_net');
    if (!period) warnings.push('missing_period');

    const db = getFirestore();
    await db.collection('spaces').doc(sid).collection('paystubs').doc(pid).set({
      status: warnings.length ? 'needs_review' : 'parsed',
      employer,
      period,
      grossC: grossC ?? null,
      netC: netC ?? null,
      bucket: bucketName,
      warnings,
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
  }
);
