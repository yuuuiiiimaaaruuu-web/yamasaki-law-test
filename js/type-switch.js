/* 本文の太さ・色の比較用（テスト専用）。確定後に削除する */
(function () {
  var types = [['r', 'R #1a1a1a'], ['r444', 'R #444'], ['m1a', '350 #1a1a1a'], ['m444', '350 #444'], ['l', 'L #1a1a1a'], ['l444', 'L #444']];
  var q = new URLSearchParams(location.search).get('type');
  var cur = q || (function () { try { return sessionStorage.getItem('type'); } catch (e) { return null; } })() || 'r';
  function apply(t) {
    if (t === 'r') document.documentElement.removeAttribute('data-type');
    else document.documentElement.setAttribute('data-type', t);
    try { sessionStorage.setItem('type', t); } catch (e) {}
    document.querySelectorAll('.type-switch button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.t === t); });
  }
  var box = document.createElement('div');
  box.className = 'type-switch';
  types.forEach(function (t) {
    var b = document.createElement('button'); b.type = 'button'; b.dataset.t = t[0]; b.textContent = t[1];
    b.addEventListener('click', function () { apply(t[0]); });
    box.appendChild(b);
  });
  document.addEventListener('DOMContentLoaded', function () { document.body.appendChild(box); apply(cur); });
  if (document.readyState !== 'loading') { document.body.appendChild(box); apply(cur); }
})();
