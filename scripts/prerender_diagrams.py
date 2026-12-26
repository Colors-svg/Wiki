#!/usr/bin/env python3
"""Pre-renderiza todos los bloques ```mermaid de src/content/docs/ a SVGs estáticos
(claro + oscuro) usando Chromium local (Playwright) y el mermaid.min.js existente.
Elimina por completo los 3.5 MB de Mermaid del navegador del usuario:
  - 0 KB JS de Mermaid en cliente
  - 0 ms de renderizado
  - 0 CLS (salto de layout)
"""
import functools
import hashlib
import http.server
import pathlib
import re
import socketserver
import threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DOCS = ROOT / "src" / "content" / "docs"
OUT_DIR = ROOT / "public" / "diagrams"
MERMAID_JS = ROOT / "docs" / "javascripts" / "vendor" / "mermaid.min.js"

FONT = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"

LIGHT_THEME = {
    "darkMode": False,
    "background": "transparent",
    "fontFamily": FONT,
    "fontSize": "14px",
    "primaryColor": "#f2f6f4",
    "primaryTextColor": "#17211c",
    "primaryBorderColor": "#026937",
    "secondaryColor": "#e4f2ea",
    "secondaryTextColor": "#17211c",
    "secondaryBorderColor": "#35944b",
    "tertiaryColor": "#ffffff",
    "tertiaryTextColor": "#17211c",
    "tertiaryBorderColor": "#3ebdac",
    "lineColor": "#4f5f56",
    "textColor": "#17211c",
    "mainBkg": "#f2f6f4",
    "nodeBorder": "#026937",
    "clusterBkg": "#ffffff",
    "clusterBorder": "#d2dcd6",
    "edgeLabelBackground": "#ffffff",
    "actorBkg": "#f2f6f4",
    "actorBorder": "#026937",
    "actorTextColor": "#17211c",
    "actorLineColor": "#8d9e94",
    "signalColor": "#17211c",
    "signalTextColor": "#17211c",
    "labelBoxBkgColor": "#f2f6f4",
    "labelBoxBorderColor": "#d2dcd6",
    "labelTextColor": "#17211c",
    "noteBkgColor": "#e4f2ea",
    "noteTextColor": "#17211c",
    "noteBorderColor": "#026937",
    "pie1": "#026937",
    "pie2": "#35944b",
    "pie3": "#8dc63f",
    "pie4": "#3ebdac",
    "pie5": "#1b5e3d",
    "pieTitleTextColor": "#17211c",
    "pieSectionTextColor": "#ffffff",
    "pieLegendTextColor": "#17211c",
}

DARK_THEME = {
    "darkMode": True,
    "background": "transparent",
    "fontFamily": FONT,
    "fontSize": "14px",
    "primaryColor": "#131c18",
    "primaryTextColor": "#e7efe9",
    "primaryBorderColor": "#4ebf6d",
    "secondaryColor": "#182820",
    "secondaryTextColor": "#e7efe9",
    "secondaryBorderColor": "#3ebdac",
    "tertiaryColor": "#0e1512",
    "tertiaryTextColor": "#e7efe9",
    "tertiaryBorderColor": "#8dc63f",
    "lineColor": "#7f9487",
    "textColor": "#e7efe9",
    "mainBkg": "#131c18",
    "nodeBorder": "#4ebf6d",
    "clusterBkg": "#0e1512",
    "clusterBorder": "#293830",
    "edgeLabelBackground": "#0c1210",
    "actorBkg": "#131c18",
    "actorBorder": "#4ebf6d",
    "actorTextColor": "#e7efe9",
    "actorLineColor": "#4d6055",
    "signalColor": "#e7efe9",
    "signalTextColor": "#e7efe9",
    "labelBoxBkgColor": "#131c18",
    "labelBoxBorderColor": "#293830",
    "labelTextColor": "#e7efe9",
    "noteBkgColor": "#182820",
    "noteTextColor": "#e7efe9",
    "noteBorderColor": "#3ebdac",
    "pie1": "#026937",
    "pie2": "#35944b",
    "pie3": "#8dc63f",
    "pie4": "#3ebdac",
    "pie5": "#4ebf6d",
    "pieTitleTextColor": "#e7efe9",
    "pieSectionTextColor": "#ffffff",
    "pieLegendTextColor": "#e7efe9",
}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    md_files = sorted(DOCS.rglob("*.md"))
    unique_sources = {}
    file_hits = []

    for p in md_files:
        txt = p.read_text(encoding="utf-8", errors="ignore")
        blocks = list(re.finditer(r"```mermaid\s*\n(.*?)```", txt, flags=re.S))
        if not blocks:
            continue
        file_hits.append((p, len(blocks)))
        for b in blocks:
            src = b.group(1).strip()
            h = hashlib.sha1(src.encode("utf-8")).hexdigest()[:12]
            unique_sources[h] = src

    print(f"Found {len(unique_sources)} unique Mermaid blocks across {len(file_hits)} files.")
    if not unique_sources:
        return

    mermaid_js_text = MERMAID_JS.read_text(encoding="utf-8")
    rendered = 0
    errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 900})
        page.set_content(
            """<!doctype html><html><head><meta charset="utf-8">
            <style>body{font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;margin:0;padding:0;}</style>
            </head><body><div id="host"></div></body></html>"""
        )
        page.add_script_tag(content=mermaid_js_text)

        for h, src in unique_sources.items():
            for mode, theme_vars in (("light", LIGHT_THEME), ("dark", DARK_THEME)):
                out_file = OUT_DIR / f"{h}-{mode}.svg"
                try:
                    svg = page.evaluate(
                        """async ([id, code, tv]) => {
                            window.mermaid.initialize({
                                startOnLoad: false,
                                securityLevel: 'loose',
                                theme: 'base',
                                fontFamily: tv.fontFamily,
                                themeVariables: tv,
                                flowchart: { htmlLabels: false, padding: 14, nodeSpacing: 34, rankSpacing: 42, curve: 'basis', useMaxWidth: false },
                                sequence: { diagramMarginX: 18, diagramMarginY: 14, actorMargin: 40, useMaxWidth: false },
                                mindmap: { padding: 14, useMaxWidth: false },
                                pie: { useMaxWidth: false }
                            });
                            const res = await window.mermaid.render(id, code);
                            return res.svg;
                        }""",
                        [f"d_{h}_{mode}", src, theme_vars],
                    )
                    # Ensure clean XML header & readable viewBox scaling
                    if 'xmlns="http://www.w3.org/2000/svg"' not in svg:
                        svg = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
                    out_file.write_text(svg, encoding="utf-8")
                    rendered += 1
                except Exception as exc:
                    errors.append((h, mode, str(exc)))
        browser.close()

    print(f"Rendered {rendered} static SVGs ({len(errors)} errors).")
    for e in errors:
        print("  ERROR:", e)

    # Replace fenced mermaid blocks in src/content/docs/ with crisp zero-JS figure elements
    replaced_total = 0
    for p, _ in file_hits:
        txt = p.read_text(encoding="utf-8")

        def repl(m):
            nonlocal replaced_total
            src = m.group(1).strip()
            h = hashlib.sha1(src.encode("utf-8")).hexdigest()[:12]
            light_f = OUT_DIR / f"{h}-light.svg"
            dark_f = OUT_DIR / f"{h}-dark.svg"
            if not (light_f.exists() and dark_f.exists()):
                return m.group(0)
            replaced_total += 1
            return (
                f'<figure class="wiki-diagram-static" data-caption="Diagrama">\n'
                f'  <button type="button" class="wiki-diagram-zoom" aria-label="Ampliar diagrama">Ampliar</button>\n'
                f'  <img class="wiki-diag-light" src="/Wiki/diagrams/{h}-light.svg" alt="Diagrama del proceso" loading="lazy" />\n'
                f'  <img class="wiki-diag-dark" src="/Wiki/diagrams/{h}-dark.svg" alt="Diagrama del proceso" loading="lazy" />\n'
                f'</figure>'
            )

        new_txt = re.sub(r"```mermaid\s*\n(.*?)```", repl, txt, flags=re.S)
        if new_txt != txt:
            p.write_text(new_txt, encoding="utf-8")
    print(f"Replaced {replaced_total} Mermaid blocks with zero-JS static SVGs.")


if __name__ == "__main__":
    main()
