
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence, serverTimestamp } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';

const firebaseConfig = {
  apiKey: "AIzaSyBKtrY9VMZTM7JnBqCN8NkdaQmzfB_VpL0",
  authDomain: "bolt-financial-hub.firebaseapp.com",
  projectId: "bolt-financial-hub",
  storageBucket: "bolt-financial-hub.firebasestorage.app",
  messagingSenderId: "307790039294",
  appId: "1:307790039294:web:dc4067bc817963ff5dbdaf"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const provider = new GoogleAuthProvider();


if (typeof window !== 'undefined') {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code == 'failed-precondition') {
      console.warn('Firestore persistence failed: multiple tabs open');
    } else if (err.code == 'unimplemented') {
      console.warn('Firestore persistence failed: browser does not support it');
    }
  });

  if (process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY) {
     initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY),
      isTokenAutoRefreshEnabled: true,
    });
  }
}

const ts = serverTimestamp();

export { app, auth, db, storage, provider, ts };
