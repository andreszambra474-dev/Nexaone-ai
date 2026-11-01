# Validación de la entrega 0.10.0

Fecha: 30 de octubre de 2026.

## Comprobaciones ejecutadas

- `npm run check`: sintaxis de los archivos JavaScript, existencia de recursos HTML, identificadores únicos y manifiesto. Resultado: correcto.
- `npm test`: 11 pruebas de catálogo, cálculos, duraciones, prompts, importación, borradores, cancelación de guardados y ocultación de datos en diagnósticos. Resultado: 11 correctas.
- Navegador de prueba: pantalla inicial, catálogo de 24 herramientas y apertura del editor.
- Generación de una plantilla de guion de 30 segundos; resultado editable con cierre de frase completo.
- Guardado de un proyecto, recarga de la página y reapertura del proyecto con su contenido.

## Límites de esta validación

No se han probado en vivo registro o acceso con cuentas de Firebase, App Check, una respuesta de Gemini, generación de imágenes, PayPal, descuento de créditos ni sincronización entre dispositivos. No se ha probado una instalación en un teléfono Android real. Las pruebas locales no demuestran el funcionamiento de esos servicios.

La configuración pública de Firebase y el modelo se conservaron de la v0.9. El código comercial y los controles de servidor indicados como pendientes no existen en esta entrega. No se ha desplegado sobre el sitio de Netlify existente.
