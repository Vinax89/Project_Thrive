// Crash-safe Firebase bootstrap for Studio/preview
import type { FirebaseApp } from 'firebase/app';

let app_: FirebaseApp | undefined;
let hasConfig = false;

function readConfig(): any | null {
  // 1) Prefer Vite env
  try {
    const raw = (import.meta as any).env?.VITE_FIREBASE_CONFIG;
    if (raw) return JSON.parse(raw);
  } catch {}
  // 2) Optional global injected at runtime
  if ((window as any).__FIREBASE_CONFIG__) return (window as any).__FIREBASE_CONFIG__;
  // 3) No config provided
  return null;
}

export function ensureApp() {
  if (app_) return app_;
  const cfg = readConfig();
  hasConfig = !!(cfg && cfg.apiKey);
  if (!hasConfig) return undefined as any;

  // Lazy imports so the bundle can render without Firebase
  const { initializeApp, getApps } = require('firebase/app') as typeof import('firebase/app');
  app_ = getApps().length ? getApps()[0]! : initializeApp(cfg);
  return app_;
}

export function getDb() {
  const app = ensureApp(); if (!app) return undefined as any;
  const { getFirestore } = require('firebase/firestore') as typeof import('firebase/firestore');
  return getFirestore(app);
}
export function getAuth_() {
  const app = ensureApp(); if (!app) return undefined as any;
  const { getAuth } = require('firebase/auth') as typeof import('firebase/auth');
  return getAuth(app);
}
export function getFunctions_() {
  const app = ensureApp(); if (!app) return undefined as any;
  const { getFunctions } = require('firebase/functions') as typeof import('firebase/functions');
  return getFunctions(app, 'us-central1');
}
export function getStorage_() {
  const app = ensureApp(); if (!app) return undefined as any;
  const { getStorage } = require('firebase/storage') as typeof import('firebase/storage');
  return getStorage(app);
}

export const firebaseReady = () => hasConfig;
