/* Wiki SIIU — Lightbox ultraligero (< 2 KB) para ampliar SVGs estáticos pre-renderizados.
 * Cero dependencias, cero Mermaid en cliente.
 */
(function () {
  'use strict';

  function openLightbox(figure) {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var img = figure.querySelector(dark ? 'img.wiki-diag-dark' : 'img.wiki-diag-light') || figure.querySelector('img');
    if (!img) return;

    var dlg = document.createElement('dialog');
    dlg.className = 'wiki-lightbox';
    dlg.setAttribute('aria-label', 'Vista ampliada del diagrama');

    var bar = document.createElement('div');
    bar.className = 'wiki-lightbox__bar';

    var title = document.createElement('span');
    title.textContent = figure.getAttribute('data-caption') || 'Diagrama';

    var actions = document.createElement('div');
    actions.className = 'wiki-lightbox__actions';

    var zoom = 1;
    var stage = document.createElement('div');
    stage.className = 'wiki-lightbox__stage';
    var clone = document.createElement('img');
    clone.src = img.src;
    clone.alt = img.alt || 'Diagrama ampliado';
    stage.appendChild(clone);

    function applyZoom(next) {
      zoom = Math.min(3, Math.max(0.5, +next.toFixed(2)));
      clone.style.transform = 'scale(' + zoom + ')';
      badge.textContent = Math.round(zoom * 100) + '%';
    }

    var btnOut = document.createElement('button');
    btnOut.type = 'button';
    btnOut.textContent = '−';
    btnOut.setAttribute('aria-label', 'Alejar');
    btnOut.onclick = function () { applyZoom(zoom - 0.25); };

    var badge = document.createElement('span');
    badge.className = 'wiki-lightbox__zoom';
    badge.textContent = '100%';

    var btnIn = document.createElement('button');
    btnIn.type = 'button';
    btnIn.textContent = '+';
    btnIn.setAttribute('aria-label', 'Acercar');
    btnIn.onclick = function () { applyZoom(zoom + 0.25); };

    var btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.textContent = '1:1';
    btnReset.onclick = function () { applyZoom(1); };

    var btnClose = document.createElement('button');
    btnClose.type = 'button';
    btnClose.textContent = 'Cerrar';
    btnClose.onclick = function () { dlg.close(); };

    actions.append(btnOut, badge, btnIn, btnReset, btnClose);
    bar.append(title, actions);
    dlg.append(bar, stage);

    dlg.addEventListener('click', function (ev) {
      if (ev.target === dlg) dlg.close();
    });
    dlg.addEventListener('close', function () { dlg.remove(); });
    document.body.appendChild(dlg);
    dlg.showModal();
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target && ev.target.closest ? ev.target.closest('.wiki-diagram-zoom') : null;
    if (!btn) return;
    var fig = btn.closest('.wiki-diagram-static');
    if (fig) openLightbox(fig);
  });
})();
