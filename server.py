#!/usr/bin/env python3
"""Servidor local para la app y proxy seguro de OpenAI Responses API.
La clave se solicita al iniciar y solo permanece en memoria del proceso.
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from getpass import getpass
from pathlib import Path
import argparse, json, os, sys

ROOT = Path(__file__).resolve().parent
MODEL = os.environ.get("OPENAI_MODEL", "gpt-6.3-astra")
EFFORT = os.environ.get("OPENAI_REASONING_EFFORT", "xhigh")
API_KEY = ""

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, fmt, *args):
        # No registrar cuerpos ni credenciales.
        sys.stdout.write("[web] " + (fmt % args) + "\n")

    def _json(self, code, payload):
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def do_POST(self):
        if self.path != "/api/openai/developer":
            return self._json(404, {"error": "Ruta no encontrada."})
        origin = self.headers.get("Origin", "")
        if origin and not (origin.startswith("http://127.0.0.1:") or origin.startswith("http://localhost:")):
            return self._json(403, {"error": "Solo se permiten solicitudes desde la aplicación local."})
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 2_500_000:
                return self._json(413, {"error": "La petición está vacía o supera el límite permitido."})
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            instructions = str(body.get("instructions", "")).strip()
            prompt = str(body.get("prompt", "")).strip()
            if not instructions or not prompt:
                return self._json(400, {"error": "Faltan las instrucciones o el contenido del proyecto."})
            payload = {
                "model": MODEL,
                "reasoning": {"effort": EFFORT},
                "instructions": instructions,
                "input": prompt,
                "text": {"format": {"type": "json_object"}},
                "max_output_tokens": 20000,
                "store": False
            }
            req = Request("https://api.openai.com/v1/responses", data=json.dumps(payload).encode("utf-8"), headers={
                "Authorization": "Bearer " + API_KEY,
                "Content-Type": "application/json"
            }, method="POST")
            try:
                with urlopen(req, timeout=240) as response:
                    data = json.loads(response.read().decode("utf-8"))
            except HTTPError as e:
                try: err = json.loads(e.read().decode("utf-8"))
                except Exception: err = {}
                message = (err.get("error") or {}).get("message") or f"OpenAI respondió HTTP {e.code}."
                return self._json(e.code, {"error": message, "type": (err.get("error") or {}).get("type")})
            except URLError as e:
                return self._json(502, {"error": f"No se pudo conectar con OpenAI: {e.reason}"})
            text = str(data.get("output_text") or "").strip()
            if not text:
                chunks = []
                for item in data.get("output", []):
                    if item.get("type") == "message":
                        for part in item.get("content", []):
                            if part.get("type") in ("output_text", "text"):
                                chunks.append(part.get("text", ""))
                text = "\n".join(chunks).strip()
            if not text:
                details = data.get("incomplete_details") or {}
                status = data.get("status", "desconocido")
                return self._json(502, {"error": f"OpenAI no devolvió texto utilizable (estado: {status}; motivo: {details.get('reason', 'sin detalle')})."})
            self._json(200, {"text": text, "model": data.get("model", MODEL), "level": EFFORT.upper(), "response_id": data.get("id", "")})
        except json.JSONDecodeError:
            self._json(400, {"error": "La petición no contiene JSON válido."})
        except Exception as e:
            self._json(500, {"error": f"Error local al procesar la petición: {e}"})


def main():
    global API_KEY
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    print("\nOrganización de Parciales · Servidor local")
    print("La clave OpenAI no se guardará en archivos; solo estará en memoria mientras este servidor esté abierto.")
    API_KEY = getpass("Pega tu API Key de OpenAI (no se mostrará): ").strip()
    if not API_KEY:
        print("No se ha introducido ninguna clave. Cerrando.")
        raise SystemExit(2)
    server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    print(f"\nServidor listo: http://127.0.0.1:{args.port}/")
    print(f"Desarrollador IA: OpenAI {MODEL} · razonamiento {EFFORT.upper()}")
    print("Mantén esta ventana abierta mientras uses la aplicación. Ctrl+C para cerrar.\n")
    try: server.serve_forever()
    except KeyboardInterrupt: print("\nCerrando servidor local…")
    finally:
        API_KEY = ""
        server.server_close()

if __name__ == "__main__": main()
