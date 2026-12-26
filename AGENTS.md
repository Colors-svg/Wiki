# CONTEXTO DEL PROYECTO PARA AGENTES IA

Este documento condensa la arquitectura real, convenciones operativas y reglas técnicas del repositorio **Wiki SIIU**, permitiendo que cualquier agente IA retome el trabajo con contexto preciso.

---

## 1. Identidad y Misión del Proyecto

- **Entidad:** Universidad de Antioquia (UdeA) — Comunidad Universitaria (iniciativa académica independiente no oficial basada en documentación pública de la Vicerrectoría de Investigación).
- **Objeto:** Plataforma de documentación técnica, operativa y jurídica del **Sistema de Información para la Investigación Universitaria (SIIU)**.
- **Repositorio Oficial:** `https://github.com/Colors-svg/Wiki`
- **Sitio Público en Vivo (GitHub Pages):** `https://colors-svg.github.io/Wiki/`
- **Diseño de Marca Oficial:** Sistema editorial limpio v2 basado en **Paleta-Udea** (`https://github.com/Colors-svg/Paleta-Udea`):
  - Verde Bosque Institucional: `#026937` (claro, color de marca y enlaces)
  - Verde Follaje Vivo: `#35944b` / `#4ebf6d` (oscuro, alto contraste AA)
  - Verde Lima Acento: `#8dc63f` y Turquesa Caribe: `#3ebdac` (diagramas Mermaid y acentos secundarios)
  - Modo claro (`default`) por defecto para lectura académica prolongada, con toggle a modo oscuro (`slate`).

---

## 2. Arquitectura de Carpetas Real

```text
├── docs/                                # Directorio raíz para MkDocs Material (185 archivos .md)
│   ├── index.md                         # Portada con tarjetas de tarea y dominio
│   ├── inicio-rapido.md                 # Recorrido guiado de 5 minutos
│   ├── faq.md                           # Preguntas frecuentes
│   ├── 00_INICIO_Y_MOCS/                # 5 Mapas de Contenido (MOCs temáticos)
│   ├── 01_ROLES/                        # 5 manuales operativos por rol y gobernanza
│   ├── 02_PROCESOS_CLAVE/               # 9 flujos paso a paso del ciclo de vida
│   ├── 03_GUIAS_RAPIDAS_CHEAT_SHEETS/   # 4 fichas rápidas, reglas de oro y formatos
│   ├── 04_GLOSARIO_Y_CONCEPTOS/         # Glosario canónico y catálogo de 31 documentos
│   ├── 05_MARCO_NORMATIVO/              # 21 síntesis didácticas del marco normativo UdeA
│   ├── 06_CIENCIAS_ECONOMICAS_CIC/      # Ecosistema FCE/CIC: grupos/, semilleros/, publicaciones/, comites/
│   ├── 07_INVESTIGACION_CENTRAL_UDEA/   # Portal VRI/CODI: cronograma 2026, formatos, 66 circulares, ética, acceso abierto
│   ├── archivo_maestro/                 # Transcripciones 1 a 1 de 31 guías/instructivos + TR-CODI-833 + índice
│   │   └── legalidad/                   # Transcripciones 1 a 1 de las 21 normas institucionales
│   ├── legal/                           # 6 páginas legales del sitio comunitario
│   ├── assets/                          # Logotipos SVG (verde/blanco/favicon), footer-3d-udea.svg y figuras/
│   │   └── figuras/                     # 863 capturas reales extraídas de los PDFs
│   ├── javascripts/                     # mermaid-init.js (lazy-load), diagram-zoom.js, site-logo.js, vendor/mermaid.min.js
│   └── stylesheets/extra.css            # Sistema editorial v2 (tokens en 2 capas, rem, claro/oscuro AA)
│
├── overrides/                           # main.html (fuentes Inter/JetBrains + prev/next) y partials/footer.html
├── fuentes_scrapeo/                     # Espejo archivístico canónico del scrapeo institucional
├── archivo_maestro/                     # Espejo raíz de preservación archivística
├── fuentes_pdf/                         # PDFs originales de la Vicerrectoría
├── Legalidad/                           # PDFs originales de Acuerdos Superiores y Resoluciones
├── scripts/                             # Scripts de automatización y validación en Python
├── mkdocs.yml                           # Configuración MkDocs Material (5 pestañas superiores)
└── README.md                            # Portada del repositorio en GitHub
```

---

## 3. Navegación Superior (`navigation.tabs` — 5 Pestañas)

1. **Inicio:** Portada, Inicio rápido (5 min), FAQ y Mapas de contenido (`MOC_*`).
2. **Guía SIIU:** Roles y gobernanza, Procesos clave, Guías rápidas, Glosario y catálogo.
3. **Normativa:** `MOC_Marco_Normativo` + 21 fichas organizadas en *Estatutos y organización*, *Finanzas y contratación*, y *Propiedad intelectual, ética y SIIU*.
4. **Ecosistema UdeA:** *Investigación central (VRI/CODI)* y *Ciencias Económicas (CIC)* (incluyendo `grupos/` individuales, `semilleros/`, `publicaciones/` y `comites/`).
5. **Archivo Fuente:** Transcripciones fieles `VI-GU`/`VI-IN` + `TR-CODI-833`, normativa fiel `LEG-*`, enlaces a PDFs en GitHub e Información legal del sitio.

---

## 4. Reglas Técnicas para Agentes

- **Sintaxis de Callouts:** Usar admonitions nativos de MkDocs Material (`!!! note`, `!!! info`, `!!! tip`, `!!! warning`, `!!! danger`) con sangría de 4 espacios.
- **Diagramas Mermaid:** NO agregar `classDef` ni `style` con colores fijos en los bloques Mermaid. `docs/javascripts/mermaid-init.js` aplica automáticamente la paleta dual claro/oscuro y carga `vendor/mermaid.min.js` (3.5 MB) bajo demanda solo en páginas con diagramas.
- **CSS (`docs/stylesheets/extra.css`):** Usar exclusivamente `rem`/`em`/`clamp()` para `font-size`, tokens `--wiki-*` definidos por esquema (`default`/`slate`) y evitar `!important`.
- **Logos:** `docs/javascripts/site-logo.js` sincroniza automáticamente `.md-logo img` y `img.wiki-logo-adaptive` (header y footer) entre `logo-udea.svg` (claro) y `logo-udea-blanco.svg` (oscuro).
- **Navegación e Integridad:** Todo archivo nuevo en `docs/` debe agregarse en `nav:` de `mkdocs.yml`. Verificar siempre con build estricto.
- **Comandos de Verificación y Despliegue:**
  - Build estricto: `uv run --python 3.12 --with mkdocs-material mkdocs build --strict`
  - Validación de diagramas: `python3 scripts/validate_diagrams.py` (requiere Playwright y `site/`)
  - Revisión de encoding: `python3 scripts/check_encoding.py`
  - Deploy a GitHub Pages: `uv run --python 3.12 --with mkdocs-material mkdocs gh-deploy --force`
