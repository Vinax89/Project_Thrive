import { onObjectFinalized } from 'firebase-functions/v2/storage';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import vision from '@google-cloud/vision';
const v = new vision.ImageAnnotatorClient();
export const ocrParsePaystub = onObjectFinalized({ bucket: process.env.BUCKET }, async (e)=>{
  if (!e.data?.name?.startsWith('paystubs/')) return;
  const [_, sid, file] = e.data.name!.split('/'); const pid = file.replace(/\.(pdf|jpg|jpeg|png)$/i,'');
  const db = getFirestore(); const ref = db.collection('spaces').doc(sid).collection('paystubs').doc(pid);
  const [res] = await v.textDetection(`gs://${e.data.bucket}/${e.data.name}`);
  const t = (res.fullTextAnnotation?.text||'').replace(/\r/g,'');
  const gross = /Gross\s+Pay\s*\$?([\d,]+\.\d{2})/i.exec(t);
  const net   = /(Net\s+Pay|Deposit)\s*\$?([\d,]+\.\d{2})/i.exec(t);
  const period = /Pay\s*Period.*?(\d{1,2}\/\d{1,2}\/\d{2,4}).*?-.*?(\d{1,2}\/\d{1,2}\/\d{2,4})/is.exec(t);
  const warnings:string[] = [];
  const grossC = gross? Math.round(parseFloat(gross[1].replace(/,/g,''))*100): null;
  const netC   = net? Math.round(parseFloat((net[2]||net[1]).replace(/,/g,''))*100): null;
  if (!grossC || !netC) warnings.push('missing_gross_or_net');
  await ref.set({ status: (grossC && netC)? 'parsed':'needs_review', grossC, netC, period: period? { start: new Date(period[1]), end: new Date(period[2]) }: null, warnings, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
});
