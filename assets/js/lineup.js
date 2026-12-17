/* SADA — lineup filters */
(function () {
  'use strict';
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    var S = window.SADA;
    if (!S) return;
    var grid = document.getElementById('acts-grid');
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.act-card'));
    var day = 'all';
    var stage = 'all';
    var countEl = document.querySelector('[data-filter-count]');
    var emptyEl = document.querySelector('[data-empty]');

    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var okDay = day === 'all' || card.getAttribute('data-day') === String(day);
        var okStage = stage === 'all' || card.getAttribute('data-stage') === stage;
        var show = okDay && okStage;
        card.hidden = !show;
        if (show) shown++;
      });
      if (countEl) {
        countEl.textContent = S.lang() === 'en'
          ? shown + (shown === 1 ? ' act' : ' acts')
          : S.toArabicDigits(shown) + (shown === 1 ? ' فنان' : ' فنانًا');
      }
      if (emptyEl) emptyEl.style.display = shown ? 'none' : 'block';
    }

    document.querySelectorAll('[data-filter-day]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        day = btn.getAttribute('data-filter-day');
        document.querySelectorAll('[data-filter-day]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        apply();
      });
    });

    document.querySelectorAll('[data-filter-stage]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        stage = btn.getAttribute('data-filter-stage');
        document.querySelectorAll('[data-filter-stage]').forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        apply();
      });
    });

    S.onChange(apply);
    apply();
    document.addEventListener('sada:lang', apply);
  });
})();
