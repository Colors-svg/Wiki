/* Wiki SIIU — Motor Mermaid propio con precarga de fuentes, padding amplio
 * y paleta institucional UdeA adaptable a modo claro y oscuro.
 */
(function () {
  'use strict';

  var FONT_FAMILY = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  var renderSeq = 0;
  var lastScheme = null;
  var renderChain = Promise.resolve();

  function currentScheme() {
    var body = document.body;
    return (body && body.getAttribute('data-md-color-scheme')) || 'slate';
  }

  function buildConfig(scheme) {
    var isDark = scheme === 'slate';
    return {
      startOnLoad: false,
      securityLevel: 'loose',
      theme: 'base',
      fontFamily: FONT_FAMILY,
      themeVariables: isDark
        ? {
            darkMode: true,
            background: 'transparent',
            fontFamily: FONT_FAMILY,
            fontSize: '14px',
            primaryColor: '#161b22',
            primaryTextColor: '#e6edf3',
            primaryBorderColor: '#35944B',
            secondaryColor: '#1c2128',
            secondaryTextColor: '#e6edf3',
            secondaryBorderColor: '#3EBDAC',
            tertiaryColor: '#111722',
            tertiaryTextColor: '#e6edf3',
            tertiaryBorderColor: '#8DC63F',
            lineColor: '#8b949e',
            textColor: '#e6edf3',
            mainBkg: '#161b22',
            nodeBorder: '#35944B',
            clusterBkg: '#0d1117',
            clusterBorder: '#30363d',
            edgeLabelBackground: '#0d1117',
            actorBkg: '#161b22',
            actorBorder: '#35944B',
            actorTextColor: '#e6edf3',
            actorLineColor: '#6e7681',
            signalColor: '#e6edf3',
            signalTextColor: '#e6edf3',
            labelBoxBkgColor: '#161b22',
            labelBoxBorderColor: '#30363d',
            labelTextColor: '#e6edf3',
            noteBkgColor: '#1c2128',
            noteTextColor: '#e6edf3',
            noteBorderColor: '#3EBDAC',
            pie1: '#026937',
            pie2: '#35944B',
            pie3: '#8DC63F',
            pie4: '#3EBDAC',
            pie5: '#58a6ff',
            pieTitleTextColor: '#e6edf3',
            pieSectionTextColor: '#ffffff',
            pieLegendTextColor: '#e6edf3'
          }
        : {
            darkMode: false,
            background: 'transparent',
            fontFamily: FONT_FAMILY,
            fontSize: '14px',
            primaryColor: '#f6f8fa',
            primaryTextColor: '#1f2328',
            primaryBorderColor: '#026937',
            secondaryColor: '#eef6f0',
            secondaryTextColor: '#1f2328',
            secondaryBorderColor: '#35944B',
            tertiaryColor: '#ffffff',
            tertiaryTextColor: '#1f2328',
            tertiaryBorderColor: '#3EBDAC',
            lineColor: '#59636e',
            textColor: '#1f2328',
            mainBkg: '#f6f8fa',
            nodeBorder: '#026937',
            clusterBkg: '#ffffff',
            clusterBorder: '#d1d9e0',
            edgeLabelBackground: '#ffffff',
            actorBkg: '#f6f8fa',
            actorBorder: '#026937',
            actorTextColor: '#1f2328',
            actorLineColor: '#818b98',
            signalColor: '#1f2328',
            signalTextColor: '#1f2328',
            labelBoxBkgColor: '#f6f8fa',
            labelBoxBorderColor: '#d1d9e0',
            labelTextColor: '#1f2328',
            noteBkgColor: '#eef6f0',
            noteTextColor: '#1f2328',
            noteBorderColor: '#026937',
            pie1: '#026937',
            pie2: '#35944B',
            pie3: '#8DC63F',
            pie4: '#3EBDAC',
            pie5: '#0969da',
            pieTitleTextColor: '#1f2328',
            pieSectionTextColor: '#ffffff',
            pieLegendTextColor: '#1f2328'
          },
      flowchart: {
        htmlLabels: true,
        padding: 14,
        nodeSpacing: 36,
        rankSpacing: 44,
        wrappingWidth: 240,
        curve: 'basis',
        useMaxWidth: true
      },
      sequence: {
        diagramMarginX: 20,
        diagramMarginY: 14,
        actorMargin: 44,
        boxMargin: 10,
        boxTextMargin: 6,
        noteMargin: 10,
        messageMargin: 32,
        useMaxWidth: true,
        wrap: true
      },
      pie: {
        useMaxWidth: true,
        textPosition: 0.7
      },
      mindmap: {
        padding: 14,
        maxNodeWidth: 200,
        useMaxWidth: true
      }
    };
  }

  function waitForFonts() {
    if (!document.fonts || !document.fonts.ready) {
      return Promise.resolve();
    }
    var loads = [document.fonts.ready];
    if (typeof document.fonts.load === 'function') {
      loads.push(document.fonts.load('400 15px Inter').catch(function () {}));
      loads.push(document.fonts.load('600 15px Inter').catch(function () {}));
    }
    var timeout = new Promise(function (resolve) {
      setTimeout(resolve, 1500);
    });
    return Promise.race([Promise.all(loads), timeout]);
  }

  function collectTargets(forceRerender) {
    var targets = [];
    var pres = document.querySelectorAll('pre.wiki-mermaid');
    for (var i = 0; i < pres.length; i++) {
      var pre = pres[i];
      var code = pre.querySelector('code');
      var source = (code ? code.textContent : pre.textContent) || '';
      var box = document.createElement('div');
      box.className = 'wiki-diagram';
      box.setAttribute('data-mermaid-source', source);
      pre.parentNode.replaceChild(box, pre);
      targets.push(box);
    }
    if (forceRerender) {
      var existing = document.querySelectorAll('.wiki-diagram[data-mermaid-source]');
      for (var j = 0; j < existing.length; j++) {
        if (targets.indexOf(existing[j]) === -1) {
          targets.push(existing[j]);
        }
      }
    }
    return targets;
  }

  function renderAll(forceRerender) {
    if (typeof window.mermaid === 'undefined') return Promise.resolve();

    var scheme = currentScheme();
    var schemeChanged = lastScheme !== null && lastScheme !== scheme;
    var shouldRerender = Boolean(forceRerender || schemeChanged);
    var targets = collectTargets(shouldRerender);

    if (!targets.length) {
      lastScheme = scheme;
      return Promise.resolve();
    }

    lastScheme = scheme;

    return waitForFonts().then(function () {
      window.mermaid.initialize(buildConfig(scheme));

      var tasks = targets.map(function (box) {
        var source = box.getAttribute('data-mermaid-source') || '';
        if (!source.trim()) return Promise.resolve();

        var id = 'wiki-mermaid-svg-' + (++renderSeq);
        return window.mermaid
          .render(id, source)
          .then(function (result) {
            box.innerHTML = result.svg;
            if (typeof result.bindFunctions === 'function') {
              result.bindFunctions(box);
            }
            var svg = box.querySelector('svg');
            if (svg) {
              if (!svg.style.maxWidth) {
                svg.style.maxWidth = '100%';
              }
              svg.style.height = 'auto';
            }
            box.setAttribute('data-mermaid-rendered', 'true');
          })
          .catch(function (err) {
            box.setAttribute('data-mermaid-error', String(err && err.message ? err.message : err));
            box.innerHTML =
              '<pre class="wiki-mermaid-error"><code>' +
              source.replace(/&/g, '&amp;').replace(/</g, '&lt;') +
              '</code></pre>';
          });
      });

      return Promise.all(tasks).then(function () {
        if (window.WikiDiagramZoom && typeof window.WikiDiagramZoom.init === 'function') {
          window.WikiDiagramZoom.init(document);
        }
        document.dispatchEvent(new CustomEvent('wiki:diagrams-rendered'));
      });
    });
  }

  function scheduleRender(forceRerender) {
    renderChain = renderChain.then(function () {
      return renderAll(forceRerender);
    });
    return renderChain;
  }

  function boot() {
    scheduleRender(false);

    if (typeof MutationObserver !== 'undefined' && document.body) {
      var obs = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          if (mutations[i].attributeName === 'data-md-color-scheme') {
            scheduleRender(true);
            break;
          }
        }
      });
      obs.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-md-color-scheme']
      });
    }
  }

  if (
    typeof window.document$ !== 'undefined' &&
    window.document$ &&
    typeof window.document$.subscribe === 'function'
  ) {
    window.document$.subscribe(function () {
      scheduleRender(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
