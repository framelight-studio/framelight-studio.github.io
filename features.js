/* The features page. Each part shows one film of the app: it plays once while it is in view and rests on its result.
   Under it lies the result as a picture, so the page is whole without films too. With Reduce Motion or Data Saver on,
   nothing starts by itself; a click still plays. */
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  var watch = 'IntersectionObserver' in window;
  function all(q, el) { return [].slice.call((el || document).querySelectorAll(q)); }
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function button(cls, text, click) { var b = make('button', cls, text); b.type = 'button'; b.onclick = click; return b; }

  function canFill(film) { return !!(document.fullscreenEnabled || document.webkitFullscreenEnabled || film.webkitSupportsFullscreen); }

  function show(box) {
    var stage = box.querySelector('.player'), img = stage.querySelector('img');
    var list = box.querySelector('.picks'), whole = !!box.querySelector('[data-from]');
    var picks = all(whole ? '[data-from]' : '[data-film]', list), now = 0;
    var film = make('video'), big, again, full, loud, cap;
    var loaded = '', held = calm, inView = false, done = false;

    film.muted = true; film.playsInline = true; film.preload = 'none';
    film.setAttribute('aria-hidden', 'true'); film.tabIndex = -1;
    stage.appendChild(film);
    big = stage.appendChild(button('big', '', function () { held = false; play(); }));
    big.setAttribute('aria-label', 'Play');
    var row = make('div', 'row');
    loud = row.appendChild(button('loud', '', hear)); loud.hidden = true;
    again = row.appendChild(button('again', '', function () {
      if (!film.paused) { held = true; film.pause(); } else { held = false; play(); }
    }));
    /* The film shows the app's whole window; on a small screen the player's own full screen makes it readable */
    full = row.appendChild(button('full', 'Full screen', function () {
      if (done || film.paused) { held = false; play(); }
      var go = film.requestFullscreen || film.webkitRequestFullscreen || film.webkitEnterFullscreen;
      try { var p = go.call(film); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }));
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) {
      film.addEventListener(n, function () { film.controls = (document.fullscreenElement || document.webkitFullscreenElement) === film; });
    });
    stage.parentNode.insertBefore(row, stage.nextSibling);
    if (!whole) cap = row.parentNode.insertBefore(make('p', 'cap'), row.nextSibling);
    /* On a phone the choices are a row of buttons; what stands beside them without a film goes below the film */
    if (!whole && picks.length > 1) {
      var rest = make('div', 'rest');
      all('li:not([data-film])', list).forEach(function (li) { [].slice.call(li.childNodes).forEach(function (n) { rest.appendChild(n.cloneNode(true)); }); });
      if (rest.childNodes.length) row.parentNode.appendChild(rest);
    }

    function name(i) { return whole ? 'hero' : picks[i].dataset.film; }
    function load() {
      var src = 'media/app/' + name(now) + '.mp4';
      if (loaded !== src) { loaded = src; done = false; film.src = src; }
      film.preload = 'auto';
    }
    function play() {
      load();
      if (done) { film.currentTime = 0; done = false; }
      var p = film.play();
      if (p) p.catch(function () { if (film.paused) words(); });
    }
    /* The picture under the film changes only once the new film shows, so nothing flashes in between */
    function result() {
      if (whole) return;
      var li = picks[now], n = li.dataset.film;
      if (img.dataset.of === n) return;
      img.dataset.of = n; img.alt = li.dataset.alt;
      img.src = 'img/app/' + n + '.webp';
    }
    function words() {
      var begun = stage.classList.contains('on');
      again.textContent = !film.paused ? 'Pause' : done ? 'Play again' : 'Play';
      again.hidden = !begun;
      full.hidden = !begun || !canFill(film);
      big.hidden = begun || !film.paused || !held;
      loud.textContent = film.muted ? 'Play with sound' : 'Turn the sound off';
      loud.classList.toggle('off', !film.muted);
      loud.hidden = whole || !picks[now].dataset.heard;
    }
    function hear() {
      if (!film.muted) { film.muted = true; words(); return; }
      var from = +picks[now].dataset.heard;
      held = false; load(); done = false; film.muted = false;
      function jump() { film.currentTime = from; }
      if (film.readyState > 0) jump(); else film.addEventListener('loadedmetadata', jump, { once: true });
      play(); words();
    }
    function mark() {
      picks.forEach(function (li, i) {
        li.classList.toggle('now', i === now);
        var b = li.querySelector('button'); if (b) b.setAttribute('aria-pressed', i === now);
        if (i !== now) li.style.setProperty('--done', whole && i < now ? 1 : 0);
      });
      if (cap) cap.textContent = picks[now].querySelector('p').textContent;
      if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: picks[now].offsetLeft - list.offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' });
    }
    function choose(i) {
      held = false;
      if (whole) {
        now = i; mark(); load(); done = false;
        var to = +picks[i].dataset.from + 0.02, jump = function () { film.currentTime = to; };
        if (film.readyState > 0) jump(); else film.addEventListener('loadedmetadata', jump, { once: true });
        play(); return;
      }
      if (i !== now) film.muted = true;
      now = i; mark(); done = true; play(); words();
    }
    /* The line beside each choice fills while its film, or its part of the film, plays */
    function tick() {
      var t = film.currentTime, end = film.duration || 1;
      if (whole) {
        var i = now;
        picks.forEach(function (li, k) { if (t >= +li.dataset.from) i = k; });
        if (i !== now) { now = i; mark(); }
        var a = +picks[now].dataset.from, b = picks[now + 1] ? +picks[now + 1].dataset.from : end;
        picks[now].style.setProperty('--done', Math.max(0, Math.min(1, (t - a) / (b - a))));
      } else {
        picks[now].style.setProperty('--done', t / end);
      }
      if (!film.paused) requestAnimationFrame(tick);
    }

    film.addEventListener('playing', function () { stage.classList.add('on'); words(); tick(); setTimeout(result, 300); });
    film.addEventListener('pause', words);
    film.addEventListener('ended', function () { done = true; tick(); film.muted = true; words(); });

    picks.forEach(function (li, i) {
      var h = li.querySelector('h3'), b = button('', h.textContent, function () { choose(i); });
      li.classList.add('can');
      if (picks.length > 1) { h.textContent = ''; h.appendChild(b); }
    });
    img.dataset.of = name(0);
    box.classList.add('ready'); if (picks.length < 2) box.classList.add('single');
    mark(); words();

    if (!watch) { held = true; words(); return; }
    new IntersectionObserver(function (seen) { if (seen[0].isIntersecting && !calm) load(); }, { rootMargin: '500px 0px' }).observe(stage);
    new IntersectionObserver(function (seen) {
      inView = seen[seen.length - 1].intersectionRatio >= 0.5;
      if (!inView) { if (!film.paused) film.pause(); } else if (!held && !done) play();
    }, { threshold: [0, 0.5] }).observe(stage);
  }
  all('.whole, .show').forEach(show);

  /* The row of parts that stays at the top says where you are */
  (function () {
    var row = document.querySelector('.along .wrap'), links = all('a', row);
    if (!watch) return;
    var parts = links.map(function (a) { return document.querySelector(a.hash); }), at = null, between = document.getElementById('sent');
    function find() {
      var line = innerHeight * 0.4, k = -1;
      parts.forEach(function (p, i) { if (p.getBoundingClientRect().top <= line) k = i; });
      if (between && k === parts.length - 2 && between.getBoundingClientRect().top <= line) k = -1;
      if (k === at) return;
      at = k;
      links.forEach(function (a, i) { if (i === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (k >= 0 && row.scrollWidth > row.clientWidth) row.scrollTo({ left: links[k].offsetLeft - 60, behavior: calm ? 'auto' : 'smooth' });
    }
    var due = false;
    addEventListener('scroll', function () { if (!due) { due = true; requestAnimationFrame(function () { due = false; find(); }); } }, { passive: true });
    find();
  })();
})();
