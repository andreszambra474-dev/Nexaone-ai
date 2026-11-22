// NexaOne AI — server-side account entitlement endpoint (development only).
// Requires FIREBASE_SERVICE_ACCOUNT_JSON in Netlify function runtime.
// Never expose this credential to browser code or commit it to Git.
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

function adminApp() {
  if (getApps().length) return getApps()[0];
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('Server credential not configured');
  const key = JSON.parse(raw);
  if (key.project_id !== process.env.FIREBASE_PROJECT_ID) throw new Error('Project mismatch');
  return initializeApp({ credential: cert(key), projectId: key.project_id });
}

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body)
});

export async function handler(event) {
  if (event.httpMethod !== 'GET') return json(405, { error: 'Method not allowed' });
  try {
    adminApp();
    const match = /^Bearer (\S+)$/.exec(event.headers.authorization || event.headers.Authorization || '');
    if (!match) return json(401, { error: 'Authentication required' });
    const token = await getAuth().verifyIdToken(match[1], true);
    if (!token.email_verified || token.firebase?.sign_in_provider === 'anonymous') {
      return json(403, { error: 'Verified account required' });
    }
    const ref = getFirestore().collection('users').doc(token.uid);
    const result = await getFirestore().runTransaction(async tx => {
      const snapshot = await tx.get(ref);
      if (!snapshot.exists) {
        tx.create(ref, {
          plan: 'free',
          welcomeImagesRemaining: 1,
          credits: 0,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        });
        return { plan: 'free', welcomeImagesRemaining: 1, credits: 0 };
      }
      const data = snapshot.data();
      return {
        plan: data.plan || 'free',
        welcomeImagesRemaining: Math.max(0, Number(data.welcomeImagesRemaining) || 0),
        credits: Math.max(0, Number(data.credits) || 0)
      };
    });
    return json(200, { ...result, imageGenerationEnabled: false });
  } catch (error) {
    console.error('Account status failed', error.code || error.name || 'unknown');
    return json(503, { error: 'Account service unavailable' });
  }
}
