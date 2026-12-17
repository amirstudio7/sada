/* SADA — site map interactions */
(function () {
  'use strict';
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    var S = window.SADA;
    var detail = document.getElementById('map-detail');
    if (!detail) return;

    function show(n) {
      var btn = document.querySelector('[data-legend="' + n + '"]');
      if (!btn) return;
      var L = S ? S.lang() : 'ar';
      var nameEl = btn.querySelector('.' + L);
      var d = L === 'en' ? btn.getAttribute('data-d-en') : btn.getAttribute('data-d-ar');
      detail.innerHTML = '<h3>' + (nameEl ? nameEl.textContent : '') + '</h3><p>' + d + '</p>';
      document.querySelectorAll('.poi').forEach(function (g) {
        g.setAttribute('data-active', g.getAttribute('data-poi') === String(n) ? 'true' : 'false');
      });
      document.querySelectorAll('.legend-item').forEach(function (b) {
        b.setAttribute('data-active', b.getAttribute('data-legend') === String(n) ? 'true' : 'false');
      });
    }

    document.querySelectorAll('.poi').forEach(function (g) {
      var n = g.getAttribute('data-poi');
      g.addEventListener('click', function () { show(n); });
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(n); }
      });
    });

    document.querySelectorAll('.legend-item').forEach(function (b) {
      b.addEventListener('click', function () { show(b.getAttribute('data-legend')); });
    });

    show('1');
    document.addEventListener('sada:lang', function () {
      var active = document.querySelector('.poi[data-active="true"]');
      if (active) show(active.getAttribute('data-poi'));
    });
  });
})();
