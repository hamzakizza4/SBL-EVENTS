import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  initializeFirestore,
  getFirestore,
  Firestore,
  FirestoreSettings,
  doc,
  getDocFromServer,
  persistentLocalCache,
  persistentMultipleTabManager,
  memoryLocalCache,
} from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { FIREBASE_ENV } from '../config/env';

// Support both standard Vite environment variables (for Vercel, Netlify, Hostinger, Cloudflare, Firebase Hosting)
// and bundled firebase-applet-config.json (for out-of-the-box deployment anywhere)
export const resolvedFirebaseConfig = {
  apiKey: FIREBASE_ENV.apiKey,
  authDomain: FIREBASE_ENV.authDomain,
  projectId: FIREBASE_ENV.projectId,
  storageBucket: FIREBASE_ENV.storageBucket,
  messagingSenderId: FIREBASE_ENV.messagingSenderId,
  appId: FIREBASE_ENV.appId,
  firestoreDatabaseId: FIREBASE_ENV.firestoreDatabaseId,
  measurementId: FIREBASE_ENV.measurementId,
};

// Initialize Firebase App instance safely
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(resolvedFirebaseConfig);
} else {
  app = getApp();
}

// Resilient Firestore instance initialization:
// Use experimentalForceLongPolling so reverse-proxied iframes, iOS Safari/WebKit, and mobile
// networks connect immediately over standard HTTPS without stalling 10s on WebChannel streams.
const buildFirestoreSettings = (usePersistentCache: boolean): FirestoreSettings => ({
  experimentalForceLongPolling: true,
  ignoreUndefinedProperties: true,
  localCache: usePersistentCache
    ? persistentLocalCache({ tabManager: persistentMultipleTabManager() })
    : memoryLocalCache(),
});

let db: Firestore;
const dbId = resolvedFirebaseConfig.firestoreDatabaseId;
const isCustomDb = Boolean(dbId && dbId !== '(default)' && dbId !== 'default');

try {
  const settings = buildFirestoreSettings(true);
  db = isCustomDb
    ? initializeFirestore(app, settings, dbId)
    : initializeFirestore(app, settings);
} catch {
  // Fallback for already-initialized HMR instances or browsers blocking IndexedDB (e.g. Private Mode)
  try {
    const fallbackSettings = buildFirestoreSettings(false);
    db = isCustomDb
      ? initializeFirestore(app, fallbackSettings, dbId)
      : initializeFirestore(app, fallbackSettings);
  } catch (err) {
    try {
      db = isCustomDb ? getFirestore(app, dbId) : getFirestore(app);
    } catch {
      console.warn('[Firebase] Fallback to default getFirestore:', err);
      db = getFirestore(app);
    }
  }
}

// Initialize Auth
let auth: Auth;
try {
  auth = getAuth(app);
} catch {
  auth = getAuth();
}

// Validate Connection to Firestore on startup
async function testConnection() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('[Firebase] Firestore offline notice: Client is operating in local/offline cache mode.');
    }
  }
}
void testConnection();

export const isFirebaseConfigured = (): boolean => {
  return Boolean(resolvedFirebaseConfig.apiKey && resolvedFirebaseConfig.projectId);
};

export { app, db, auth };
