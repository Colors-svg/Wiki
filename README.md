# Documentación y Base de Conocimiento del SIIU

Portal técnico, operativo y normativo del **Sistema de Información para la Investigación Universitaria (SIIU)** — Universidad de Antioquia (iniciativa comunitaria no oficial basada en documentación pública).

> **Wiki interactiva en línea:** [https://colors-svg.github.io/Wiki/](https://colors-svg.github.io/Wiki/)

---

## Estructura de la Wiki (5 Pestañas)

1. **Inicio** — Portada con tarjetas de tarea, [inicio rápido (5 min)](docs/inicio-rapido.md), [preguntas frecuentes (FAQ)](docs/faq.md) y mapas de contenido (`MOC_*`).
2. **Guía SIIU** — Manuales por rol (Investigador, Centro, Vicerrectoría), 9 procesos del ciclo de vida, fichas rápidas, catálogo de formatos, glosario y catálogo oficial de 31 documentos.
3. **Normativa** — 21 fichas didácticas de acuerdos superiores, leyes, resoluciones rectorales y manuales agrupadas por tema (organización, finanzas/contratación, PI/ética/SIIU).
4. **Ecosistema UdeA** — Portal de Investigación Central (CODI, 66 circulares, formatos, ética, acceso abierto) y caso aplicado de la Facultad de Ciencias Económicas / CIC (9 grupos individuales, semilleros, revistas, 20 comités y directorio).
5. **Archivo Fuente** — Transcripciones fieles 1 a 1 de las guías `VI-GU-*`, instructivos `VI-IN-*`, `TR-CODI-833` y 21 normas `LEG-*`, además de enlaces a los PDFs originales y la información legal del sitio.

---

## Organización del Repositorio

```text
├── mkdocs.yml                         # Configuración MkDocs Material (5 pestañas, modo claro/oscuro)
├── docs/                              # Fuente web publicada en GitHub Pages
│   ├── 00_INICIO_Y_MOCS/              # Mapas de contenido (MOC)
│   ├── 01_ROLES/                      # Manuales por rol operativo y gobernanza
│   ├── 02_PROCESOS_CLAVE/             # 9 flujos secuenciales del ciclo de vida
│   ├── 03_GUIAS_RAPIDAS_CHEAT_SHEETS/ # Fichas rápidas, reglas de oro y formatos
│   ├── 04_GLOSARIO_Y_CONCEPTOS/       # Glosario y catálogo de 31 documentos
│   ├── 05_MARCO_NORMATIVO/            # 21 fichas didácticas del marco legal UdeA
│   ├── 06_CIENCIAS_ECONOMICAS_CIC/    # CIC, 9 grupos en fichas, semilleros, revistas y 20 comités
│   ├── 07_INVESTIGACION_CENTRAL_UDEA/ # CODI, formatos, circulares VRI, ética y acceso abierto
│   ├── archivo_maestro/               # Transcripciones fieles VI-GU, VI-IN y legalidad/
│   ├── assets/                        # Logotipos SVG UdeA, horizonte 3D y 863 figuras PNG
│   ├── javascripts/                   # Carga bajo demanda de Mermaid, zoom modal y logos duales
│   └── stylesheets/extra.css          # Sistema editorial v2 basado en Paleta-Udea
├── overrides/                         # Plantillas Jinja2 (fuentes web, nav prev/next y footer)
├── fuentes_pdf/                       # PDFs originales de la Vicerrectoría
├── Legalidad/                         # PDFs originales de Acuerdos Superiores y Resoluciones
└── scripts/                           # Utilidades de validación y extracción en Python
```

---

## Desarrollo y Verificación Local

```bash
# Compilar en modo estricto (detecta enlaces y anclas rotos)
uv run --python 3.12 --with mkdocs-material mkdocs build --strict

# Servir localmente con recarga en vivo
uv run --python 3.12 --with mkdocs-material mkdocs serve

# Verificar codificación de archivos Markdown
python3 scripts/check_encoding.py

# Desplegar a GitHub Pages
uv run --python 3.12 --with mkdocs-material mkdocs gh-deploy --force
```
