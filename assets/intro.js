/* Opening film, once per visit. The page underneath is complete without it: no script, reduced motion,
   data saver, a blocked autoplay or a slow connection all lead straight to the page. */
(function () {
  var KEY = 'crobo-intro', root = document.documentElement, net = navigator.connection || {};
  if (location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches || net.saveData || /2g/.test(net.effectiveType || '')) return;
  try { if (sessionStorage.getItem(KEY)) return; sessionStorage.setItem(KEY, '1'); } catch (e) { return; }

  // tile: where the logo sits in the last frame, in film pixels [left, top, size, corner]
  var tall = innerWidth / innerHeight < 1.5;
  var film = tall ? { src: 'tall', w: 864, h: 1920, tile: [215.04, 744, 432, 92.57] } : { src: 'wide', w: 1920, h: 1080, tile: [675.24, 256.5, 567, 121.5] };
  var label = { ko: ['소리 켜기', '건너뛰기'], zh: ['打开声音', '跳过'], ja: ['音声オン', 'スキップ'] }[root.lang.slice(0, 2)] || ['Sound on', 'Skip'];

  var box = document.createElement('div'), video = document.createElement('video'), bar = document.createElement('div');
  var sound = document.createElement('button'), skip = document.createElement('button');
  box.className = 'intro';
  video.muted = true; video.playsInline = true; video.preload = 'auto';
  video.setAttribute('muted', ''); video.setAttribute('playsinline', ''); video.setAttribute('aria-hidden', 'true');
  video.src = '/assets/intro/crobo-intro-' + film.src + '.mp4';
  sound.type = skip.type = 'button'; sound.textContent = label[0]; skip.textContent = label[1];
  bar.appendChild(sound); bar.appendChild(skip); box.appendChild(video); box.appendChild(bar);
  document.body.insertBefore(box, document.body.firstChild);
  root.classList.add('intro-on');

  var done = false, timers = [setTimeout(close, 2500), setTimeout(close, 10000)];
  function close() { leave(false); }
  function leave(landed) {
    if (done) return;
    done = true;
    if (!landed) video.pause();
    timers.forEach(clearTimeout);
    removeEventListener('keydown', onKey);
    root.classList.remove('intro-on');              // first: the scrollbar comes back and moves the header logo
    box.classList.add('intro-out', landed && land() ? 'intro-land' : 'intro-cut');
    setTimeout(function () { box.remove(); }, 750);
  }
  // Cut the film down to its logo tile and let it settle on the logo in the header.
  function land() {
    var icon = document.querySelector('header .logo img');
    if (!icon) return false;
    var to = icon.getBoundingClientRect(), vw = box.clientWidth, vh = box.clientHeight, k = Math.max(vw / film.w, vh / film.h);
    var x = (vw - film.w * k) / 2 + film.tile[0] * k, y = (vh - film.h * k) / 2 + film.tile[1] * k, s = film.tile[2] * k;
    video.style.clipPath = 'inset(' + y + 'px ' + (vw - x - s) + 'px ' + (vh - y - s) + 'px ' + x + 'px round ' + film.tile[3] * k + 'px)';
    video.style.transformOrigin = x + 'px ' + y + 'px';
    box.style.backgroundColor = '#fff';             // the film ends on white
    video.getBoundingClientRect();
    box.style.backgroundColor = '';
    video.style.transform = 'translate(' + (to.left - x) + 'px,' + (to.top - y) + 'px) scale(' + to.width / s + ')';
    return true;
  }
  // Browsers only allow sound after a tap, so the film starts silent and this plays it again from the top.
  sound.addEventListener('click', function (e) {
    e.stopPropagation();
    if (done) return;
    if (document.activeElement === sound) skip.focus({ preventScroll: true });
    sound.remove();
    clearTimeout(timers[1]); timers[1] = setTimeout(close, 10000);
    video.muted = false; video.currentTime = 0;
    var p = video.play();
    if (p) p.catch(close);
  });
  function onKey(e) { if (e.key === 'Escape') close(); }

  video.addEventListener('playing', function () { clearTimeout(timers[0]); });
  video.addEventListener('ended', function () { leave(true); });
  video.addEventListener('error', close);
  box.addEventListener('click', close);
  addEventListener('keydown', onKey);
  var p = video.play();
  if (p) p.catch(close);
})();
