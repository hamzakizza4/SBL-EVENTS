import fallbackFirebaseConfig from '../../firebase-applet-config.json';

const cleanEnv = (value: string | undefined, fallback = ''): string => {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : fallback;
};

export const FIREBASE_ENV = {
  apiKey: cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY, fallbackFirebaseConfig.apiKey),
  authDomain: cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN, fallbackFirebaseConfig.authDomain),
  projectId: cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID, fallbackFirebaseConfig.projectId),
  storageBucket: cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET, fallbackFirebaseConfig.storageBucket),
  messagingSenderId: cleanEnv(import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID, fallbackFirebaseConfig.messagingSenderId),
  appId: cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID, fallbackFirebaseConfig.appId),
  firestoreDatabaseId: cleanEnv(
    import.meta.env.VITE_FIREBASE_DATABASE_ID,
    fallbackFirebaseConfig.firestoreDatabaseId || ''
  ),
  measurementId: cleanEnv(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID, fallbackFirebaseConfig.measurementId || ''),
  oAuthClientId: cleanEnv(import.meta.env.VITE_FIREBASE_OAUTH_CLIENT_ID, fallbackFirebaseConfig.oAuthClientId || ''),
  recaptchaSiteKey: cleanEnv(import.meta.env.VITE_RECAPTCHA_SITE_KEY, fallbackFirebaseConfig.recaptchaSiteKey || ''),
} as const;

export const APP_ENV = {
  appName: cleanEnv(import.meta.env.VITE_APP_NAME, 'SBL Events'),
  siteUrl: cleanEnv(import.meta.env.VITE_SITE_URL, 'https://sbleventsuganda.com'),
  contactPhone: cleanEnv(import.meta.env.VITE_CONTACT_PHONE, '0752420911'),
  contactEmail: cleanEnv(import.meta.env.VITE_CONTACT_EMAIL, 'hamzakizza4@gmail.com'),
  whatsappNumber: cleanEnv(import.meta.env.VITE_WHATSAPP_NUMBER, '256752420911'),
  tiktokUrl: cleanEnv(import.meta.env.VITE_TIKTOK_URL, 'https://vm.tiktok.com/ZS9BfEAJpnj3Y-51DZa/'),
  isProduction: import.meta.env.PROD,
  mode: import.meta.env.MODE,
} as const;
