/* SADA — demo ticket checkout (no payment, no network) */
(function () {
  'use strict';
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    var S = window.SADA;
    var dlg = document.getElementById('checkout');
    if (!dlg || !S) return;

    var state = { tierId: null, tierLabel: '', price: 0, qty: 1, name: '', email: '', day: '1' };

    var step1 = document.getElementById('co-step-1');
    var step2 = document.getElementById('co-step-2');
    var step3 = document.getElementById('co-step-3');
    var step4 = document.getElementById('co-step-4');
    var qtyOut = document.getElementById('co-qty');
    var tierLabel = document.getElementById('co-tier-label');

    function money(n) {
      return S.lang() === 'en' ? n + ' SAR' : S.toArabicDigits(n) + ' ريال';
    }

    function summaryHtml() {
      var total = state.price * state.qty;
      var L = S.lang();
      var rows = '';
      rows += '<div><span>' + (L === 'en' ? 'Tier' : 'الفئة') + '</span><span>' + state.tierLabel + '</span></div>';
      rows += '<div><span>' + (L === 'en' ? 'Tickets' : 'التذاكر') + '</span><span>' + (L === 'en' ? state.qty : S.toArabicDigits(state.qty)) + '</span></div>';
      rows += '<div><span>' + (L === 'en' ? 'Day' : 'اليوم') + '</span><span>' + dayLabel() + '</span></div>';
      if (state.name) rows += '<div><span>' + (L === 'en' ? 'Name' : 'الاسم') + '</span><span>' + state.name + '</span></div>';
      if (state.email) rows += '<div><span>' + (L === 'en' ? 'Email' : 'البريد') + '</span><span style="direction:ltr">' + state.email + '</span></div>';
      rows += '<div class="total"><span>' + (L === 'en' ? 'Total (VAT included)' : 'الإجمالي (شامل الضريبة)') + '</span><span>' + money(total) + '</span></div>';
      rows += '<div><span>' + (L === 'en' ? 'Charged today' : 'المخصوم اليوم') + '</span><span>' + (L === 'en' ? 'SAR 0 (demo)' : '٠ ريال (تجريبي)') + '</span></div>';
      return rows;
    }

    function dayLabel() {
      var sel = document.getElementById('co-day');
      if (!sel) return '';
      var opt = sel.options[sel.selectedIndex];
      return opt ? opt.textContent : '';
    }

    var DAY_LABELS = {
      '1': ['الخميس ١١ مارس', 'Thursday 11 March'],
      '2': ['الجمعة ١٢ مارس', 'Friday 12 March'],
      '3': ['السبت ١٣ مارس', 'Saturday 13 March'],
      'all': ['الأيام الثلاثة', 'All three days']
    };

    function localiseOptions() {
      var sel = document.getElementById('co-day');
      if (!sel) return;
      var i = S.lang() === 'en' ? 1 : 0;
      Array.prototype.forEach.call(sel.options, function (o) {
        var v = DAY_LABELS[o.value];
        if (v) o.textContent = v[i];
      });
    }

    function refresh() {
      localiseOptions();
      if (qtyOut) qtyOut.textContent = S.lang() === 'en' ? String(state.qty) : S.toArabicDigits(state.qty);
      if (tierLabel) tierLabel.textContent = state.tierLabel;
      var s1 = document.getElementById('co-summary-1');
      var s3 = document.getElementById('co-summary-3');
      var s4 = document.getElementById('co-summary-4');
      if (s1) s1.innerHTML = summaryHtml();
      if (s3) s3.innerHTML = summaryHtml();
      if (s4) s4.innerHTML = summaryHtml();
    }

    function go(n) {
      [step1, step2, step3, step4].forEach(function (el, i) {
        if (el) el.hidden = (i + 1) !== n;
      });
      refresh();
      var focusEl = dlg.querySelector('#co-step-' + n + ' input, #co-step-' + n + ' button');
      if (focusEl) focusEl.focus();
    }

    document.querySelectorAll('[data-buy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.tierId = btn.getAttribute('data-buy');
        state.price = parseInt(btn.getAttribute('data-price'), 10) || 0;
        var card = btn.closest('.tier');
        var nameEl = card ? card.querySelector('.tier__name .' + S.lang()) : null;
        state.tierLabel = nameEl ? nameEl.textContent : state.tierId;
        state.qty = 1;
        localiseOptions();
        var nameInput = document.getElementById('co-name');
        var emailInput = document.getElementById('co-email');
        if (nameInput) nameInput.value = '';
        if (emailInput) emailInput.value = '';
        state.name = '';
        state.email = '';
        dlg.showModal();
        go(1);
      });
    });

    var minus = document.getElementById('co-minus');
    var plus = document.getElementById('co-plus');
    if (minus) minus.addEventListener('click', function () { state.qty = Math.max(1, state.qty - 1); refresh(); });
    if (plus) plus.addEventListener('click', function () { state.qty = Math.min(6, state.qty + 1); refresh(); });

    var next1 = document.getElementById('co-next-1');
    if (next1) next1.addEventListener('click', function () { go(2); });

    var back2 = document.getElementById('co-back-2');
    if (back2) back2.addEventListener('click', function () { go(1); });

    var next2 = document.getElementById('co-next-2');
    if (next2) {
      next2.addEventListener('click', function () {
        var nameInput = document.getElementById('co-name');
        var emailInput = document.getElementById('co-email');
        var name = (nameInput.value || '').trim();
        var email = (emailInput.value || '').trim();
        var okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        if (name.length < 2) {
          nameInput.setCustomValidity(S.t('اكتب اسمك', 'Enter your name'));
          nameInput.reportValidity();
          return;
        }
        nameInput.setCustomValidity('');
        if (!okEmail) {
          emailInput.setCustomValidity(S.t('اكتب بريدًا صحيحًا', 'Enter a valid email'));
          emailInput.reportValidity();
          return;
        }
        emailInput.setCustomValidity('');
        state.name = name;
        state.email = email;
        state.day = document.getElementById('co-day').value;
        go(3);
      });
    }

    var back3 = document.getElementById('co-back-3');
    if (back3) back3.addEventListener('click', function () { go(2); });

    var confirmBtn = document.getElementById('co-confirm');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        var code = 'SADA-' + String(Math.floor(1000 + Math.random() * 9000));
        var codeEl = document.getElementById('co-code');
        if (codeEl) codeEl.textContent = code;
        go(4);
      });
    }

    var again = document.getElementById('co-again');
    if (again) again.addEventListener('click', function () { go(1); });

    localiseOptions();
    document.addEventListener('sada:lang', function () { refresh(); });
  });
})();
