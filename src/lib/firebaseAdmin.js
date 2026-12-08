import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';

let db = null;

try {
  if (getApps().length === 0) {
    const serviceAccountEnv = process.env.FIREBASE_SERVICE_ACCOUNT;
    let serviceAccount = null;

    if (serviceAccountEnv) {
      const cleaned = serviceAccountEnv.trim().replace(/^['"]|['"]$/g, '');
      try {
        serviceAccount = JSON.parse(cleaned);
      } catch {
        try {
          serviceAccount = JSON.parse(cleaned.replace(/\\n/g, '\n'));
        } catch (e) {
          console.warn('Failed to parse FIREBASE_SERVICE_ACCOUNT env string:', e.message);
        }
      }
    }

    if (!serviceAccount) {
      const localKeyPath = path.join(process.cwd(), 'service-account.json');
      if (fs.existsSync(localKeyPath)) {
        try {
          serviceAccount = JSON.parse(fs.readFileSync(localKeyPath, 'utf8'));
          console.log('Firebase Admin loaded from local service-account.json.');
        } catch (e) {
          console.warn('Failed to parse local service-account.json:', e.message);
        }
      }
    }

    if (serviceAccount) {
      initializeApp({ credential: cert(serviceAccount) });
      console.log('Firebase Admin successfully initialized.');
      db = getFirestore();
    } else {
      console.warn(
        'WARNING: FIREBASE_SERVICE_ACCOUNT is not set and service-account.json not found. ' +
        'Firestore operations will use fallback/default values.'
      );
    }
  } else {
    db = getFirestore();
  }
} catch (error) {
  console.error('Firebase Admin initialization error:', error.message);
}

export { db };
