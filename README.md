# Organización de Parciales — Biblioteca y Desarrollador IA

Aplicación web personal con un planificador de estudio, tutor Gemini, biblioteca local de archivos y un módulo opcional para proponer cambios al código de la propia aplicación.

## Puesta en marcha

1. Descomprime la carpeta completa.
2. En Windows, haz doble clic en `ABRIR-LOCAL.bat`. El lanzador busca `py -3` o `python`, elige un puerto libre entre 8000 y 8010 y comprueba que el servidor responde antes de abrir el navegador. Deja abierta la ventana negra del servidor mientras uses la aplicación; ciérrala al terminar.
3. Si aparece el mensaje de que no se encuentra Python, instala Python 3 desde https://www.python.org/downloads/windows/ y activa **Add python.exe to PATH** durante la instalación. Después vuelve a ejecutar `ABRIR-LOCAL.bat`.
4. Si necesitas iniciar el servidor manualmente, abre una terminal dentro de esta carpeta y ejecuta `py -3 -m http.server 8000 --bind 127.0.0.1` (o `python -m http.server 8000 --bind 127.0.0.1`). Abre la dirección que indique el servidor.
5. Configura tu clave de Google AI Studio en el botón **Agente IA** (icono de llave). La clave se guarda en `localStorage` del navegador.
6. Para conectar una carpeta desde **Desarrollador IA**, usa Chrome o Edge actualizado y accede mediante HTTPS o localhost. Pulsa **Conectar carpeta**. Selecciona la carpeta raíz que contiene `index.html`.

## Biblioteca

Los archivos se guardan en IndexedDB del navegador, separados del progreso del plan. Hay una limitación de 25 MB por archivo. El tutor puede analizar PDF, imágenes PNG/JPG/WebP y texto TXT/MD/CSV/JSON cuando los marcas con **Adjuntar IA**. Los formatos DOC/DOCX, PPT/PPTX y XLS/XLSX se guardan y descargan, pero esta versión no extrae su contenido para el tutor. Los archivos no se incluyen en el JSON de progreso; se conservan en el mismo perfil y origen del navegador.

## Desarrollador IA

- Utiliza la clave Gemini guardada por el tutor.
- En primer lugar llama a `gemini-4-hydrogen` con `thinkingLevel: XHIGH`; si no está disponible por permisos, saturación o compatibilidad, usa `gemini-3.8-flash` con `HIGH`. Google documenta `XHIGH` como el nivel de razonamiento más profundo de Hydrogen.
- Lee `index.html`, `studio.js`, `studio.css`, `logic.test.mjs` y `README.md`. Antes de enviar el código, redacta los bloques con el plan de estudio y los exámenes predeterminados, además del nombre del usuario. No envía `config.js`, `supabase.sql`, claves, estado guardado del plan ni documentos de la biblioteca.
- Solo puede escribir `index.html`, `studio.css`, `logic.test.mjs` y `README.md`. `studio.js`, que contiene la capa de permisos, queda en solo lectura. No crea archivos ni altera `config.js` o `supabase.sql`.
- Muestra una vista previa. Nada se escribe hasta pulsar **Aplicar cambios**.
- Antes de escribir, guarda una instantánea del contenido anterior en IndexedDB. **Deshacer último cambio** restaura esos archivos.
- Comprueba estructura HTML, sintaxis de scripts JavaScript y equilibrio básico de CSS antes de permitir aplicar. No ejecuta comandos ni pruebas Node desde el navegador.

El acceso a la carpeta lo concede el propio usuario desde el selector del navegador. Para mantenerlo, el navegador puede pedir renovar el permiso tras cerrar la sesión. Después de aplicar un cambio, recarga la página para ver la nueva versión. Si `index.html` queda inutilizable, ejecuta `ABRIR-RECUPERACION.bat` o inicia el servidor local y abre `http://localhost:8000/recovery.html` para recuperar una instantánea.

## Almacenamiento y copias

El JSON de copia de seguridad existente mantiene su formato y solo incluye el progreso del plan. La biblioteca y las instantáneas de código tienen bases IndexedDB separadas; no se mezclan con tus datos académicos. La biblioteca depende del mismo perfil y origen del navegador: cambiar de `file://` a `localhost` o a otra web crea otro almacén independiente. Descarga los originales importantes desde la biblioteca o conserva una copia externa. Exporta o copia la carpeta del proyecto por separado como respaldo adicional.

## Pruebas

Desde esta carpeta ejecuta `node --test logic.test.mjs studio.test.mjs`. La validación del navegador es estática; no reemplaza una prueba visual completa ni una llamada real a Gemini.
