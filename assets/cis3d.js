/* À propos — 3D scissors on the seam under the hero, cutting in a loop
   (animation "couper" stored in the model). Browsers refuse to fetch a .glb
   from a page opened straight from disk, so we fall back to an inlined copy. */
(function () {
  var v = document.getElementById('cis3d');
  if (!v) return;
  if (location.protocol === 'file:') {
    var s = document.createElement('script');
    s.src = 'assets/ciseaux-mv.glb.js';
    s.onload = function () { if (window.CIS3D_SRC) v.setAttribute('src', window.CIS3D_SRC); };
    document.head.appendChild(s);
  } else {
    v.setAttribute('src', 'assets/ciseaux-mv.glb');
  }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    v.removeAttribute('autoplay');
  }
})();
