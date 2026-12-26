/* Wiki SIIU — Motor Mermaid con carga bajo demanda (lazy-load),
 * precarga de fuentes y paleta institucional UdeA adaptable claro/oscuro.
 */
(function () {
  'use strict';

  var FONT_FAMILY = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  var renderSeq = 0;
  var lastScheme = null;
  var renderChain = Promise.resolve();
  var mermaidLoadPromise = null;

  var scriptSrc = (document.currentScript && document.currentScript.src) || '';
  var MERMAID_URL = scriptSrc
    ? scriptSrc.replace(/mermaid-init\.js(?:\?.*)?$/, 'vendor/mermaid.min.js')
    : 'javascripts/vendor/mermaid.min.js';

  function loadMermaid() {
    if (typeof window.mermaid !== 'undefined') {
      return Promise.resolve(window.mermaid);
    }
    if (mermaidLoadPromise) {
      return mermaidLoadPromise;
    }
    mermaidLoadPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = MERMAID_URL;
      s.async = true;
      s.onload = function () {
        if (typeof window.mermaid !== 'undefined') {
          resolve(window.mermaid);
        } else {
          reject(new Error('mermaid.min.js cargó sin exponer window.mermaid'));
        }
      };
      s.onerror = function (err) {
        mermaidLoadPromise = null;
        reject(err);
      };
      document.head.appendChild(s);
    });
    return mermaidLoadPromise;
  }

  function currentScheme() {
    var body = document.body;
    return (body && body.getAttribute('data-md-color-scheme')) || 'default';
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
            primaryColor: '#141c23',
            primaryTextColor: '#e6ede9',
            primaryBorderColor: '#4ebf6d',
            secondaryColor: '#1b252e',
            secondaryTextColor: '#e6ede9',
            secondaryBorderColor: '#3ebdac',
            tertiaryColor: '#10171d',
            tertiaryTextColor: '#e6ede9',
            tertiaryBorderColor: '#8dc63f',
            lineColor: '#7a8d82',
            textColor: '#e6ede9',
            mainBkg: '#141c23',
            nodeBorder: '#4ebf6d',
            clusterBkg: '#10171d',
            clusterBorder: '#2a3742',
            edgeLabelBackground: '#0c1116',
            actorBkg: '#141c23',
            actorBorder: '#4ebf6d',
            actorTextColor: '#e6ede9',
            actorLineColor: '#66776d',
            signalColor: '#e6ede9',
            signalTextColor: '#e6ede9',
            labelBoxBkgColor: '#141c23',
            labelBoxBorderColor: '#2a3742',
            labelTextColor: '#e6ede9',
            noteBkgColor: '#1b252e',
            noteTextColor: '#e6ede9',
            noteBorderColor: '#3ebdac',
            pie1: '#026937',
            pie2: '#35944b',
            pie3: '#8dc63f',
            pie4: '#3ebdac',
            pie5: '#4ebf6d',
            pieTitleTextColor: '#e6ede9',
            pieSectionTextColor: '#ffffff',
            pieLegendTextColor: '#e6ede9'
          }
        : {
            darkMode: false,
            background: 'transparent',
            fontFamily: FONT_FAMILY,
            fontSize: '14px',
            primaryColor: '#f4f7f5',
            primaryTextColor: '#17211c',
            primaryBorderColor: '#026937',
            secondaryColor: '#e8f3ec',
            secondaryTextColor: '#17211c',
            secondaryBorderColor: '#35944b',
            tertiaryColor: '#ffffff',
            tertiaryTextColor: '#17211c',
            tertiaryBorderColor: '#3ebdac',
            lineColor: '#4f5f56',
            textColor: '#17211c',
            mainBkg: '#f4f7f5',
            nodeBorder: '#026937',
            clusterBkg: '#ffffff',
            clusterBorder: '#d4ddd7',
            edgeLabelBackground: '#ffffff',
            actorBkg: '#f4f7f5',
            actorBorder: '#026937',
            actorTextColor: '#17211c',
            actorLineColor: '#819087',
            signalColor: '#17211c',
            signalTextColor: '#17211c',
            labelBoxBkgColor: '#f4f7f5',
            labelBoxBorderColor: '#d4ddd7',
            labelTextColor: '#17211c',
            noteBkgColor: '#e8f3ec',
            noteTextColor: '#17211c',
            noteBorderColor: '#026937',
            pie1: '#026937',
            pie2: '#35944b',
            pie3: '#8dc63f',
            pie4: '#3ebdac',
            pie5: '#1b5e3d',
            pieTitleTextColor: '#17211c',
            pieSectionTextColor: '#ffffff',
            pieLegendTextColor: '#17211c'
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
      loads.push(document.fonts.load('400 14px Inter').catch(function () {}));
      loads.push(document.fonts.load('600 14px Inter').catch(function () {}));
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
    var scheme = currentScheme();
    var schemeChanged = lastScheme !== null && lastScheme !== scheme;
    var shouldRerender = Boolean(forceRerender || schemeChanged);
    var targets = collectTargets(shouldRerender);

    if (!targets.length) {
      lastScheme = scheme;
      return Promise.resolve();
    }

    lastScheme = scheme;

    return Promise.all([loadMermaid(), waitForFonts()])
      .then(function () {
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
      })
      .catch(function (err) {
        if (window.console && console.error) {
          console.error('[Wiki Mermaid] No se pudo cargar Mermaid:', err);
        }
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
