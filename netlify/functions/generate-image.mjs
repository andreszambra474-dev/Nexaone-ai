import admin from "firebase-admin";
import { randomUUID } from "node:crypto";

const headers = {"content-type":"application/json","cache-control":"no-store"};
const reply = (statusCode, data) => ({statusCode,headers,body:JSON.stringify(data)});
function getAdmin() {
  if (!admin.apps.length) {
    const raw=process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is not configured");
    const account=JSON.parse(raw);
    if (account.project_id!==process.env.FIREBASE_PROJECT_ID) throw new Error("SERVICE_ACCOUNT_PROJECT_MISMATCH");
    admin.initializeApp({credential:admin.credential.cert(account),projectId:process.env.FIREBASE_PROJECT_ID});
  }
  return admin;
}
const plans = Object.freeze({free:0,basic:599,plus:1299,pro:1999,ultra_max:2999});
export const handler = async (event) => {
  if (event.httpMethod!=="POST") return reply(405,{error:"Method not allowed"});
  if (!process.env.GEMINI_API_KEY || !process.env.FIREBASE_SERVICE_ACCOUNT_JSON)
    return reply(503,{error:"Image service is not configured"});
  const token=(event.headers.authorization||event.headers.Authorization||"").match(/^Bearer (.+)$/i)?.[1];
  if (!token) return reply(401,{error:"Sign in required"});
  let auth,db,uid;
  try {
    const sdk=getAdmin(); auth=sdk.auth(); db=sdk.firestore();
    const verified=await auth.verifyIdToken(token,true);
    uid=verified.uid;
    if (!verified.email_verified) return reply(403,{error:"Verify your email before generating images"});
  } catch(e) {
    const code=String(e.code||"");
    console.error("IMAGE_AUTH_FAILURE",code,String(e.message||"").slice(0,160));
    if(String(e.message||"").includes("SERVICE_ACCOUNT_PROJECT_MISMATCH")) return reply(503,{error:"Firebase server project mismatch. Check service account configuration."});
    if(code==="auth/id-token-expired") return reply(401,{error:"Firebase token expired. Refresh your session."});
    if(code==="auth/id-token-revoked") return reply(401,{error:"Firebase session revoked. Sign in again."});
    if(code==="auth/argument-error"||code==="auth/invalid-id-token") return reply(401,{error:"Firebase ID token rejected. Check Firebase project."});
    return reply(503,{error:"Firebase server authentication failed. Check Netlify function logs.",code:"FIREBASE_ADMIN_AUTH_ERROR"});
  }
  let prompt;
  try {
    const body=JSON.parse(event.body||"{}");
    prompt=String(body.prompt||"").trim();
    if (prompt.length<5 || prompt.length>2000) return reply(400,{error:"Prompt must be 5-2000 characters"});
  } catch {return reply(400,{error:"Invalid JSON"});}
  const userRef=db.collection("users").doc(uid);
  const jobId=randomUUID(),jobRef=db.collection("generationJobs").doc(jobId);
  let reserved=false;
  try {
    await db.runTransaction(async tx=>{
      const snapshot=await tx.get(userRef);
      const user=snapshot.exists?snapshot.data():{};
      const plan=Object.hasOwn(plans,user.plan)?user.plan:"free";
      const freeUsed=user.freeImageUsed===true;
      const credits=Number.isSafeInteger(user.imageCredits)&&user.imageCredits>=0?user.imageCredits:0;
      const free=plan==="free"&&!freeUsed;
      if (!free && credits<1) throw new Error("NO_CREDITS");
      tx.set(userRef,{
        plan, freeImageUsed:free?true:freeUsed,
        imageCredits:free?credits:credits-1,
        updatedAt:admin.firestore.FieldValue.serverTimestamp()
      },{merge:true});
      tx.create(jobRef,{uid,kind:"image",status:"reserved",usedFreeWelcome:free,
        createdAt:admin.firestore.FieldValue.serverTimestamp()});
    });
    reserved=true;
  } catch(e) {
    return reply(e.message==="NO_CREDITS"?402:503,{error:e.message==="NO_CREDITS"?"No image credits remaining":"Unable to reserve image credit"});
  }
  try {
    const model=process.env.GEMINI_IMAGE_MODEL||"gemini-2.5-flash-image";
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),55000);
    let response;
    try {
      response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent",{
        method:"POST",signal:controller.signal,
        headers:{"content-type":"application/json","x-goog-api-key":process.env.GEMINI_API_KEY},
        body:JSON.stringify({contents:[{parts:[{text:prompt}]}],
          generationConfig:{responseModalities:["IMAGE"]}})
      });
    } finally {clearTimeout(timeout);}
    if (!response.ok) throw new Error("IMAGE_PROVIDER_ERROR_"+response.status);
    const data=await response.json();
    const image=data.candidates?.flatMap(c=>c.content?.parts||[])
      .find(p=>p.inlineData?.mimeType?.startsWith("image/"))?.inlineData;
    if (!image?.data) throw new Error("NO_IMAGE_RETURNED");
    await jobRef.update({status:"completed",completedAt:admin.firestore.FieldValue.serverTimestamp()});
    return reply(200,{jobId,mimeType:image.mimeType,imageBase64:image.data});
  } catch(e) {
    if (reserved) {
      try {
        await db.runTransaction(async tx=>{
          const [job,user]=await Promise.all([tx.get(jobRef),tx.get(userRef)]);
          if(job.data()?.status!=="reserved")return;
          const free=job.data()?.usedFreeWelcome===true;
          const credits=user.data()?.imageCredits||0;
          tx.update(userRef,free?{freeImageUsed:false}:{imageCredits:credits+1});
          tx.update(jobRef,{status:"refunded",error:String(e.message).slice(0,90)});
        });
      } catch(err){console.error("REFUND_REQUIRES_RECONCILIATION",jobId,err.message);}
    }
    console.error("Image generation failed",jobId,String(e.message).slice(0,100));
    return reply(502,{error:"Image generation failed; credit refund attempted",jobId});
  }
};
