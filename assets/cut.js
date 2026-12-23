/* À propos — "the scissors cut the page".
   On scroll the hero stays pinned; the 3D scissors leave their spot on the
   seam, grow large in front of the screen, turn sideways and travel across
   the hero, leaving a cut behind them. Once through, the two halves of the
   "sheet" part and the next section rises over them.
   Without JS, or with reduced motion, the page stays as it is. */
(function () {
  var track = document.getElementById('cutTrack');
  var mv = document.getElementById('cis3d');
  if (!track || !mv) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var stage = track.querySelector('.cut-stage');
  var rise = document.querySelector('.cut-rise');
  var top = stage.querySelector('.page-hero');
  if (!top) return;

  document.documentElement.classList.add('cut-on');

  // second half of the sheet: a copy of the hero, hidden from assistive tech
  var bot = top.cloneNode(true);
  bot.setAttribute('aria-hidden', 'true');
  var h1 = bot.querySelector('h1');
  var orig = top.querySelector('h1');
  if (h1 && orig) {
    var d = document.createElement('div'), st = getComputedStyle(orig);
    ['fontFamily','fontSize','fontWeight','fontStyle','lineHeight','letterSpacing','textTransform','color','textShadow','marginTop','textAlign']
      .forEach(function (k) { d.style[k] = st[k]; });
    d.innerHTML = h1.innerHTML; h1.replaceWith(d);
  }
  top.classList.add('cut-half', 'cut-top');
  bot.classList.add('cut-half', 'cut-bot');
  stage.appendChild(bot);

  var line = document.createElement('div');
  line.className = 'cut-line';
  stage.appendChild(line);

  // the scissors fly in a fixed layer above everything
  var fly = document.createElement('div');
  fly.className = 'cut-fly';
  document.body.appendChild(fly);
  fly.appendChild(mv);

  var vw, vh, W, H, cutLen, splitLen, cutY, small;

  function measure() {
    vw = window.innerWidth; vh = window.innerHeight;
    cutLen = vh * 1.1;
    splitLen = vh;
    track.style.height = (vh + cutLen + splitLen) + 'px';
    if (rise) rise.style.marginTop = (-splitLen) + 'px';
    // big size: the scissors lie on their side, so their length (H) runs across
    H = Math.min(vw * (vw < 700 ? 0.95 : 0.6), vh * 1.25);
    W = H * 0.6;
    mv.style.width = W + 'px';
    mv.style.height = H + 'px';
    small = Math.max(150, Math.min(270, vw * 0.17));
    // cut just under the title, so the words stay whole
    var t = top.querySelector('h1');
    var tb = t ? t.getBoundingClientRect().bottom - top.getBoundingClientRect().top : vh * 0.55;
    cutY = Math.min(vh * 0.82, Math.max(vh * 0.5, tb + vh * 0.07));
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  var lastScale = -1;
  function paint() {
    var s = Math.max(0, window.scrollY - (track.getBoundingClientRect().top + window.scrollY));
    var tA = ease(clamp(s / (cutLen * 0.28)));                 // come to the edge, grow
    var tB = clamp((s - cutLen * 0.28) / (cutLen * 0.72));     // travel across, cutting
    var tC = ease(clamp((s - cutLen) / splitLen));             // halves part

    // start: small, on the seam at the bottom-right of the hero
    var k0 = small / W;
    var x0 = vw - Math.max(10, vw * 0.05) - small / 2, y0 = vh - small * 0.55, r0 = -8;
    // ready to cut: big, on its side, blades on the left edge of the cut line
    var x1 = vw * 0.06, y1 = cutY, r1 = 90;
    var x2 = vw + H * 0.75;                                       // fully through
    var x, y, r, k;
    if (s <= cutLen * 0.28) {
      x = lerp(x0, x1, tA); y = lerp(y0, y1, tA); r = lerp(r0, r1, tA); k = lerp(k0, 1, tA);
    } else {
      x = lerp(x1, x2, tB); y = y1; r = r1; k = 1;
    }
    fly.style.transform = 'translate3d(' + (x - W / 2).toFixed(1) + 'px,' + (y - H / 2).toFixed(1) +
      'px,0) rotate(' + r.toFixed(2) + 'deg) scale(' + k.toFixed(4) + ')';
    fly.style.opacity = s > cutLen + 4 ? 0 : 1;
    var playingFast = s > cutLen * 0.28 && s < cutLen;
    var ts = playingFast ? 2.4 : 1;
    if (ts !== lastScale) { mv.timeScale = ts; lastScale = ts; }

    // the cut follows the pivot of the scissors
    var cutX = s > cutLen * 0.28 ? Math.min(vw, Math.max(0, x)) : 0;
    line.style.top = cutY + 'px';
    line.style.width = (tC > 0 ? vw : cutX) + 'px';
    line.style.opacity = tC > 0 ? 1 - tC : 1;

    // the two halves of the sheet
    var clipTop = 'inset(0 0 ' + (vh - cutY) + 'px 0)';
    var clipBot = 'inset(' + cutY + 'px 0 0 0)';
    top.style.clipPath = top.style.webkitClipPath = tC > 0 || cutX > 0 ? clipTop : 'none';
    bot.style.clipPath = bot.style.webkitClipPath = clipBot;
    bot.style.visibility = tC > 0 || cutX > 0 ? 'visible' : 'hidden';
    top.style.transform = 'translate3d(0,' + (-tC * vh * 0.2).toFixed(1) + 'px,0) rotate(' + (-tC * 2.5).toFixed(2) + 'deg)';
    bot.style.transform = 'translate3d(0,' + (tC * vh * 0.5).toFixed(1) + 'px,0) rotate(' + (tC * 3).toFixed(2) + 'deg)';
  }

  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; paint(); }); } }
  function relayout() { measure(); paint(); }

  relayout();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', relayout);
  window.addEventListener('load', relayout);
})();
