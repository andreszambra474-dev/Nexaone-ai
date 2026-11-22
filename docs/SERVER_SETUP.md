# NexaOne AI — preparación del servidor de cuentas

La rama de desarrollo contiene `netlify/functions/account.mjs`, un endpoint **POST** `/.netlify/functions/account` que verifica un Firebase ID token, crea el documento `users/{uid}` de forma transaccional si no existe y devuelve `uid`, `plan`, `credits` e `imageWelcomeUsed`. No genera imágenes ni procesa pagos.

## Configuración privada en Netlify

Instalar las dependencias npm definidas en `package.json` (incluye `firebase-admin`). Configurar estas variables **solo en el entorno de servidor de Netlify**:

- `FIREBASE_PROJECT_ID`: ID del proyecto Firebase.
- `FIREBASE_CLIENT_EMAIL`: email de una cuenta de servicio con los permisos mínimos necesarios.
- `FIREBASE_PRIVATE_KEY`: clave privada de esa cuenta de servicio, guardada como secreto en Netlify, nunca en el repositorio, navegador ni chat.

La función interpreta secuencias `\\n` de la clave privada. La configuración debe probarse en un despliegue de prueba. Mantener las reglas Firestore `allow read, write: if false;` para clientes; el SDK Admin utiliza IAM y no las reglas de cliente.

## Contrato

`POST /.netlify/functions/account` con `Authorization: Bearer <Firebase ID token>`.

- 200: `{uid, plan, credits, imageWelcomeUsed}`
- 401: token ausente o inválido
- 405: método no permitido
- 503: error de configuración o servidor

## Pendiente antes de producción

- Conectar la UI a este endpoint con el token de la sesión real.
- Probar instalación npm, ejecución en Netlify y reglas IAM.
- Implementar cuotas, consumo transaccional, generación real de imágenes, PayPal y webhooks.
- Evaluar protección antiabuso y minimización de datos personales.
- No fusionar ni desplegar esta rama hasta validar la función y los cambios visuales.
