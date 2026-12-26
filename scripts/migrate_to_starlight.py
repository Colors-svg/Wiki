#!/usr/bin/env python3
"""Migra todo docs/ y los 11 archivos sin publicar de fuentes_scrapeo/data/facultad/
hacia src/content/docs/ con formato compatible con Astro Starlight + Pagefind.
"""
import os
import pathlib
import re
import shutil
import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC_DOCS = ROOT / "docs"
OUT_DOCS = ROOT / "src" / "content" / "docs"
SRC_FIGURAS = SRC_DOCS / "assets" / "figuras"
OUT_FIGURAS = ROOT / "public" / "figuras"
RAW_FCE = ROOT / "fuentes_scrapeo" / "data" / "facultad"

ADMON_MAP = {
    "note": "note",
    "info": "note",
    "tip": "tip",
    "success": "tip",
    "warning": "caution",
    "danger": "danger",
    "example": "note",
    "quote": "note",
    "abstract": "note",
}

ICON_MAP = {
    ":material-book:": "📘",
    ":material-file-pdf-box:": "📄",
    ":material-file-word-box:": "📝",
    ":material-file-excel-box:": "📊",
    ":material-open-in-new:": "↗",
    ":material-home:": "⌂",
    ":material-check-circle:": "✓",
    ":material-alert:": "⚠",
    ":material-shield-check:": "🛡",
    ":material-scale-balance:": "⚖",
    ":material-account-group:": "👥",
    ":material-bank:": "🏛",
    ":material-clock:": "⏱",
    ":material-compass:": "🧭",
    ":material-rocket-launch:": "→",
}


def strip_frontmatter(text: str):
    if text.startswith("---\n"):
        parts = text.split("---\n", 2)
        if len(parts) == 3:
            try:
                meta = yaml.safe_load(parts[1]) or {}
                if not isinstance(meta, dict):
                    meta = {}
            except Exception:
                meta = {}
            return meta, parts[2]
    return {}, text


def extract_h1(body: str, fallback: str):
    lines = body.splitlines()
    for i, line in enumerate(lines):
        if line.strip().startswith("# "):
            title = line.strip()[2:].strip()
            del lines[i]
            while i < len(lines) and not lines[i].strip():
                del lines[i]
            return title, "\n".join(lines)
    return fallback, body


def convert_admonitions(body: str) -> str:
    """Convert MkDocs `!!! type "title"` / `??? type "title"` indented blocks to Starlight `:::type[title]`."""
    lines = body.splitlines()
    out = []
    i = 0
    while i < len(lines):
        line = lines[i]
        m = re.match(r'^(\s*)(?:!!!|\?\?\?\+?)\s+(\w+)(?:\s+"([^"]*)")?\s*$', line)
        if m:
            indent, kind, title = m.groups()
            sl_kind = ADMON_MAP.get(kind.lower(), "note")
            # collect indented body lines (4 spaces more than indent)
            i += 1
            inner = []
            while i < len(lines):
                ln = lines[i]
                if ln.strip() == "":
                    # peek ahead to see if next non-empty line is still indented
                    j = i + 1
                    while j < len(lines) and lines[j].strip() == "":
                        j += 1
                    if j < len(lines) and (lines[j].startswith(indent + "    ") or lines[j].startswith(indent + "\t")):
                        inner.append("")
                        i += 1
                        continue
                    break
                if ln.startswith(indent + "    "):
                    inner.append(ln[len(indent) + 4 :])
                    i += 1
                elif ln.startswith(indent + "\t"):
                    inner.append(ln[len(indent) + 1 :])
                    i += 1
                else:
                    break
            header = f":::{sl_kind}[{title}]" if title else f":::{sl_kind}"
            out.append(header)
            out.extend(inner)
            out.append(":::")
            out.append("")
        else:
            out.append(line)
            i += 1
    return "\n".join(out)


def clean_icons(text: str) -> str:
    for k, v in ICON_MAP.items():
        text = text.replace(k, v)
    text = re.sub(r":material-[a-z0-9\-]+:", "", text)
    text = re.sub(r":fontawesome-[a-z0-9\-]+:", "", text)
    return text


def md_path_to_url(rel_path: str) -> str:
    """Convert docs-relative path to Starlight lowercase URL with /Wiki/ base."""
    rel_path = rel_path.replace("\\", "/")
    anchor = ""
    if "#" in rel_path:
        rel_path, anchor = rel_path.split("#", 1)
        anchor = "#" + anchor
    norm = os.path.normpath(rel_path).replace("\\", "/").lower()
    if norm.endswith(".md"):
        norm = norm[:-3]
    if norm.endswith("/index"):
        norm = norm[:-5]
    elif norm == "index":
        norm = ""
    norm = norm.strip("/")
    if not norm:
        return f"/Wiki/{anchor}"
    return f"/Wiki/{norm}/{anchor}"


def rewrite_links(body: str, src_rel: pathlib.Path) -> str:
    src_dir = src_rel.parent.as_posix()

    def repl_img(m):
        alt, target = m.group(1), m.group(2).strip()
        if target.startswith(("http://", "https://", "data:", "/Wiki/")):
            return m.group(0)
        resolved = os.path.normpath(os.path.join(src_dir, target)).replace("\\", "/")
        if resolved.startswith("assets/figuras/"):
            return f"![{alt}](/Wiki/figuras/{resolved[len('assets/figuras/'):]})"
        if resolved.startswith("assets/"):
            return f"![{alt}](/Wiki/{resolved})"
        return m.group(0)

    def repl_link(m):
        prefix, label, target = m.group(1), m.group(2), m.group(3).strip()
        if prefix == "!":
            return m.group(0)
        if target.startswith(("http://", "https://", "mailto:", "#", "/Wiki/")):
            return m.group(0)
        clean_t = target.split("#")[0]
        if clean_t.endswith(".md") or "assets/figuras/" in target:
            resolved = os.path.normpath(os.path.join(src_dir, target)).replace("\\", "/")
            if "assets/figuras/" in resolved:
                idx = resolved.index("assets/figuras/")
                return f"[{label}](/Wiki/figuras/{resolved[idx + len('assets/figuras/'):]})"
            return f"[{label}]({md_path_to_url(resolved)})"
        return m.group(0)

    def repl_html_href(m):
        href = m.group(1)
        if href.startswith(("http://", "https://", "mailto:", "#", "/Wiki/")):
            return m.group(0)
        # MkDocs directory-style relative href inside index.md / grupos_investigacion_activos.md
        if src_rel.name == "index.md":
            base_dir = src_dir
        else:
            base_dir = os.path.join(src_dir, src_rel.stem)
        resolved = os.path.normpath(os.path.join(base_dir, href)).replace("\\", "/")
        url = md_path_to_url(resolved)
        return f'href="{url}"'

    body = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", repl_img, body)
    body = re.sub(r"(!?)\[([^\]]+)\]\(([^)]+)\)", repl_link, body)
    body = re.sub(r'href="([^"]+)"', repl_html_href, body)
    return body


def classify(rel: pathlib.Path):
    parts = [p.lower() for p in rel.parts]
    s = rel.as_posix().lower()
    if s in ("index.md", "inicio-rapido.md", "faq.md"):
        return dict(capa="Aprender", tipo="Guía inicial", unidad="UdeA-Central", audiencia=["investigador", "docente", "estudiante"], estado="vigente", pagefind_weight=2.4)
    if parts[0] == "00_inicio_y_mocs":
        if "normativo" in s:
            return dict(capa="Normativa", tipo="Mapa temático", unidad="UdeA-Central", audiencia=["investigador", "centro", "docente"], estado="vigente", pagefind_weight=1.8)
        return dict(capa="Aprender", tipo="Mapa temático", unidad="UdeA-Central", audiencia=["investigador", "docente", "centro"], estado="vigente", pagefind_weight=2.0)
    if parts[0] == "01_roles":
        return dict(capa="Operar", tipo="Manual de rol", unidad="VRI", audiencia=["investigador", "centro", "docente"], estado="vigente", pagefind_weight=2.0)
    if parts[0] == "02_procesos_clave":
        return dict(capa="Operar", tipo="Proceso SIIU", unidad="VRI", audiencia=["investigador", "centro", "docente"], estado="vigente", pagefind_weight=2.2)
    if parts[0] == "03_guias_rapidas_cheat_sheets":
        return dict(capa="Operar", tipo="Ficha rápida", unidad="VRI", audiencia=["investigador", "centro"], estado="vigente", pagefind_weight=2.0)
    if parts[0] == "04_glosario_y_conceptos":
        return dict(capa="Aprender", tipo="Conceptos y glosario", unidad="UdeA-Central", audiencia=["investigador", "docente", "estudiante"], estado="vigente", pagefind_weight=2.2)
    if parts[0] == "05_marco_normativo":
        hist = any(k in s for k in ("as_121", "as_350", "rr_21231"))
        return dict(capa="Normativa", tipo="Síntesis normativa", unidad="UdeA-Central", audiencia=["investigador", "centro", "docente"], estado="historico" if hist else "vigente", pagefind_weight=1.5 if not hist else 0.7)
    if parts[0] == "06_ciencias_economicas_cic":
        tipo = "Grupo de investigación" if "grupos/" in s else "Comité FCE" if "comites/" in s else "Semillero" if "semilleros/" in s else "Publicación" if "publicaciones/" in s else "Centro (CIC)"
        return dict(capa="Ecosistema", tipo=tipo, unidad="FCE-CIC", audiencia=["docente", "estudiante", "investigador"], estado="vigente", pagefind_weight=1.1)
    if parts[0] == "07_investigacion_central_udea":
        tipo = "Circulares" if "circulares" in s else "Formatos" if "formato" in s else "VRI / CODI"
        return dict(capa="Ecosistema", tipo=tipo, unidad="VRI", audiencia=["investigador", "docente", "centro"], estado="vigente", pagefind_weight=1.4)
    if parts[0] == "archivo_maestro":
        tipo = "Norma fiel (LEG)" if "legalidad/" in s else "Guía fiel (VI)"
        return dict(capa="Archivo Fuente", tipo=tipo, unidad="VRI", audiencia=["centro", "investigador"], estado="referencia", pagefind_weight=0.25)
    if parts[0] == "legal":
        return dict(capa="Legal", tipo="Legal del sitio", unidad="Comunidad", audiencia=["estudiante", "docente", "investigador"], estado="vigente", pagefind_weight=0.5)
    return dict(capa="Aprender", tipo="Guía", unidad="UdeA-Central", audiencia=["estudiante", "docente"], estado="vigente", pagefind_weight=1.0)


def dump_frontmatter(fm: dict) -> str:
    clean = {k: v for k, v in fm.items() if v is not None and v != ""}
    return "---\n" + yaml.safe_dump(clean, allow_unicode=True, sort_keys=False).strip() + "\n---\n\n"


def copy_figuras():
    if OUT_FIGURAS.exists():
        shutil.rmtree(OUT_FIGURAS)
    OUT_FIGURAS.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(SRC_FIGURAS, OUT_FIGURAS)
    count = sum(1 for _ in OUT_FIGURAS.rglob("*") if _.is_file())
    print(f"Copied {count} PDF figures to public/figuras/")


def migrate_docs():
    if OUT_DOCS.exists():
        shutil.rmtree(OUT_DOCS)
    OUT_DOCS.mkdir(parents=True, exist_ok=True)

    count = 0
    for src in sorted(SRC_DOCS.rglob("*.md")):
        rel = src.relative_to(SRC_DOCS)
        # Skip mkdocs-only junk if any
        raw = src.read_text(encoding="utf-8", errors="ignore")
        old_meta, body = strip_frontmatter(raw)
        fallback_title = old_meta.get("titulo") or old_meta.get("title") or rel.stem.replace("_", " ").replace("-", " ").title()
        title, body = extract_h1(body, str(fallback_title))
        # Also remove boilerplate if still present
        body = body.replace("Documento de referencia institucional sobre procedimientos y lineamientos de investigación en la Universidad de Antioquia.", "")
        body = convert_admonitions(body)
        body = clean_icons(body)
        body = rewrite_links(body, rel)
        # Clean stray MkDocs {: .class } attribute markers on headings/blocks if needed
        body = re.sub(r"\{\s*#[^}\s]+\s*\}", "", body)

        fm = {"title": title}
        if isinstance(old_meta.get("url_origen"), str):
            fm["fuente_url"] = old_meta["url_origen"]
        fm.update(classify(rel))

        # Lowercase destination path for consistent Starlight URLs
        dest = OUT_DOCS / pathlib.Path(*[p.lower() for p in rel.parts])
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(dump_frontmatter(fm) + body.strip() + "\n", encoding="utf-8")
        count += 1
    print(f"Migrated {count} docs from docs/ -> src/content/docs/")


def integrate_unprocessed_fce():
    """Integrate the 11+ unprocessed institutional pages from fuentes_scrapeo/data/facultad/."""
    targets = [
        ("inicio.md", "index.md", "Panorama FCE", "Presentación general de la Facultad de Ciencias Económicas (UdeA)."),
        ("acerca-facultad/quienes-somos.md", "quienes-somos.md", "Quiénes somos (FCE)", "Identidad, historia y propósito de la Facultad de Ciencias Económicas."),
        ("acerca-facultad/direccionamiento-estrategico.md", "direccionamiento-estrategico.md", "Direccionamiento estratégico", "Plan de acción, misión, visión y objetivos estratégicos de la FCE."),
        ("acerca-facultad/dependencias-administrativas.md", "dependencias-administrativas.md", "Dependencias administrativas", "Estructura interna y oficinas de apoyo de la Facultad."),
        ("acerca-facultad/informe-gestion.md", "informe-gestion.md", "Informe de gestión", "Rendición de cuentas e indicadores de gestión institucional."),
        ("acerca-facultad/normativa.md", "normativa-fce.md", "Normativa de la Facultad", "Acuerdos y disposiciones internas de la Facultad de Ciencias Económicas."),
        ("acerca-facultad/atencion-ciudadano.md", "atencion-ciudadano.md", "Atención al ciudadano (FCE)", "Canales oficiales de atención, PQRS y trámites en la Facultad."),
        ("estudiar-facultad/pregrados.md", "pregrados.md", "Programas de pregrado", "Oferta de pregrados de la Facultad de Ciencias Económicas."),
        ("estudiar-facultad/posgrados.md", "posgrados.md", "Programas de posgrado", "Especializaciones, maestrías y doctorados de la Facultad."),
        ("servicios-extension/edupermanente.md", "educacion-permanente.md", "Educación permanente", "Cursos, diplomados y formación continua de la FCE."),
        ("servicios-extension/laboratorio.md", "laboratorios.md", "Laboratorios y espacios", "Laboratorios de apoyo académico y de investigación de la FCE."),
    ]
    out_dir = OUT_DOCS / "facultad-fce"
    out_dir.mkdir(parents=True, exist_ok=True)
    added = 0
    for src_rel, out_name, fallback_title, desc in targets:
        p = RAW_FCE / src_rel
        if not p.exists():
            continue
        raw = p.read_text(encoding="utf-8", errors="ignore")
        old_meta, body = strip_frontmatter(raw)
        title, body = extract_h1(body, fallback_title)
        if not title or len(title) < 3:
            title = fallback_title
        body = body.replace("Documento de referencia institucional sobre procedimientos y lineamientos de investigación en la Universidad de Antioquia.", "")
        body = convert_admonitions(body)
        body = clean_icons(body)
        # Clean stray external broken generic icon imgs from scraper
        body = re.sub(r"!\[Archivo Genérico\]\([^)]+\)\n*", "", body)
        # Trim raw huge inline URLs inside markdown link text
        body = re.sub(r"\[(https?://[^\]]{55,})\]\((https?://[^)]+)\)", r"[Ver enlace oficial](\2)", body)

        fm = {
            "title": title,
            "description": desc,
            "capa": "Aprender",
            "tipo": "Facultad FCE",
            "unidad": "FCE-CIC",
            "audiencia": ["estudiante", "docente", "investigador"],
            "estado": "vigente",
            "pagefind_weight": 1.6,
        }
        if isinstance(old_meta.get("url_origen"), str):
            fm["fuente_url"] = old_meta["url_origen"]

        (out_dir / out_name).write_text(dump_frontmatter(fm) + body.strip() + "\n", encoding="utf-8")
        added += 1
    print(f"Integrated {added} previously unprocessed FCE pages into src/content/docs/facultad-fce/")


if __name__ == "__main__":
    copy_figuras()
    migrate_docs()
    integrate_unprocessed_fce()
