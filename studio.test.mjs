import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = path.dirname(new URL(import.meta.url).pathname);
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "studio.js"), "utf8");
const css = fs.readFileSync(path.join(root, "studio.css"), "utf8");
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
const recovery = fs.readFileSync(path.join(root, "recovery.html"), "utf8");

test("la biblioteca y el desarrollador IA aparecen integrados en la app", () => {
  assert.match(html, /id="btn-open-library"/);
  assert.match(html, /id="modal-library"/);
  assert.match(html, /id="btn-open-developer"/);
  assert.match(html, /id="modal-developer"/);
  assert.match(html, /<script src="\.\/studio\.js"><\/script>/);
  assert.match(html, /rel="stylesheet" href="\.\/studio\.css"/);
});

test("la biblioteca persiste los binarios en IndexedDB, no en localStorage", () => {
  assert.match(js, /alberto_studio_tools_v1/);
  assert.match(js, /createObjectStore\("docs"/);
  assert.match(js, /blob:file/);
  assert.match(js, /MAX_FILE_BYTES = 25 \* 1024 \* 1024/);
  assert.match(js, /tx\.oncomplete = \(\) => resolve\(result\)/);
  assert.match(js, /filter\.innerHTML=.*subjectOptions/);
});

test("los adjuntos compatibles se preparan para el tutor y los formatos Office se excluyen", () => {
  assert.match(js, /AI_TEXT_EXT/);
  assert.match(js, /AI_BINARY_EXT/);
  assert.match(js, /inlineData/);
  assert.match(js, /no se puede interpretar desde el tutor/);
  assert.match(html, /buildStudyAttachmentParts/);
  assert.match(html, /btn-library-open-tutor/);
  assert.match(html, /el plan, los exámenes incrustados y el nombre se redactan/i);
});

test("el agente exige autorización de carpeta y restringe las rutas editables", () => {
  assert.match(js, /showDirectoryPicker/);
  assert.match(js, /mode:"readwrite"/);
  assert.match(js, /Archivos editables: \$\{DEV_WRITE\.join/);
  assert.match(js, /DEV_READ = \["index\.html", "studio\.js", "studio\.css", "logic\.test\.mjs", "README\.md"\]/);
  assert.match(js, /DEV_WRITE = \["index\.html", "studio\.css", "logic\.test\.mjs", "README\.md"\]/);
  assert.match(js, /fragmento literal, exacto y aparecer una sola vez/);
  assert.match(js, /config\.js/);
  assert.match(js, /redactPrivateAppData/);
  assert.match(js, /DATOS PERSONALES DEL PLAN REDACTADOS/);
  assert.match(js, /DATOS DE EXÁMENES PREDETERMINADOS REDACTADOS/);
});

test("el desarrollador usa el proxy local de OpenAI y no expone la clave en el navegador", () => {
  assert.match(js, /fetch\("\/api\/openai\/developer"/);
  assert.match(js, /DEV_SYSTEM_PROMPT/);
  assert.doesNotMatch(js, /x-goog-api-key|generateContent\?key=|getGeminiKey\(\),prompt/);
  const server = fs.readFileSync(path.join(root, "server.py"), "utf8");
  assert.match(server, /gpt-6\.3-astra/);
  assert.match(server, /reasoning.*effort.*EFFORT/s);
  assert.match(server, /getpass\(/);
  assert.match(server, /store.*False/);
  assert.match(server, /127\.0\.0\.1/);
});

test("cada aplicación conserva instantánea y existe una acción de deshacer", () => {
  assert.match(js, /dbRequest\("snapshots","put",snap\)/);
  assert.match(js, /undoLastDeveloperChange/);
  assert.match(js, /const rollback=\{\}/);
  assert.match(js, /writeProjectFile\(path,text\)/);
  assert.match(html, /id="btn-dev-undo"/);
});

test("la interfaz incluye adaptación móvil y preferencia de movimiento reducido", () => {
  assert.match(css, /@media\(max-width:700px\)/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});

test("el README explica permisos, límites de formatos y recuperación", () => {
  assert.match(readme, /localhost/);
  assert.match(readme, /25 MB/);
  assert.match(readme, /Deshacer último cambio/);
  assert.match(readme, /ABRIR-RECUPERACION\.bat/);
  assert.match(readme, /no extrae su contenido/);
});

// Compilar (sin ejecutar) todos los scripts inline para detectar errores sintácticos.
test("los scripts inline del HTML pasan compilación sintáctica", () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  assert.ok(scripts.length >= 2);
  for (const script of scripts) assert.doesNotThrow(() => new Function(script));
  assert.doesNotThrow(() => new Function(js));
});


test("la redacción de privacidad elimina el plan y los exámenes del código enviado al modelo", () => {
  const start = js.indexOf("  function redactPrivateAppData(");
  const end = js.indexOf("\n  const DEV_SYSTEM_PROMPT", start);
  assert.ok(start >= 0 && end > start);
  const helper = js.slice(start, end);
  const redact = vm.runInNewContext(`${helper}\nredactPrivateAppData;`);
  const source = `const STUDY_PLAN = [\n      { title: "HORARIO PRIVADO" }\n    ];\nconst exams = customExams || [\n        { title: "EXAMEN PRIVADO" }\n      ];\nHola Alberto · Plan Parciales Dic 2026`;
  const output = redact({ "index.html": source })["index.html"];
  assert.doesNotMatch(output, /HORARIO PRIVADO|EXAMEN PRIVADO|Alberto|Plan Parciales Dic 2026/);
  assert.match(output, /DATOS PERSONALES DEL PLAN REDACTADOS/);
  assert.match(output, /DATOS DE EXÁMENES PREDETERMINADOS REDACTADOS/);
});

test("la página independiente de recuperación restaura los cuatro archivos editables", () => {
  assert.match(recovery, /alberto_studio_tools_v1/);
  assert.match(recovery, /showDirectoryPicker/);
  assert.match(recovery, /studio\.css/);
  assert.match(recovery, /No se pudo completar la restauración/);
  assert.match(recovery, /rollback/);
  assert.doesNotMatch(recovery, /"studio\.js"/);
  const scripts=[...recovery.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
  assert.equal(scripts.length,1);
  assert.doesNotThrow(()=>new Function(scripts[0]));
});
