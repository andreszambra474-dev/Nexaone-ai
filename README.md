# NexaOne AI

Versión de desarrollo **0.10.0**, preparada el 30 de octubre de 2026 a partir de `NexaOne_AI_v09_Laboratorio_Sin_Publicar.zip`.

Aplicación web adaptable al celular con 24 herramientas de contenido, empleo, finanzas, productividad, educación y negocios. Esta entrega organiza el proyecto para desarrollo con Git y conserva la identidad azul y dorada de la versión anterior.

## Ejecutar y comprobar

Requiere Node.js 22 o posterior. No necesita instalar paquetes para las herramientas locales.

```sh
npm start
```

Abre `http://localhost:3000`. El código usa módulos JavaScript: sirve la carpeta `public/` por HTTP; no abras `index.html` directamente con `file://`.

```sh
npm run check
npm test
```

Los SDK de Firebase se cargan desde su CDN cuando hay conexión. Si fallan, el catálogo, las plantillas y el almacenamiento local permanecen disponibles.

## Estado real

| Función | Estado |
| --- | --- |
| 24 herramientas, categorías, búsqueda y favoritos | Implementadas |
| Plantillas locales y cálculos de presupuesto/precio | Implementados; las plantillas no son respuestas generadas por IA |
| Editor, borradores y proyectos | Guardado en este navegador |
| Copias JSON | Exportación e importación que conserva los proyectos existentes |
| TXT y PDF | Descarga TXT; PDF mediante el diálogo de impresión del navegador |
| Firebase: correo, Google, invitado y enlace por correo | Código preparado; validación con una cuenta y dominio reales pendiente |
| Gemini mediante Firebase AI Logic y App Check | Integración heredada y modularizada; generación real sin verificar en esta entrega |
| Imágenes reales | Pendientes; Diseñador de imágenes redacta prompts |
| Créditos y suscripciones | Solo propuesta comercial; no hay saldo real ni cobros |
| Sincronización de proyectos entre dispositivos | Pendiente |
| Interfaz ES/EN/PT | Español implementado; traducción completa pendiente |
| Instalación Android | Manifiesto e iconos web existentes; no hay APK ni service worker offline |

## Estructura

| Ruta | Responsabilidad |
| --- | --- |
| `public/index.html`, `public/styles.css` | Pantallas y presentación |
| `public/js/catalog.js` | Catálogo de 24 herramientas |
| `public/js/generators.js` | Plantillas y cálculos sin llamadas de IA |
| `public/js/app.js` | Navegación, editor y proyectos |
| `public/js/storage.js` | Borradores, copias y limpieza de diagnósticos |
| `public/js/config.js` | Configuración web pública de Firebase y modelo |
| `public/js/auth.js` | Registro, acceso, vinculación y cierre de sesión |
| `public/js/ai.js` | App Check y solicitudes de texto a Gemini |
| `scripts/` | Servidor de desarrollo y comprobaciones |
| `tests/` | Pruebas sin llamadas a servicios externos |
| `docs/` | Autenticación, próximos hitos y validación |

## Planes conservados

| Plan | Precio mensual propuesto |
| --- | --- |
| Nexa Start | US$2,99 |
| Nexa Plus | US$5,99 |
| Nexa Pro | US$11,99 |

La regla gratuita acordada es **una imagen de bienvenida por cuenta**, no una diaria. Las cuotas de créditos e imágenes que aparecen en Premium siguen siendo propuestas por validar contra el costo real. PayPal es la primera opción prevista; ninguna compra está habilitada.

## Datos existentes

Se conservaron las claves de almacenamiento de la versión anterior. En el mismo dominio y navegador, los proyectos anteriores siguen siendo legibles. Cambiar a otro dominio no traslada los datos: exporta una copia JSON desde la versión anterior e impórtala en la nueva. La importación incorpora identificadores nuevos y conserva la versión local si un identificador ya existe.

## Publicación y GitHub

El proyecto está preparado para un repositorio privado llamado `nexaone-ai`. La creación remota depende de completar el acceso a GitHub; la presencia de esta carpeta no demuestra que el repositorio remoto exista.

`netlify.toml` define `public/` como carpeta de publicación. No se ha modificado ni desplegado el sitio de Netlify existente. Antes de publicar comercialmente, completar los hitos de `docs/ROADMAP.md`.

Consulta `docs/AUTHENTICATION.md` para entender qué protege Firebase y qué falta en el servidor. No agregues contraseñas, claves privadas de IA, secretos de PayPal ni archivos de cuentas de servicio a `public/` o al repositorio.

## Continuar desde esta entrega exacta de v0.10

El código y los recursos de este ZIP corresponden al commit local `91dddf6`
(`Initialize NexaOne AI v0.10 from the existing prototype`). Se conservan los
24 archivos del proyecto original. Solo se amplió este README con las
instrucciones de instalación y conexión solicitadas. No se incorporaron cambios
de versiones posteriores. El ZIP no incluye historial `.git`, dependencias
instaladas, datos personales guardados en el navegador ni sesiones de acceso.

### Instalación local

1. Descomprime el ZIP. Entra a la carpeta `nexaone-ai/`, donde está `package.json`.
2. Instala Node.js 22 o posterior si todavía no lo tienes.
3. Abre una terminal en esa carpeta y ejecuta `npm start`.
4. Abre `http://localhost:3000` en el navegador.
5. Para revisar la base, ejecuta `npm run check` y `npm test`.

Esta versión no tiene dependencias npm: no requiere `npm install`. Para Firebase
sí necesita conexión a Internet, porque los SDK se importan desde el CDN de
Google. En un teléfono, utiliza la aplicación servida por HTTPS; abrir un HTML
sueltamente no ejecuta correctamente los módulos del proyecto.

### Conectar el proyecto existente de Firebase

1. Abre la consola de Firebase con la cuenta propietaria y selecciona
   `nexaone-ai`.
2. En Configuración del proyecto, localiza la aplicación web y comprueba que su
   objeto de configuración corresponda al de `public/js/config.js`. Este archivo
   conserva la configuración web pública del proyecto original. No contiene una
   clave privada de Gemini ni credenciales de administrador.
3. En Authentication, habilita los proveedores que usarás: correo/contraseña y
   Google; opcionalmente anónimo y vínculo de acceso por correo.
4. En los dominios autorizados de Authentication, añade el dominio exacto de la
   aplicación desplegada. Para probar localmente, revisa también `localhost`.
5. Prueba crear cuenta, verificar correo, entrar, cerrar sesión y recuperar la
   contraseña. El enlace por correo usa el origen de la página abierta.

La v0.10 no necesita Firestore ni Storage para sus proyectos: se guardan en el
navegador. Tampoco incluye reglas de base de datos o funciones de servidor.
No crees una base de datos con acceso público para intentar habilitar funciones
que esta versión todavía no implementa.

### Activar y comprobar el texto de Gemini en v0.10

1. Completa la configuración de Firebase AI Logic con Gemini Developer API en
   el proyecto existente. Revisa el acceso al modelo configurado en `config.js`,
   sus cuotas y los posibles costos.
2. Registra la aplicación web en App Check con reCAPTCHA Enterprise y configura
   los dominios del sitio para la clave pública correspondiente.
3. En la aplicación, abre Perfil → Motor de IA → Configuración y pruebas del
   laboratorio. Introduce únicamente la clave pública de sitio de App Check.
4. Pulsa Activar Gemini en este dispositivo, Verificar App Check y Probar
   conexión. Esta última acción sí solicita texto al modelo.
5. Prueba una herramienta con Generar con Gemini. Si falla, copia el diagnóstico
   y comprueba proveedores, dominios, permisos, modelo y cuota.

La clave pública de sitio se guarda por navegador en esta versión. El límite de
10 solicitudes diarias también es local y no protege contra abuso. No pegues
claves privadas de IA, contraseñas de servicios ni tokens en esa casilla.
Configurar Firebase no habilita por sí solo imágenes, créditos ni pagos.

### Continuar en Netlify

El frontend es estático: se publica la carpeta **`public/` completa**.

- Con un repositorio: coloca el contenido de `nexaone-ai/` en la raíz del repo;
  en Netlify selecciona ese repo, deja vacía la orden de compilación y usa
  `public` como directorio de publicación. El archivo `netlify.toml` ya declara
  ese directorio.
- Sin GitHub: dentro del proyecto de Netlify que desees actualizar, usa el
  despliegue manual y sube la carpeta `public/` completa, con `index.html` en
  su raíz. Conserva `js/`, CSS, manifiesto e iconos; no subas solo el HTML.
- Mantén la configuración de privacidad del sitio existente. Guarda una copia
  de sus proyectos locales y verifica el despliegue antes de hacerlo público.
- Al obtener o cambiar de dominio, actualiza los dominios de Firebase Auth y
  reCAPTCHA/App Check. Usa la dirección HTTPS definitiva para las pruebas.

No hay que introducir secretos en las variables del frontend. GitHub no es un
requisito para el despliegue manual. Este ZIP es código fuente: no demuestra que
el sitio o el repositorio remoto ya se hayan actualizado.

### Pendientes que el siguiente chat debe respetar

- Generación de imágenes reales y edición de imágenes.
- Backend con autorización y límites de uso no manipulables desde el cliente.
- Una imagen de bienvenida por cuenta verificada, controlada en el servidor.
- Créditos y suscripciones con PayPal y validación de pagos en servidor.
- Prueba real de Gemini, autenticación y App Check en el dominio final.
- Sincronización por usuario, traducción completa y validación Android.

Los botones y precios de Premium no deben presentarse como cobros operativos.
Las plantillas locales no deben presentarse como generación real de IA.

### Documentación oficial de configuración

- Firebase web: https://firebase.google.com/docs/web/setup
- Firebase Authentication: https://firebase.google.com/docs/auth/web/start
- Firebase AI Logic: https://firebase.google.com/docs/ai-logic/get-started
- App Check web: https://firebase.google.com/docs/app-check/web/recaptcha-enterprise-provider
- Netlify: https://docs.netlify.com/deploy/create-deploys/
