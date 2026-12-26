import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://colors-svg.github.io',
  base: '/Wiki',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'Wiki SIIU',
      description: 'Base de conocimiento y guía operativa para aprender y gestionar proyectos en la Universidad de Antioquia.',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'Español',
          lang: 'es',
        },
      },
      logo: {
        light: './src/assets/logo-light.svg',
        dark: './src/assets/logo-dark.svg',
        replacesTitle: false,
      },
      favicon: '/favicon.svg',
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/Colors-svg/Wiki',
        },
      ],
      editLink: {
        baseUrl: 'https://github.com/Colors-svg/Wiki/edit/main/src/content/docs/',
      },
      head: [
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        },
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap',
          },
        },
        {
          tag: 'script',
          attrs: { src: '/Wiki/scripts/diagram-lightbox.js', defer: true },
        },
      ],
      customCss: ['./src/styles/custom.css'],
      components: {
        Header: './src/components/Header.astro',
        PageFrame: './src/components/PageFrame.astro',
        Footer: './src/components/Footer.astro',
        MarkdownContent: './src/components/MarkdownContent.astro',
      },
      pagefind: {
        ranking: {
          pageLength: 0.35,
          termFrequency: 0.7,
        },
      },
      sidebar: [
        { label: 'Búsqueda con filtros', link: '/buscar/' },
        {
          label: 'Conoce la UdeA',
          items: [
            { label: 'Inicio', link: '/' },
            { label: 'Cómo funciona la UdeA', link: '/conoce-udea/' },
            { label: 'Inicio rápido (5 min)', link: '/inicio-rapido/' },
            { label: 'Preguntas frecuentes (FAQ)', link: '/faq/' },
            { label: 'Glosario de conceptos', link: '/04_glosario_y_conceptos/glosario_terminos_siiu/' },
            {
              label: 'Mapas de aprendizaje (MOC)',
              collapsed: true,
              items: [
                { label: 'Ciclo de vida de proyectos', link: '/00_inicio_y_mocs/moc_ciclo_de_vida_proyectos/' },
                { label: 'Mapa por roles', link: '/00_inicio_y_mocs/moc_por_roles/' },
                { label: 'Trámites y solicitudes', link: '/00_inicio_y_mocs/moc_tramites_y_solicitudes/' },
                { label: 'Reportes y constancias', link: '/00_inicio_y_mocs/moc_reportes_y_constancias/' },
              ],
            },
            {
              label: 'Facultad de Ciencias Económicas',
              collapsed: true,
              autogenerate: { directory: 'facultad-fce' },
            },
          ],
        },
        {
          label: 'Operación SIIU',
          collapsed: true,
          items: [
            {
              label: 'Roles y gobernanza',
              collapsed: true,
              items: [
                { label: 'Investigador principal y tutor', link: '/01_roles/rol_investigador/' },
                { label: 'Centro de investigación', link: '/01_roles/rol_centro_investigacion/' },
                { label: 'Vicerrectoría de Investigación', link: '/01_roles/rol_vicerrectoria/' },
                { label: 'Comités y gobernanza', link: '/01_roles/ecosistema_comites_gobernanza/' },
                { label: 'Caso aplicado (CIC)', link: '/01_roles/caso_aplicado_centro_facultad/' },
              ],
            },
            {
              label: 'Procesos clave',
              collapsed: true,
              items: [
                { label: 'Matrícula de proyectos', link: '/02_procesos_clave/matricula_proyectos/' },
                { label: 'Evaluación y aval', link: '/02_procesos_clave/evaluacion_y_aval/' },
                { label: 'Convocatorias y fondos CODI', link: '/02_procesos_clave/convocatorias_y_fondos_codi/' },
                { label: 'Inicio formal', link: '/02_procesos_clave/inicio_formal/' },
                { label: 'Modificaciones y trámites', link: '/02_procesos_clave/modificaciones_y_tramites/' },
                { label: 'Gestión de compromisos', link: '/02_procesos_clave/gestion_compromisos/' },
                { label: 'Programa Joven Investigador', link: '/02_procesos_clave/programa_joven_investigador/' },
                { label: 'Cierre y liquidación', link: '/02_procesos_clave/cierre_y_liquidacion/' },
                { label: 'Reportes y certificaciones', link: '/02_procesos_clave/reportes_y_certificaciones/' },
              ],
            },
            {
              label: 'Guías rápidas y formatos',
              collapsed: true,
              items: [
                { label: 'Ficha rápida investigador', link: '/03_guias_rapidas_cheat_sheets/cheatsheet_investigador/' },
                { label: 'Ficha rápida centro', link: '/03_guias_rapidas_cheat_sheets/cheatsheet_centro/' },
                { label: 'Reglas de oro SIIU', link: '/03_guias_rapidas_cheat_sheets/reglas_oro_siiu/' },
                { label: 'Catálogo de formatos', link: '/03_guias_rapidas_cheat_sheets/catalogo_formatos_oficiales/' },
                { label: 'Catálogo oficial (31 docs)', link: '/04_glosario_y_conceptos/catalogo_normativo_31_docs/' },
              ],
            },
          ],
        },
        {
          label: 'Normativa',
          collapsed: true,
          items: [
            { label: 'Índice general normativo', link: '/00_inicio_y_mocs/moc_marco_normativo/' },
            {
              label: 'Estatutos y organización',
              collapsed: true,
              items: [
                { label: 'AS 01/1994 · Estatuto General', link: '/05_marco_normativo/as_01_1994_estatuto_general/' },
                { label: 'AS 083/1996 · Estatuto Profesoral', link: '/05_marco_normativo/as_083_1996_estatuto_profesoral/' },
                { label: 'AS 086/1996 · Cátedra en Proyectos', link: '/05_marco_normativo/as_086_1996_profesores_catedra_proyectos/' },
                { label: 'AS 124/1997 · Extensión', link: '/05_marco_normativo/as_124_1997_estatuto_extension/' },
                { label: 'AS 204/2001 · SUI', link: '/05_marco_normativo/as_204_2001_sistema_universitario_investigacion/' },
                { label: 'AS 253/2003 · Cátedra y Ocasionales', link: '/05_marco_normativo/as_253_2003_docentes_catedra_ocasionales/' },
                { label: 'AS 418/2014 · Prácticas Académicas', link: '/05_marco_normativo/as_418_2014_politica_practicas/' },
              ],
            },
            {
              label: 'Finanzas y contratación',
              collapsed: true,
              items: [
                { label: 'AS 466/2020 · Estatuto Financiero', link: '/05_marco_normativo/as_466_2020_estatuto_financiero_vigente/' },
                { label: 'AS 419/2014 · Contratación', link: '/05_marco_normativo/as_419_2014_estatuto_contratacion/' },
                { label: 'RR 39475/2014 · Regl. Contratación', link: '/05_marco_normativo/rr_39475_2014_reglamento_contratacion/' },
                { label: 'Manual DJ-MA-02 · Interventoría', link: '/05_marco_normativo/dj_ma_02_manual_interventoria/' },
                { label: 'AS 121/1997 · Presupuestal (hist.)', link: '/05_marco_normativo/as_121_1997_estatuto_presupuestal/' },
                { label: 'AS 350/2007 · Financiero (hist.)', link: '/05_marco_normativo/as_350_2007_estatuto_financiero/' },
              ],
            },
            {
              label: 'PI, ética y SIIU',
              collapsed: true,
              items: [
                { label: 'RR 49544/2022 · Nuevo Estatuto PI', link: '/05_marco_normativo/rr_49544_2022_nuevo_estatuto_pi/' },
                { label: 'RR 21231/2005 · PI (hist.)', link: '/05_marco_normativo/rr_21231_2005_estatuto_propiedad_intelectual/' },
                { label: 'AS 284/2004 · Gestión Tecnológica', link: '/05_marco_normativo/as_284_2004_gestion_tecnologica/' },
                { label: 'Ley 1838/2017 · Spin-offs', link: '/05_marco_normativo/ley_1838_2017_spinoffs/' },
                { label: 'AS 451/2018 · Acceso Abierto', link: '/05_marco_normativo/as_451_2018_politica_acceso_abierto/' },
                { label: 'RR 39477/2014 · Referente Ético', link: '/05_marco_normativo/rr_39477_2014_referente_etico/' },
                { label: 'RR 51525/2024 · Ajustes SIIU', link: '/05_marco_normativo/rr_51525_2024_ajustes_siiu/' },
                { label: 'RR 00968/2026 · Modernización', link: '/05_marco_normativo/rr_00968_2026_modernizacion/' },
              ],
            },
          ],
        },
        {
          label: 'Ecosistema UdeA',
          collapsed: true,
          items: [
            {
              label: 'Investigación central (VRI/CODI)',
              collapsed: true,
              autogenerate: { directory: '07_investigacion_central_udea' },
            },
            {
              label: 'Ciencias Económicas (CIC)',
              collapsed: true,
              items: [
                { label: 'Panorama CIC', link: '/06_ciencias_economicas_cic/' },
                { label: 'Centro de Investigaciones', link: '/06_ciencias_economicas_cic/centro_investigacion/' },
                { label: 'Arquitectura funcional', link: '/06_ciencias_economicas_cic/arquitectura_funcional/' },
                { label: 'Grupos de investigación (9)', link: '/06_ciencias_economicas_cic/grupos_investigacion_activos/' },
                {
                  label: 'Fichas de grupos',
                  collapsed: true,
                  autogenerate: { directory: '06_ciencias_economicas_cic/grupos' },
                },
                { label: 'Matriz de comités', link: '/06_ciencias_economicas_cic/matriz_conformacion_comites/' },
                {
                  label: 'Comités de gobierno (20)',
                  collapsed: true,
                  autogenerate: { directory: '06_ciencias_economicas_cic/comites' },
                },
                {
                  label: 'Semilleros (9)',
                  collapsed: true,
                  autogenerate: { directory: '06_ciencias_economicas_cic/semilleros' },
                },
                {
                  label: 'Publicaciones y revistas',
                  collapsed: true,
                  autogenerate: { directory: '06_ciencias_economicas_cic/publicaciones' },
                },
                { label: 'Asesorías y consultorías', link: '/06_ciencias_economicas_cic/asesorias_consultorias/' },
                { label: 'Centro de documentación', link: '/06_ciencias_economicas_cic/centro_documentacion/' },
                { label: 'Departamentos académicos', link: '/06_ciencias_economicas_cic/departamentos/' },
                { label: 'Directorio administrativo', link: '/06_ciencias_economicas_cic/directorio_administrativo/' },
              ],
            },
          ],
        },
        {
          label: 'Archivo Fuente',
          collapsed: true,
          items: [
            { label: 'Índice Guías e Instructivos (VI)', link: '/archivo_maestro/' },
            { label: 'Índice Normativa Fiel (LEG)', link: '/archivo_maestro/legalidad/' },
            {
              label: 'Información legal del sitio',
              collapsed: true,
              autogenerate: { directory: 'legal' },
            },
          ],
        },
      ],
    }),
  ],
});
