/* iPhone audio fix (shared): main bunyi walaupun suis silent ON, dan unlock audio masa sentuhan pertama. */
(function () {
  var C = window.AudioContext || window.webkitAudioContext, all = [];
  if (C) {
    var Wrapped = function (o) { var c = new C(o); all.push(c); return c; };
    Wrapped.prototype = C.prototype;
    window.AudioContext = Wrapped; if (window.webkitAudioContext) window.webkitAudioContext = Wrapped;
  }
  var silent = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=';
  // Satu pemain audio je, dan hanya bila perlu. Dulu setiap sentuhan buat pemain baru: beratus dalam seminit, phone boleh hang.
  var el = null, played = false, playing = false, known = 0;
  function unlock() {
    var need = all.length !== known || all.some(function (c) { return c.state !== 'running' && c.state !== 'closed'; });
    if (played && !need) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    known = all.length;
    if (need) all.forEach(function (c) {
      try {
        if (c.state === 'closed') return;
        if (c.state !== 'running') c.resume();
        var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
      } catch (e) {}
    });
    if (playing) return;
    try {
      if (!el) { el = new Audio(silent); el.setAttribute('playsinline', ''); }
      playing = true; var q = el.play(), ok = function () { played = true; playing = false; }; if (q && q.then) q.then(ok, function () { playing = false; }); else ok();
    } catch (e) { playing = false; }
  }
  ['touchstart', 'touchend', 'pointerdown', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlock, { passive: true, capture: true }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) all.forEach(function (c) { try { c.resume(); } catch (e) {} }); });
})();
