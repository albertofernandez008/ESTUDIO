# Organización de Parciales — Biblioteca y Desarrollador IA

Aplicación web personal con un planificador de estudio, tutor Gemini, biblioteca local de archivos y un módulo opcional para proponer cambios al código de la propia aplicación mediante OpenAI.

## Puesta en marcha

1. Descomprime la carpeta completa.
2. En Windows, haz doble clic en `ABRIR-LOCAL.bat`. El lanzador busca `py -3` o `python`, elige un puerto libre entre 8000 y 8010 y abre `server.py`. El servidor te pedirá la API Key de OpenAI en la consola (no se mostrará al escribirla). La clave permanece solo en memoria y no se guarda en archivos ni en el navegador. Deja abierta la ventana negra del servidor mientras uses la aplicación; ciérrala al terminar.
3. Si aparece el mensaje de que no se encuentra Python, instala Python 3 desde https://www.python.org/downloads/windows/ y activa **Add python.exe to PATH** durante la instalación. Después vuelve a ejecutar `ABRIR-LOCAL.bat`.
4. No uses `python -m http.server`: ese servidor simple no incluye el proxy seguro de OpenAI. Si necesitas iniciarlo manualmente, ejecuta `py -3 server.py --port 8000` (o `python server.py --port 8000`) desde esta carpeta.
5. El **Tutor IA** sigue usando la clave Gemini que se configura en el botón **Agente IA** (icono de llave). El **Desarrollador IA** utiliza OpenAI por separado.
6. Para conectar una carpeta desde **Desarrollador IA**, usa Chrome o Edge actualizado y accede mediante localhost. Pulsa **Conectar carpeta**. Selecciona la carpeta raíz que contiene `index.html`.

## Biblioteca

Los archivos se guardan en IndexedDB del navegador, separados del progreso del plan. Hay una limitación de 25 MB por archivo. El tutor puede analizar PDF, imágenes PNG/JPG/WebP y texto TXT/MD/CSV/JSON cuando los marcas con **Adjuntar IA**. Los formatos DOC/DOCX, PPT/PPTX y XLS/XLSX se guardan y descargan, pero esta versión no extrae su contenido para el tutor. Los archivos no se incluyen en el JSON de progreso; se conservan en el mismo perfil y origen del navegador.

## Desarrollador IA (OpenAI)

- Utiliza la API de OpenAI mediante el servidor local `server.py`; el navegador nunca recibe la clave API.
- Al iniciar `ABRIR-LOCAL.bat`, el servidor solicita la clave con entrada oculta. La mantiene en memoria del proceso y la elimina al cerrar el servidor. No la pegues en el chat ni la guardes en `index.html`, `config.js` o GitHub.
- Modelo predeterminado: `gpt-6.3-astra`, con `reasoning.effort: xhigh`. Se puede cambiar mediante las variables de entorno `OPENAI_MODEL` y `OPENAI_REASONING_EFFORT` antes de iniciar el servidor, si tu proyecto/API tiene acceso al modelo elegido.
- Las llamadas usan la Responses API con `store: false`. Se envían las instrucciones del agente y los archivos permitidos que la app lee para construir la propuesta. No se envían `config.js`, `supabase.sql`, credenciales ni datos académicos redactados.
- Lee `index.html`, `studio.js`, `studio.css`, `logic.test.mjs` y `README.md`. Antes de enviar el código, redacta los bloques con el plan de estudio y los exámenes predeterminados, además del nombre del usuario.
- Solo puede escribir `index.html`, `studio.css`, `logic.test.mjs` y `README.md`. `studio.js`, que contiene la capa de permisos, queda en solo lectura. No crea archivos ni altera `config.js` o `supabase.sql`.
- Muestra una vista previa. Nada se escribe hasta pulsar **Aplicar cambios**.
- Antes de escribir, guarda una instantánea del contenido anterior en IndexedDB. **Deshacer último cambio** restaura esos archivos.
- Comprueba estructura HTML, sintaxis de scripts JavaScript y equilibrio básico de CSS antes de permitir aplicar. No ejecuta comandos ni pruebas Node desde el navegador.

La clave de OpenAI se solicita cada vez que se inicia el servidor local. El coste de la API se factura aparte de ChatGPT y depende del uso y del modelo. Revisa los límites de gasto en tu cuenta de OpenAI. Si el servidor se cierra, el Desarrollador IA no podrá conectar con el proxy hasta volver a ejecutar `ABRIR-LOCAL.bat`.

## Recuperación

Si un cambio deja la pantalla principal inutilizable, inicia el servidor local y abre `http://127.0.0.1:8000/recovery.html` (ajusta el puerto al que indique la ventana) o ejecuta `ABRIR-RECUPERACION.bat`. Conecta la misma carpeta para restaurar las instantáneas.

## Almacenamiento y copias

El JSON de copia de seguridad existente mantiene su formato y solo incluye el progreso del plan. La biblioteca y las instantáneas de código tienen bases IndexedDB separadas; no se mezclan con tus datos académicos. La biblioteca depende del mismo perfil y origen del navegador: cambiar de `file://` a `localhost` o a otra web crea otro almacén independiente. Descarga los originales importantes desde la biblioteca o conserva una copia externa. Exporta o copia la carpeta del proyecto por separado como respaldo adicional.

## Pruebas

Desde esta carpeta ejecuta `node --test logic.test.mjs studio.test.mjs`. La validación del navegador es estática; no reemplaza una prueba visual completa ni una llamada real a OpenAI/Gemini. El servidor `server.py` requiere conexión a Internet para comunicarse con la API de OpenAI.
