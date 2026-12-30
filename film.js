/* The start page's opening film: wide or tall by the window, still with Reduce Motion or Data Saver on */
(function () {
  var film = document.getElementById('film'), hold = document.getElementById('hold');
  var name = matchMedia('(max-width: 760px)').matches ? 'media/film-tall' : 'media/film-wide';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  function word() { hold.textContent = film.paused ? 'Play' : 'Pause'; }
  film.poster = name + '.webp';
  if (still) film.preload = 'none';
  film.src = name + '.mp4';
  hold.hidden = false;
  hold.onclick = function () { film.paused ? film.play() : film.pause(); };
  film.onplay = film.onpause = word;
  word();
  if (!still) { var p = film.play(); if (p) p.catch(word); }
})();
