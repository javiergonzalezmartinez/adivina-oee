/* Sonidos cortos hechos con osciladores: no hay ficheros de audio. */
const Sonido = (() => {
  'use strict';
  let ctx = null, activo = true;
  function nota(f, t, d, tipo = 'triangle', v = 0.09) {
    const o = ctx.createOscillator(), g = ctx.createGain(), a = ctx.currentTime + t;
    o.type = tipo; o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, a + d);
    o.start(a); o.stop(a + d + 0.02);
  }
  const S = {
    ok: () => { nota(523, 0, 0.14); nota(784, 0.09, 0.22); },
    clavado: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.07, 0.24)),
    casi: () => { nota(440, 0, 0.14); nota(440, 0.12, 0.16); },
    mal: () => { nota(196, 0, 0.2, 'square', 0.05); nota(147, 0.14, 0.3, 'square', 0.05); },
    toque: () => nota(880, 0, 0.05, 'triangle', 0.04),
    fin: () => [392, 523, 659, 784, 1047].forEach((f, i) => nota(f, i * 0.11, 0.35))
  };
  return {
    pon(v) { activo = v; },
    suena(n) {
      if (!activo) return;
      try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); S[n](); } catch (e) { /* sin audio */ }
    }
  };
})();
