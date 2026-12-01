(function () {
  var root = document.getElementById('suite-lang');
  if (!root) return;
  var buttons = root.querySelectorAll('[data-lang]');
  if (!buttons.length) return;
  var current = 'es';
  try {
    current = localStorage.getItem('bentopdf-language') === 'en' ? 'en' : 'es';
  } catch (e) {}
  document.documentElement.lang = current;
  buttons.forEach(function (btn) {
    var active = btn.getAttribute('data-lang') === current;
    btn.style.background = active ? '#e8b86d' : 'transparent';
    btn.style.color = active ? '#1a140c' : '#f7f4ee';
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  root.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) return;
    var item = target.closest('[data-lang]');
    if (!item || !root.contains(item)) return;
    var lang = item.getAttribute('data-lang');
    if ((lang !== 'es' && lang !== 'en') || lang === current) return;
    try {
      localStorage.setItem('bentopdf-language', lang);
    } catch (e) {}
    location.reload();
  });
})();
