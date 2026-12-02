(function () {
  if (window.__zt) { window.__zt(); return; }

  var P = String.fromCharCode(37);
  var vals = {}, idx = 0, hov = null, hovOld = '', info = '';

  var steps = [
    ['o', '1/3: Kliknite na PÔVODNÚ cenu (pred zľavou)'],
    ['d', '2/3: Kliknite na VÝŠKU ZĽAVY (napr. -20 ' + P + ' alebo -15 €)'],
    ['s', '3/3: Kliknite na ZĽAVNENÚ (aktuálnu) cenu']
  ];

  function num(t) {
    var m = String(t).replace(/\u00a0/g, ' ')
      .match(/\d{1,3}(?:[\s.,]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d+)?/);
    if (!m) return NaN;
    var s = m[0].replace(/\s/g, '');
    var d = s.lastIndexOf('.'), c = s.lastIndexOf(',');
    if (d >= 0 && c >= 0) {
      var ds = d > c ? '.' : ',';
      var ts = d > c ? ',' : '.';
      return parseFloat(s.split(ts).join('').replace(ds, '.'));
    }
    var sp = d >= 0 ? '.' : (c >= 0 ? ',' : '');
    if (!sp) return parseFloat(s);
    var parts = s.split(sp);
    if (parts.length > 2 || parts[1].length === 3) return parseFloat(parts.join(''));
    return parseFloat(parts[0] + '.' + parts[1]);
  }

  function txt(el) {
    var t = (el.innerText || el.textContent || '').trim();
    var n = 0;
    while (n < 3 && el.parentElement && el.parentElement !== document.body) {
      var p = el.parentElement, pt = (p.innerText || '').trim();
      if (/[,.]\d{2}|€|eur|kč|\$|£|\x25/i.test(t) || pt.length > 30 || !/\d/.test(t)) break;
      el = p; t = pt; n++;
    }
    return t;
  }

  function f(x) { return x.toFixed(2) + ' €'; }

  var b = document.createElement('div');
  b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147483647;' +
    'background:#1e293b;color:#fff;font:15px/1.4 Arial,sans-serif;padding:10px 14px;' +
    'display:flex;gap:10px;align-items:center;box-shadow:0 2px 8px rgba(0,0,0,.4)';
  var msg = document.createElement('span');
  msg.style.flex = '1';

  function mkBtn(label, fn) {
    var x = document.createElement('button');
    x.textContent = label;
    x.style.cssText = 'padding:4px 10px;cursor:pointer;border:0;border-radius:4px;' +
      'background:#e2e8f0;color:#0f172a;font:13px Arial';
    x.onclick = function (e) { e.stopPropagation(); fn(); };
    return x;
  }

  var skip = mkBtn('Preskočiť zľavu', function () { vals.d = null; idx = 2; show(); });
  var cancel = mkBtn('Zrušiť (Esc)', function () { cleanup(); });
  b.appendChild(msg);
  b.appendChild(skip);
  b.appendChild(cancel);

  function show() {
    msg.textContent = steps[idx][1] + (info ? '   |   ' + info : '');
    skip.style.display = idx === 1 ? '' : 'none';
  }

  function hl(el, on) {
    if (!el || el === b || b.contains(el)) return;
    if (on) { hovOld = el.style.outline; el.style.outline = '3px solid #f59e0b'; }
    else { el.style.outline = hovOld; }
  }

  function over(e) {
    if (hov) hl(hov, false);
    hov = e.target;
    hl(hov, true);
  }

  function block(e) {
    if (b.contains(e.target)) return false;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    return true;
  }

  function click(e) {
    if (!block(e)) return;
    var el = e.target;
    if (hov) { hl(hov, false); hov = null; }
    var t = txt(el), v = num(t);
    if (isNaN(v)) {
      alert('V kliknutom prvku sa nenašlo číslo: "' + t.slice(0, 60) + '". Kliknite na iný prvok.');
      return;
    }
    vals[steps[idx][0]] = { t: t, v: v };
    info += (info ? ' ; ' : '') + '"' + t.slice(0, 25) + '" → ' + v;
    idx++;
    if (idx >= 3) { cleanup(); calc(); } else { show(); }
  }

  function key(e) { if (e.key === 'Escape') cleanup(); }

  var evs = ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'auxclick'];

  function cleanup() {
    if (hov) hl(hov, false);
    document.removeEventListener('mouseover', over, true);
    document.removeEventListener('click', click, true);
    document.removeEventListener('keydown', key, true);
    evs.forEach(function (n) { document.removeEventListener(n, block, true); });
    if (b.parentNode) b.parentNode.removeChild(b);
    window.__zt = null;
  }

  function calc() {
    var o = vals.o.v, s = vals.s.v, dd = vals.d || null, L = [], st = 'OK';
    function ok(m) { L.push('✓ ' + m); }
    function warn(m) { L.push('⚠ ' + m); if (st === 'OK') st = 'UPOZORNENIE'; }
    function bad(m) { L.push('✗ ' + m); st = 'CHYBA'; }

    L.push('Pôvodná cena: ' + f(o) + '   (text: "' + vals.o.t.slice(0, 30) + '")');
    if (dd) L.push('Uvedená zľava: ' + dd.t.slice(0, 30) + '   (hodnota: ' + dd.v + ')');
    L.push('Zľavnená cena: ' + f(s) + '   (text: "' + vals.s.t.slice(0, 30) + '")');
    L.push('');

    if (o <= 0 || s <= 0) bad('Cena nie je kladné číslo.');
    if (s >= o) bad('Zľavnená cena NIE JE nižšia ako pôvodná.');

    var act = o > 0 ? (o - s) / o * 100 : 0;
    L.push('Skutočná zľava z uvedených cien: ' + f(o - s) + ' (' + act.toFixed(2) + ' ' + P + ')');

    if (dd) {
      var isP = dd.t.indexOf(P) >= 0, exp, diff;
      if (isP) {
        exp = Math.round(o * (1 - dd.v / 100) * 100) / 100;
        diff = s - exp;
        if (Math.abs(diff) <= 0.011)
          ok('Zľava ' + dd.v + ' ' + P + ' sedí, očakávaná cena ' + f(exp) + '.');
        else if (Math.abs(act - dd.v) <= 0.5)
          warn('Zľava ' + dd.v + ' ' + P + ' je len zaokrúhlená (skutočná ' + act.toFixed(2) + ' ' + P +
               '). Očakávaná cena ' + f(exp) + ', rozdiel ' + f(diff) + '.');
        else
          bad('Zľava ' + dd.v + ' ' + P + ' nesedí. Očakávaná cena ' + f(exp) +
              ', na stránke ' + f(s) + ' (rozdiel ' + f(diff) + ').');
      } else {
        exp = Math.round((o - dd.v) * 100) / 100;
        diff = s - exp;
        if (Math.abs(diff) <= 0.011)
          ok('Zľava ' + f(dd.v) + ' sedí, očakávaná cena ' + f(exp) + '.');
        else
          bad('Zľava ' + f(dd.v) + ' nesedí. Očakávaná cena ' + f(exp) +
              ', na stránke ' + f(s) + ' (rozdiel ' + f(diff) + ').');
      }
    } else {
      L.push('Výška zľavy nebola zadaná, overené len pôvodná vs. zľavnená cena.');
    }

    L.push('');
    L.push('Ručne overte aj: bola pôvodná cena skutočne platná (najnižšia cena za 30 dní), ' +
           'je to cena s DPH, nie je zľava "od-do".');

    var out = 'VÝSLEDOK: ' + st + '\n\n' + L.join('\n');
    console.log(out);
    alert(out);
  }

  window.__zt = cleanup;
  document.addEventListener('mouseover', over, true);
  document.addEventListener('click', click, true);
  document.addEventListener('keydown', key, true);
  evs.forEach(function (n) { document.addEventListener(n, block, true); });
  document.body.appendChild(b);
  show();
})();