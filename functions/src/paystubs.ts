import { onObjectFinalized } from 'firebase-functions/v2/storage';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import vision from '@google-cloud/vision';
import { extractMoneyC, extractDateISO } from './ocr/regex.js';

const v = new vision.ImageAnnotatorClient();

function detectTemplate(t: string): 'adp'|'paychex'|'gusto'|'generic' {
  const s = t.toLowerCase();
  if (s.includes('adp') && s.includes('pay statement')) return 'adp';
  if (s.includes('paychex')) return 'paychex';
  if (s.includes('gusto')) return 'gusto';
  return 'generic';
}

function parseGeneric(t: string) {
  const employer = (t.match(/Employer\s*:?\s*(.*)/i)?.[1] || '').split('\n')[0].trim() || null;
  const grossC = extractMoneyC(t, 'Gross', 'Gross Pay', 'Earnings');
  const netC = extractMoneyC(t, 'Net', 'Net Pay', 'Deposit');
  const m = /Pay\s*Period.*?(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}).*?-.*?(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/is.exec(t);
  const period = m ? { start: extractDateISO(m[1])!, end: extractDateISO(m[2])! } : null;
  return { employer, grossC, netC, period };
}

export const ocrParsePaystub = onObjectFinalized({ bucket: 'bolt-financial-hub.appspot.com' }, async e => {
  const name = e.data?.name || '';
  if (!name.startsWith('paystubs/')) return;
  // Path: paystubs/{sid}/{pid}.pdf|jpg|png
  const [, sid, file] = name.split('/');
  const pid = file.replace(/\.(pdf|jpg|jpeg|png)$/i, '');
  const gcsUri = `gs://${e.data!.bucket}/${name}`;

  const [res] = await v.documentTextDetection(gcsUri);
  const text = (res.fullTextAnnotation?.text || '').replace(/\r/g, '');

  const tmpl = detectTemplate(text);
  const base = parseGeneric(text);
  const warnings: string[] = [];
  if (!base.grossC || !base.netC) warnings.push('missing_gross_or_net');
  if (!base.period) warnings.push('missing_period');

  const db = getFirestore();
  await db.collection('spaces').doc(sid).collection('paystubs').doc(pid).set({
    status: warnings.length ? 'needs_review' : 'parsed',
    template: tmpl,
    employer: base.employer,
    period: base.period,
    grossC: base.grossC ?? null,
    netC: base.netC ?? null,
    warnings,
    updatedAt: FieldValue.serverTimestamp()
  }, { merge: true });
});
