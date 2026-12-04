/* Wiki SIIU — Panel de ampliado profesional para diagramas Mermaid.
 * Iconos SVG estilo Lucide, zoom con rueda/atajos, arrastre (pan),
 * ajuste al ancho y exportación a SVG / PNG.
 */
(function () {
  'use strict';

  var MIN_ZOOM = 0.4;
  var MAX_ZOOM = 3.5;
  var STEP = 0.25;

  var ICONS = {
    expand:
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    zoomOut:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>',
    zoomIn:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>',
    reset:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
    fit:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><rect x="7" y="7" width="10" height="10" rx="1"/></svg>',
    downloadSvg:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    downloadPng:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    close:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
  };

  function wrapOf(box) {
    var p = box.parentNode;
    return p && p.classList && p.classList.contains('diagram-zoom-wrap') ? p : null;
  }

  function hasZoomButton(box) {
    var wrap = wrapOf(box);
    return !!(wrap && wrap.querySelector(':scope > .diagram-zoom-btn'));
  }

  function initOne(box) {
    if (box.closest && box.closest('dialog.diagram-lightbox')) return;
    if (!box.querySelector('svg')) return;
    if (hasZoomButton(box)) return;

    var wrap = wrapOf(box);
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'diagram-zoom-wrap';
      box.parentNode.insertBefore(wrap, box);
      wrap.appendChild(box);
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diagram-zoom-btn';
    btn.innerHTML = ICONS.expand + '<span>Ampliar</span>';
    btn.setAttribute('aria-label', 'Ampliar diagrama en ventana grande');
    btn.setAttribute('title', 'Ampliar diagrama');
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      openLightbox(box);
    });
    wrap.appendChild(btn);
  }

  function initDiagramZoom(scope) {
    var root = scope || document;
    if (!root.querySelectorAll) return;
    var boxes = root.querySelectorAll('.wiki-diagram, .mermaid');
    for (var i = 0; i < boxes.length; i++) {
      initOne(boxes[i]);
    }
  }

  function makeToolBtn(iconSvg, label, titleText, extraClass) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'diagram-lightbox-btn' + (extraClass ? ' ' + extraClass : '');
    btn.innerHTML = iconSvg + (label ? '<span>' + label + '</span>' : '');
    btn.setAttribute('aria-label', titleText);
    btn.setAttribute('title', titleText);
    return btn;
  }

  function slugify(text) {
    return (text || 'diagrama')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'diagrama';
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function exportSvg(svgEl, filename) {
    var clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
    var xml = new XMLSerializer().serializeToString(clone);
    downloadBlob(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }), filename + '.svg');
  }

  function exportPng(svgEl, filename) {
    var rect = svgEl.getBoundingClientRect();
    var vb = svgEl.viewBox && svgEl.viewBox.baseVal;
    var width = (vb && vb.width) || rect.width || 800;
    var height = (vb && vb.height) || rect.height || 600;
    var scale = 2;

    var clone = svgEl.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', String(width));
    clone.setAttribute('height', String(height));
    var xml = new XMLSerializer().serializeToString(clone);
    var svg64 = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);

    var img = new Image();
    img.onload = function () {
      var canvas = document.createElement('canvas');
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      var ctx = canvas.getContext('2d');
      var bg = getComputedStyle(document.body).getPropertyValue('--wiki-bg').trim() || '#0d1117';
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(function (blob) {
        if (blob) downloadBlob(blob, filename + '.png');
      }, 'image/png');
    };
    img.src = svg64;
  }

  function openLightbox(box) {
    var pageTitle = document.querySelector('.md-content h1');
    var title = pageTitle ? pageTitle.textContent.trim() : 'Diagrama';
    var fileBase = slugify(title);

    var dlg = document.createElement('dialog');
    dlg.className = 'diagram-lightbox';
    dlg.setAttribute('aria-label', 'Diagrama ampliado: ' + title);

    var head = document.createElement('div');
    head.className = 'diagram-lightbox-head';

    var titleWrap = document.createElement('div');
    titleWrap.className = 'diagram-lightbox-title';
    titleWrap.innerHTML = ICONS.expand;
    var name = document.createElement('strong');
    name.textContent = title;
    titleWrap.appendChild(name);

    var actions = document.createElement('div');
    actions.className = 'diagram-lightbox-actions';

    var zoom = 1;
    var scaler = document.createElement('div');
    scaler.className = 'diagram-lightbox-scaler';

    var levelBadge = document.createElement('span');
    levelBadge.className = 'diagram-zoom-level';
    levelBadge.textContent = '100%';

    function setZoom(next) {
      zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +next.toFixed(2)));
      scaler.style.transform = 'scale(' + zoom + ')';
      levelBadge.textContent = Math.round(zoom * 100) + '%';
    }

    var btnOut = makeToolBtn(ICONS.zoomOut, '', 'Alejar (−)');
    btnOut.addEventListener('click', function () {
      setZoom(zoom - STEP);
    });

    var btnIn = makeToolBtn(ICONS.zoomIn, '', 'Acercar (+)');
    btnIn.addEventListener('click', function () {
      setZoom(zoom + STEP);
    });

    var btnReset = makeToolBtn(ICONS.reset, '1:1', 'Restablecer zoom al 100% (0)');
    btnReset.addEventListener('click', function () {
      setZoom(1);
    });

    var btnFit = makeToolBtn(ICONS.fit, 'Ajustar', 'Ajustar diagrama al ancho disponible');
    btnFit.addEventListener('click', function () {
      var svgEl = scaler.querySelector('svg');
      if (!svgEl) return;
      var bodyRect = body.getBoundingClientRect();
      var naturalW = svgEl.getBoundingClientRect().width / zoom;
      if (naturalW > 0 && bodyRect.width > 80) {
        setZoom((bodyRect.width - 48) / naturalW);
      }
    });

    var sep = document.createElement('span');
    sep.className = 'diagram-lightbox-sep';
    sep.setAttribute('aria-hidden', 'true');

    var btnSvg = makeToolBtn(ICONS.downloadSvg, 'SVG', 'Descargar diagrama en formato SVG');
    btnSvg.addEventListener('click', function () {
      var svgEl = scaler.querySelector('svg');
      if (svgEl) exportSvg(svgEl, fileBase);
    });

    var btnPng = makeToolBtn(ICONS.downloadPng, 'PNG', 'Descargar diagrama en formato PNG');
    btnPng.addEventListener('click', function () {
      var svgEl = scaler.querySelector('svg');
      if (svgEl) exportPng(svgEl, fileBase);
    });

    var btnClose = makeToolBtn(ICONS.close, '', 'Cerrar (Esc)', 'diagram-lightbox-close');
    btnClose.addEventListener('click', function () {
      dlg.close();
    });

    actions.appendChild(btnOut);
    actions.appendChild(levelBadge);
    actions.appendChild(btnIn);
    actions.appendChild(btnReset);
    actions.appendChild(btnFit);
    actions.appendChild(sep);
    actions.appendChild(btnSvg);
    actions.appendChild(btnPng);
    actions.appendChild(btnClose);

    head.appendChild(titleWrap);
    head.appendChild(actions);

    var placeholder = document.createComment('diagrama-ampliado');
    box.parentNode.insertBefore(placeholder, box);
    scaler.appendChild(box);

    var body = document.createElement('div');
    body.className = 'diagram-lightbox-body';
    body.appendChild(scaler);

    // Arrastre (pan) con el ratón
    var dragging = false;
    var startX = 0;
    var startY = 0;
    var scrollL = 0;
    var scrollT = 0;

    body.addEventListener('mousedown', function (ev) {
      if (ev.button !== 0) return;
      dragging = true;
      startX = ev.clientX;
      startY = ev.clientY;
      scrollL = body.scrollLeft;
      scrollT = body.scrollTop;
      body.classList.add('is-dragging');
    });
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    function onMouseMove(ev) {
      if (!dragging) return;
      body.scrollLeft = scrollL - (ev.clientX - startX);
      body.scrollTop = scrollT - (ev.clientY - startY);
    }
    function onMouseUp() {
      if (!dragging) return;
      dragging = false;
      body.classList.remove('is-dragging');
    }

    // Zoom con rueda del ratón
    body.addEventListener(
      'wheel',
      function (ev) {
        if (ev.ctrlKey || ev.metaKey || ev.altKey) {
          ev.preventDefault();
          setZoom(zoom + (ev.deltaY < 0 ? 0.15 : -0.15));
        }
      },
      { passive: false }
    );

    // Atajos de teclado
    function onKeyDown(ev) {
      if (ev.key === '+' || ev.key === '=') {
        ev.preventDefault();
        setZoom(zoom + STEP);
      } else if (ev.key === '-') {
        ev.preventDefault();
        setZoom(zoom - STEP);
      } else if (ev.key === '0') {
        ev.preventDefault();
        setZoom(1);
      }
    }
    dlg.addEventListener('keydown', onKeyDown);

    dlg.appendChild(head);
    dlg.appendChild(body);
    document.body.appendChild(dlg);

    function restore() {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      if (placeholder.parentNode) {
        placeholder.parentNode.insertBefore(box, placeholder);
        placeholder.remove();
      }
    }

    dlg.addEventListener('click', function (ev) {
      if (ev.target === dlg) dlg.close();
    });
    dlg.addEventListener('close', function () {
      restore();
      dlg.remove();
      initDiagramZoom(document);
    });

    if (typeof dlg.showModal === 'function') {
      dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
  }

  window.WikiDiagramZoom = { init: initDiagramZoom };

  function boot() {
    initDiagramZoom(document);
    document.addEventListener('wiki:diagrams-rendered', function () {
      initDiagramZoom(document);
    });
  }

  if (
    typeof window.document$ !== 'undefined' &&
    window.document$ &&
    typeof window.document$.subscribe === 'function'
  ) {
    window.document$.subscribe(function () {
      initDiagramZoom(document);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
