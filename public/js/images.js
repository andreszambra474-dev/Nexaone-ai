import {firebaseConfig,SDK_VERSION} from "./config.js";
const button=document.getElementById("imageGenerate");
const status=document.getElementById("imageStatus");
const result=document.getElementById("imageResult");
const image=document.getElementById("generatedImage");
const download=document.getElementById("imageDownload");
button.addEventListener("click",async()=>{
  if(button.disabled)return;
  const prompt=document.getElementById("imagePrompt").value.trim();
  if(prompt.length<5||prompt.length>2000){status.textContent="Escribe una descripción de 5 a 2000 caracteres.";return;}
  button.disabled=true;result.hidden=true;status.textContent="Verificando tu cuenta y generando imagen…";
  try {
    const {initializeApp,getApps}=await import(`https://www.gstatic.com/firebasejs/${SDK_VERSION}/firebase-app.js`);
    const {getAuth}=await import(`https://www.gstatic.com/firebasejs/${SDK_VERSION}/firebase-auth.js`);
    const app=getApps()[0]||initializeApp(firebaseConfig);
    const auth=getAuth(app);
    await auth.authStateReady();
    const user=auth.currentUser;
    if(!user){status.textContent="Primero inicia sesión en Perfil.";return;}
    await user.reload();
    if(!user.emailVerified){status.textContent="Verifica tu correo electrónico antes de generar imágenes.";return;}
    const token=await user.getIdToken();
    const response=await fetch("/.netlify/functions/generate-image",{
      method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+token},
      body:JSON.stringify({prompt})
    });
    const payload=await response.json();
    if(!response.ok)throw Error(payload.error||"El servidor no pudo generar la imagen.");
    if(!payload.imageBase64||!/^image\//.test(payload.mimeType||""))throw Error("El servidor no devolvió una imagen válida.");
    const dataUrl=`data:${payload.mimeType};base64,${payload.imageBase64}`;
    image.src=dataUrl;download.href=dataUrl;
    download.download="nexaone-imagen."+(payload.mimeType==="image/jpeg"?"jpg":"png");
    result.hidden=false;status.textContent="Imagen generada. Descárgala antes de cerrar esta página.";
  }catch(error){status.textContent=String(error.message||"Error de conexión").slice(0,220);}
  finally{button.disabled=false;}
});
