# Wiki SIIU — Universidad de Antioquia

Base de conocimiento y guía operativa para **aprender cómo funciona la Universidad de Antioquia** y gestionar proyectos en el **Sistema de Información para la Investigación Universitaria (SIIU)**.

> **Sitio en vivo:** [https://colors-svg.github.io/Wiki/](https://colors-svg.github.io/Wiki/)

---

## Arquitectura v3 (Astro Starlight + Pagefind)

- **3 capas de conocimiento:** *Conoce la UdeA* (Aprender) → *Operación SIIU* (Hacer) → *Normativa, Ecosistema y Archivo Fuente* (Consultar).
- **Búsqueda con filtros reales:** [Pagefind](https://pagefind.app/) en WebAssembly (`/buscar/`) con filtros por **Capa**, **Tipo**, **Unidad** y **Audiencia**.
- **Cero Mermaid en navegador:** los procesos lineales usan steppers HTML/CSS nativos y los 50 diagramas complejos se pre-renderizan en SVGs estáticos duales (claro/oscuro).
- **197 páginas documentadas**, incluyendo las 11 páginas de identidad y oferta académica de la Facultad de Ciencias Económicas (pregrados, posgrados, educación permanente, laboratorios, quiénes somos y direccionamiento estratégico).

---

## Desarrollo local

```bash
npm install          # Instalar dependencias
npm run dev          # Servidor local con recarga en vivo
npm run build        # Compilar sitio + índice Pagefind en dist/
npm run diagrams     # Pre-renderizar diagramas Mermaid a SVGs estáticos
```

## Personalizar logo y arte del footer

- **Logo de cabecera:** reemplazar `src/assets/logo-light.svg`, `src/assets/logo-dark.svg` y `public/favicon.svg`.
- **Arte de horizonte (montañas, aves y red):** reemplazar `public/art/udea-horizonte-light.svg` y `public/art/udea-horizonte-dark.svg`.
