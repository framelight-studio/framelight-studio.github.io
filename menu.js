/* The menu. Wide windows: Features and Help open a list each, one at a time. Phones: one Menu button; Features and Help open in place.
   It is made of <details>, so it opens and closes without this file too; this only puts it in the right shape and closes it. */
(function () {
  var menu = document.querySelector('.menu'), subs = [].slice.call(menu.querySelectorAll('.sub')), small = matchMedia('(max-width: 940px)');
  function shape() {
    menu.open = !small.matches;
    subs.forEach(function (s) { s.open = false; });
  }
  function shut(back) {
    if (small.matches) { if (menu.open) { shape(); if (back) menu.firstElementChild.focus(); } return; }
    subs.forEach(function (s) { if (s.open) { s.open = false; if (back) s.firstElementChild.focus(); } });
  }
  shape();
  menu.classList.add('ready');
  small.addEventListener('change', shape);
  subs.forEach(function (s) {
    s.addEventListener('toggle', function () {
      if (s.open && !small.matches) subs.forEach(function (o) { if (o !== s) o.open = false; });
    });
    s.addEventListener('focusout', function (e) { if (!small.matches && e.relatedTarget && !s.contains(e.relatedTarget)) s.open = false; });
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (a && menu.contains(a) || !menu.contains(e.target) || !small.matches && !e.target.closest('.sub')) shut();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(true); });
  menu.addEventListener('focusout', function (e) { if (e.relatedTarget && !menu.contains(e.relatedTarget)) shut(); });
})();
