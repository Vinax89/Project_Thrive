// Crash-safe Firebase bootstrap for Studio/preview
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { getStorage } from 'firebase/storage';

type Cfg = {
  apiKey: string; authDomain: string; projectId: string;
  storageBucket: string; messagingSenderId: string; appId: string;
};

let app_: FirebaseApp | undefined;
let hasConfig = false;

function loadConfig(): Cfg | null {
  try {
    const raw =
      (import.meta as any).env?.VITE_FIREBASE_CONFIG ||
      (typeof window !== "undefined" && (window as any).__FIREBASE_CONFIG__);
    
    if (!raw) return null;
    
    const config = typeof raw === "string" ? JSON.parse(raw) : raw;
    
    if (!config.apiKey) return null;

    return config;
  } catch {
    return null;
  }
}

function ensureApp() {
  if (app_) return app_;
  const cfg = loadConfig();
  hasConfig = !!cfg;
  if (!hasConfig) return undefined as any;
  
  app_ = getApps().length ? getApps()[0]! : initializeApp(cfg);
  return app_;
}

export const getApp = ensureApp;
export const firebaseReady = () => hasConfig;

export function getDb() {
  const app = getApp(); if (!app) return undefined as any;
  return getFirestore(app);
}
export function getAuth_() {
  const app = getApp(); if (!app) return undefined as any;
  return getAuth(app);
}
export function getFunctions_() {
  const app = getApp(); if (!app) return undefined as any;
  return getFunctions(app, 'us-central1');
}
export function getStorage_() {
  const app = getApp(); if (!app) return undefined as any;
  return getStorage(app);
}
