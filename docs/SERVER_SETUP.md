# NexaOne AI — servidor de cuentas (etapa inicial)

Este cambio prepara una Netlify Function de **solo lectura para el cliente** en `/.netlify/functions/account`. Verifica el Firebase ID token en el servidor y crea el perfil gratuito si no existe. **No genera imágenes, no concede créditos ni confirma pagos**.

## Requisitos

1. Netlify debe construir desde la raíz del repositorio, con directorio de publicación `public` y funciones en `netlify/functions`.
2. Dependencia de servidor `firebase-admin` instalada mediante npm.
3. Variable de entorno **privada** `FIREBASE_SERVICE_ACCOUNT_JSON`, con JSON completo de una cuenta de servicio del proyecto Firebase correcto. Configurar **solo en Netlify**, con alcance Functions; jamás en `public/`, GitHub ni en un chat. Restringir acceso a los secretos en Netlify. Preferir una identidad con permisos mínimos cuando se configure.
4. Mantener las reglas de Firestore `allow read, write: if false;` para clientes. El SDK de administrador usa permisos IAM y no está sujeto a esas reglas.
5. Verificar despliegue en un entorno de pruebas antes de fusionar a `main`.

## Contrato

`GET /.netlify/functions/account` con cabecera `Authorization: Bearer <Firebase ID token>`.

Respuesta autenticada: `{uid, plan, creditBalance, welcomeImageGranted}`. No devuelve email ni datos privados de pagos.

Sin token: 401. Fallo de configuración o base de datos: 503. Método distinto a GET: 405.

## Advertencias

- El cliente todavía no invoca este endpoint. Falta integrar la UI y probar la autenticación real.
- La primera imagen gratuita **no se asigna aquí**; será una operación transaccional separada cuando haya generación real.
- No activar cobros ni permitir manipulación de créditos desde el navegador.
- No se han probado aún en Netlify los permisos de la cuenta de servicio, la instalación npm ni los tiempos de ejecución.
- El registro automático de perfiles en GET es una decisión provisional para pruebas: antes del lanzamiento se debe valorar un POST idempotente con protección antiabuso.
