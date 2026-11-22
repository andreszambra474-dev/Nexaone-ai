import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// Netlify Functions: server-only. Never expose service account credentials in public/.
function adminApp() {
  if (getApps().length) return getApps()[0];
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!json) throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not configured');
  const credentials = JSON.parse(json);
  return initializeApp({ credential: cert(credentials), projectId: process.env.FIREBASE_PROJECT_ID || credentials.project_id });
}
const reply=(status,body)=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,OPTIONS'}});
export default async function handler(request) {
  if(request.method==='OPTIONS')return reply(204,{});
  if(request.method!=='GET')return reply(405,{error:'Método no permitido'});
  try{
    adminApp();
    const match=/^Bearer (.+)$/i.exec(request.headers.get('authorization')||'');
    if(!match)return reply(401,{error:'Inicia sesión para consultar tus créditos.'});
    const decoded=await getAuth().verifyIdToken(match[1],true);
    const verified=decoded.email_verified===true && decoded.firebase?.sign_in_provider!=='anonymous';
    const db=getFirestore();
    const snap=await db.collection('users').doc(decoded.uid).get();
    const data=snap.exists?snap.data():{};
    const freeImageUsed=data.freeImageUsed===true;
    // Reporting only. Never trust client-side credit balances for paid generation.
    return reply(200,{uid:decoded.uid,eligibleForWelcomeImage:verified&&!freeImageUsed,freeImageUsed,plan:data.plan||'free',credits:Math.max(0,Number(data.credits)||0),imagesGenerated:Math.max(0,Number(data.imagesGenerated)||0)});
  }catch(error){
    console.error('quota-status',error.code||error.name||'unknown');
    return reply(503,{error:'No se pudo consultar el estado de la cuenta. Comprueba la configuración del servidor.'});
  }
}
export const config={path:'/api/quota-status'};
