#!/usr/bin/env python3
"""Validador automático de diagramas Mermaid en el sitio construido (site/).

Sirve `site/` localmente, abre cada página con diagramas en Chromium (Playwright),
espera a que el motor propio `mermaid-init.js` termine de renderizar y reporta:
  1. Errores de sintaxis / renderizado (`data-mermaid-error`).
  2. Textos desbordados o recortados (`scrollWidth > clientWidth` en `.nodeLabel` / `.edgeLabel`).
  3. SVGs vacíos o con dimensiones nulas.
"""

import functools
import http.server
import os
import socketserver
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
SITE_DIR = ROOT / "site"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server(directory: Path):
    handler = functools.partial(QuietHandler, directory=str(directory))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def find_diagram_pages(site_dir: Path):
    pages = []
    for html in sorted(site_dir.rglob("*.html")):
        text = html.read_text(encoding="utf-8", errors="ignore")
        if "wiki-mermaid" in text:
            rel = html.relative_to(site_dir).as_posix()
            pages.append(rel)
    return pages


def main():
    if not SITE_DIR.exists():
        print(f"ERROR: No existe {SITE_DIR}. Ejecuta primero mkdocs build.", file=sys.stderr)
        sys.exit(2)

    pages = find_diagram_pages(SITE_DIR)
    print(f"Páginas con diagramas encontradas: {len(pages)}")

    httpd, port = start_server(SITE_DIR)
    base_url = f"http://127.0.0.1:{port}"

    total_diagrams = 0
    errors = []
    overflows = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            context = browser.new_context(viewport={"width": 1280, "height": 900})
            page = context.new_page()

            for rel in pages:
                url = f"{base_url}/{rel}"
                page.goto(url, wait_until="networkidle")
                page.wait_for_function(
                    """() => {
                        const pending = document.querySelectorAll('pre.wiki-mermaid');
                        const boxes = document.querySelectorAll('.wiki-diagram');
                        if (pending.length > 0) return false;
                        for (const b of boxes) {
                            if (!b.hasAttribute('data-mermaid-rendered') && !b.hasAttribute('data-mermaid-error')) {
                                return false;
                            }
                        }
                        return true;
                    }""",
                    timeout=15000,
                )

                results = page.evaluate(
                    """() => {
                        const boxes = Array.from(document.querySelectorAll('.wiki-diagram'));
                        return boxes.map((box, idx) => {
                            const err = box.getAttribute('data-mermaid-error');
                            if (err) {
                                return { index: idx, error: err, overflows: [] };
                            }
                            const svg = box.querySelector('svg');
                            if (!svg) {
                                return { index: idx, error: 'SVG no encontrado', overflows: [] };
                            }
                            const rect = svg.getBoundingClientRect();
                            if (rect.width < 10 || rect.height < 10) {
                                return { index: idx, error: `SVG muy pequeño (${rect.width}x${rect.height})`, overflows: [] };
                            }
                            const ov = [];
                            const labels = box.querySelectorAll('.nodeLabel, .edgeLabel');
                            for (const el of labels) {
                                const txt = (el.textContent || '').trim();
                                if (!txt) continue;
                                const fo = el.closest('foreignObject');
                                if (fo) {
                                    const target = el.querySelector('p') || el;
                                    const foRect = fo.getBoundingClientRect();
                                    const elRect = target.getBoundingClientRect();
                                    if (elRect.width > foRect.width + 4 || elRect.bottom > foRect.bottom + 4 || elRect.top < foRect.top - 4) {
                                        ov.push({
                                            text: txt.slice(0, 60),
                                            elW: Math.round(elRect.width),
                                            foW: Math.round(foRect.width),
                                            elH: Math.round(elRect.height),
                                            foH: Math.round(foRect.height),
                                            dyBottom: Math.round(elRect.bottom - foRect.bottom)
                                        });
                                    }
                                } else if (el.scrollWidth > el.clientWidth + 4) {
                                    ov.push({
                                        text: txt.slice(0, 60),
                                        scrollW: el.scrollWidth,
                                        clientW: el.clientWidth
                                    });
                                }
                            }
                            return { index: idx, error: null, overflows: ov };
                        });
                    }"""
                )

                for r in results:
                    total_diagrams += 1
                    if r["error"]:
                        errors.append((rel, r["index"], r["error"]))
                    if r["overflows"]:
                        overflows.append((rel, r["index"], r["overflows"]))

            browser.close()
    finally:
        httpd.shutdown()

    print(f"Total diagramas validados: {total_diagrams}")
    print(f"Errores de renderizado: {len(errors)}")
    for rel, idx, err in errors:
        print(f"  [ERROR] {rel} (diagrama #{idx + 1}): {err}")

    print(f"Diagramas con posible desborde de texto: {len(overflows)}")
    for rel, idx, ovs in overflows:
        print(f"  [OVERFLOW] {rel} (diagrama #{idx + 1}): {ovs}")

    if errors or overflows:
        sys.exit(1)
    print("OK: 0 errores y 0 desbordes en todos los diagramas.")


if __name__ == "__main__":
    main()
