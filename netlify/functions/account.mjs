// Netlify Function: authenticated account bootstrap.
// Never accept balances, subscription status, or user IDs from request bodies.
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

function adminApp() {
  if (getApps().length) return getApps()[0];
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!projectId || !clientEmail || !privateKey) throw Error("Firebase Admin credentials not configured");
  return initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}
const json = (statusCode, body) => ({
  statusCode,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  body: JSON.stringify(body)
});
export async function handler(event) {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed" });
  const authHeader = event.headers?.authorization || event.headers?.Authorization || "";
  const match = /^Bearer ([^\s]+)$/.exec(authHeader);
  if (!match) return json(401, { error: "Sign in required" });
  try {
    const app = adminApp();
    const decoded = await getAuth(app).verifyIdToken(match[1], true);
    const db = getFirestore(app);
    const ref = db.collection("users").doc(decoded.uid);
    await db.runTransaction(async tx => {
      const snapshot = await tx.get(ref);
      if (!snapshot.exists) {
        tx.create(ref, {
          uid: decoded.uid,
          email: decoded.email || null,
          plan: "free",
          credits: 0,
          imageWelcomeUsed: false,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        });
      }
    });
    const snapshot = await ref.get();
    const account = snapshot.data();
    return json(200, {
      uid: decoded.uid,
      plan: account.plan,
      credits: account.credits,
      imageWelcomeUsed: account.imageWelcomeUsed
    });
  } catch (err) {
    if (err?.code?.startsWith("auth/")) return json(401, { error: "Invalid or expired session" });
    console.error("Account bootstrap failed", err?.code || err?.name || "error");
    return json(503, { error: "Account service unavailable" });
  }
}
