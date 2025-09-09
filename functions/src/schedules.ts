import { onObjectFinalized } from 'firebase-functions/v2/storage';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { BUCKET } from './params.js';

export const parseSchedule = onObjectFinalized({ secrets: [BUCKET], region: 'us-central1' }, async (e)=>{
  const bucketName = BUCKET.value() || e.data!.bucket;
  if (!e.data?.name?.startsWith('schedules/')) return;
  const [_, sid, filename] = e.data.name!.split('/'); const schId = filename.replace(/\.(csv|ics|pdf)$/i,'');
  const db = getFirestore();
  await db.collection('spaces').doc(sid).collection('schedules').doc(schId)
    .set({ status:'parsed', events:[], bucket: bucketName, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
});
