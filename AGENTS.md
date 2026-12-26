# CONTEXTO DEL PROYECTO PARA AGENTES IA — WIKI SIIU v3 (ASTRO STARLIGHT)

Este documento describe la arquitectura actual del repositorio **Wiki SIIU** tras la migración de MkDocs Material a **Astro Starlight + Pagefind**.

---

## 1. Identidad y Stack Actual

- **Entidad:** Universidad de Antioquia (UdeA) — iniciativa académica independiente basada en documentación pública de la Vicerrectoría de Investigación.
- **Repositorio:** `https://github.com/Colors-svg/Wiki`
- **Sitio en vivo (GitHub Pages):** `https://colors-svg.github.io/Wiki/`
- **Motor:** **Astro 5 + Starlight + Pagefind** (búsqueda local WASM con filtros por facetas).
- **Diseño:** Sistema editorial **Paleta-Udea** (`#026937` claro / `#4ebf6d` oscuro, `#8dc63f` lima, `#3ebdac` turquesa).
- **Diagramas:** **0 KB de Mermaid JS en el navegador.** Los flujos lineales usan steppers HTML/CSS nativos (`.wiki-stepper`) y los diagramas complejos están pre-renderizados en SVGs estáticos duales (`public/diagrams/*-{light,dark}.svg`).

---

## 2. Arquitectura de Carpetas

```text
├── astro.config.mjs                 # Configuración Starlight, sidebar 3 capas y Pagefind
├── package.json                     # Scripts: dev, build, preview, diagrams
├── tsconfig.json                    # TypeScript strict
├── src/
│   ├── content.config.ts            # Schema Zod (capa, tipo, unidad, audiencia, estado, fuente_url)
│   ├── content/docs/                # 197 páginas Markdown en 3 capas de conocimiento
│   │   ├── index.md                 # Portada (3 capas + acceso rápido a /buscar/)
│   │   ├── conoce-udea.md           # Mapa conceptual para aprender cómo funciona la UdeA
│   │   ├── inicio-rapido.md         # Onboarding 5 min con stepper nativo de 6 pasos
│   │   ├── facultad-fce/            # 11 páginas FCE integradas desde fuentes_scrapeo/
│   │   ├── 00_inicio_y_mocs/        # Mapas de contenido (MOC)
│   │   ├── 01_roles/                # Manuales operativos por perfil
│   │   ├── 02_procesos_clave/       # 9 procesos del ciclo de vida SIIU
│   │   ├── 03_guias_rapidas_cheat_sheets/
│   │   ├── 04_glosario_y_conceptos/
│   │   ├── 05_marco_normativo/      # 21 fichas didácticas
│   │   ├── 06_ciencias_economicas_cic/ # CIC, 9 grupos/, 20 comités/, semilleros/, publicaciones/
│   │   ├── 07_investigacion_central_udea/ # VRI/CODI, 66 circulares, formatos, ética, acceso abierto
│   │   ├── archivo_maestro/         # Transcripciones fieles VI-GU, VI-IN y legalidad/ (peso 0.25)
│   │   └── legal/                   # Páginas legales del sitio
│   ├── components/
│   │   ├── MarkdownContent.astro    # Inyecta data-pagefind-filter y barra de metadatos
│   │   └── Footer.astro             # Footer con arte único (montañas Valle de Aburrá, aves y red)
│   ├── pages/
│   │   └── buscar.astro             # Búsqueda avanzada Pagefind con filtros interactivos
│   ├── assets/                      # Logo placeholder moderno (logo-light.svg / logo-dark.svg)
│   └── styles/custom.css            # Tema editorial Paleta-Udea, steppers, callouts y lightbox
├── public/
│   ├── art/                         # udea-horizonte-{light,dark}.svg (arte reemplazable por Artcraft)
│   ├── diagrams/                    # 100 SVGs estáticos pre-renderizados (50 diagramas x 2 temas)
│   ├── figuras/                     # 863 capturas PNG extraídas de los PDFs oficiales
│   ├── scripts/diagram-lightbox.js  # Lightbox ultraligero (< 2 KB)
│   └── favicon.svg
├── scripts/
│   ├── migrate_to_starlight.py      # Migrador reproducible docs/ + fuentes_scrapeo/ -> src/content/docs/
│   └── prerender_diagrams.py        # Pre-renderizador Mermaid -> SVGs estáticos claro/oscuro
├── .github/workflows/pages.yml      # Build Astro + Pagefind y despliegue automático a GitHub Pages
└── fuentes_pdf/ · Legalidad/ · fuentes_scrapeo/  # Fuentes originales preservadas
```

---

## 3. Reglas para Agentes

- **Frontmatter obligatorio** en páginas nuevas de `src/content/docs/`: `title`, `capa` (`Aprender` | `Operar` | `Normativa` | `Ecosistema` | `Archivo Fuente` | `Legal`), `tipo`, `unidad`, `audiencia`, `estado`.
- **No agregar Mermaid en runtime.** Usar `.wiki-stepper` (HTML/CSS nativo) para procesos lineales o `scripts/prerender_diagrams.py` para diagramas complejos pre-renderizados.
- **Cómo reemplazar logo y arte:**
  - Logo: sustituir `src/assets/logo-light.svg`, `src/assets/logo-dark.svg` y `public/favicon.svg`.
  - Arte de horizonte: sustituir `public/art/udea-horizonte-light.svg` y `public/art/udea-horizonte-dark.svg`.
- **Comandos:**
  - Desarrollo: `npm run dev`
  - Build + Pagefind: `npm run build`
  - Pre-renderizar diagramas: `npm run diagrams`
