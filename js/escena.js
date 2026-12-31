/* La línea dibujada: una simulación pequeña de verdad. Las piezas llegan, hacen cola y
   se procesan con los tiempos de cada estación, así que el atasco sale donde toca. */
const Escena = (() => {
  'use strict';
  const quieto = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = {
    pared: '#26343d', pared2: '#1c272e', suelo: '#121a1f', viga: '#31424c', luz: '#ffd98a',
    acero: '#93a4ad', acero2: '#6d7f89', acero3: '#4a5a64', oscuro: '#18222a',
    ambar: '#ffb02e', rojo: '#ff5a45', verde: '#46c480', oxido: '#e06a35', vidrio: '#9fd6e8', piel: '#e8b48c', mono: '#3e7fb5'
  };
  const PINTURA = ['#e06a35', '#3e8fb5', '#e3a72f', '#4fa371', '#b9605f'];

  function caja(c, x, y, w, h, r, color) { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
  function circ(c, x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }

  function persona(c, x, y, s, casco, mov) {
    caja(c, x - 5 * s, y - 20 * s, 10 * s, 20 * s, 3 * s, C.mono);
    c.strokeStyle = C.mono; c.lineWidth = 4 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + 3 * s, y - 16 * s); c.lineTo(x + 11 * s, y - 11 * s + mov * 4 * s); c.stroke();
    circ(c, x + 11.5 * s, y - 11 * s + mov * 4 * s, 2 * s, C.piel);
    circ(c, x, y - 25 * s, 5 * s, C.piel);
    c.fillStyle = casco; c.beginPath(); c.arc(x, y - 26 * s, 5.6 * s, Math.PI, 0); c.fill();
    c.fillRect(x - 5.6 * s, y - 26.5 * s, 13 * s, 1.8 * s);
  }

  /* Cada máquina cabe en una caja de 60 × 74 con el origen abajo en el centro.
     f: fase de trabajo de 0 a 1 (−1 si está quieta) · t: segundos · p: color de pintura */
  const MAQ = {
    prensa(c, f, t, p) {
      caja(c, -28, -74, 56, 14, 3, p);
      caja(c, -28, -62, 9, 62, 1, C.acero2); caja(c, 19, -62, 9, 62, 1, C.acero2);
      const b = f < 0 ? 0 : Math.max(0, Math.sin(f * Math.PI)) * 20;
      caja(c, -4, -62, 8, 14 + b, 1, C.acero); caja(c, -17, -50 + b, 34, 10, 2, '#c8d3d8');
      caja(c, -20, -8, 40, 8, 1, C.acero3);
    },
    tanque(c, f, t, p) {
      caja(c, -22, -66, 44, 56, 12, C.acero); caja(c, -22, -66, 13, 56, 10, '#b4c2c9');
      caja(c, -7, -56, 14, 36, 5, C.oscuro);
      const n = 24 + Math.sin(t * 2) * (f < 0 ? 0 : 3);
      caja(c, -5, -22 - n, 10, n, 3, p);
      if (f >= 0) for (let i = 0; i < 3; i++) circ(c, -2 + i * 2.4, -24 - ((t * 14 + i * 9) % 20), 1.2, '#ffffff99');
      caja(c, -17, -12, 5, 12, 0, C.acero3); caja(c, 12, -12, 5, 12, 0, C.acero3);
      caja(c, -8, -74, 16, 9, 2, p);
    },
    horno(c, f, t, p) {
      caja(c, 12, -74, 9, 22, 1, C.acero3);
      caja(c, -28, -56, 56, 56, 5, p); caja(c, -28, -56, 56, 8, 4, '#ffffff30');
      const g = f < 0 ? 0.25 : 0.75 + Math.sin(t * 9) * 0.2;
      caja(c, -19, -40, 38, 24, 4, C.oscuro);
      c.globalAlpha = g; caja(c, -17, -38, 34, 20, 3, '#ff8a2b'); caja(c, -11, -30, 22, 12, 5, '#ffe08a'); c.globalAlpha = 1;
      if (f >= 0) for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; c.globalAlpha = 0.28 * (1 - k); circ(c, 16.5 + k * 8, -76 - k * 20, 3 + k * 6, '#d5dee2'); c.globalAlpha = 1; }
    },
    robot(c, f, t, p) {
      caja(c, -14, -10, 28, 10, 2, C.acero3); circ(c, 0, -14, 8, p);
      const a = f < 0 ? -0.5 : -0.5 + Math.sin(f * 6.28) * 0.35;
      c.save(); c.translate(0, -14); c.rotate(a); caja(c, -5, -34, 10, 34, 5, p);
      c.translate(0, -34); circ(c, 0, 0, 6, C.acero); c.rotate(1.75 - a * 0.6); caja(c, -4, -28, 8, 28, 4, p); caja(c, -2, -36, 4, 9, 1, '#d6dfe3');
      if (f >= 0 && Math.sin(t * 40) > -0.2) { circ(c, 0, -38, 3 + Math.random() * 3, '#fff6c9'); c.strokeStyle = '#ffcf5c'; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { const q = Math.random() * 6.3; c.beginPath(); c.moveTo(0, -38); c.lineTo(Math.cos(q) * 11, -38 + Math.sin(q) * 11); c.stroke(); } }
      c.restore();
    },
    mesa(c, f, t, p) {
      persona(c, -9, -12, 1.45, p, f < 0 ? 0 : Math.sin(t * 9));
      caja(c, -28, -17, 56, 6, 2, '#b98a58'); caja(c, -24, -11, 5, 11, 0, '#8a6238'); caja(c, 19, -11, 5, 11, 0, '#8a6238');
      caja(c, 12, -46, 3, 29, 1, C.acero3); caja(c, 5, -49, 17, 5, 2, C.luz);
    },
    llenadora(c, f, t, p) {
      caja(c, -28, -74, 56, 24, 5, p); caja(c, -22, -69, 26, 12, 3, C.oscuro); caja(c, -20, -67, f < 0 ? 5 : 22 * f, 8, 2, C.verde);
      caja(c, -28, -52, 6, 52, 1, C.acero2); caja(c, 22, -52, 6, 52, 1, C.acero2);
      for (const x of [-11, 0, 11]) { caja(c, x - 2.5, -50, 5, 12, 1, C.acero); if (f >= 0 && f < 0.8) caja(c, x - 1, -38, 2, 28, 0, C.vidrio); }
      caja(c, -18, -8, 36, 8, 1, C.acero3);
    },
    cabina(c, f, t, p) {
      caja(c, -28, -70, 56, 70, 4, C.acero2); caja(c, -22, -58, 44, 50, 3, C.oscuro); caja(c, -28, -70, 56, 9, 4, p);
      if (f >= 0) { c.globalAlpha = 0.5; for (let i = 0; i < 9; i++) circ(c, -12 + ((t * 40 + i * 11) % 30), -34 + Math.sin(i * 2.3) * 13, 4 + (i % 3), p); c.globalAlpha = 1; }
      caja(c, -21, -39, 8, 5, 1, '#d6dfe3');
      caja(c, -22, -58, 44, 50, 3, '#ffffff12');
    },
    torno(c, f, t, p) {
      caja(c, -29, -56, 58, 56, 4, '#c3ced3'); caja(c, -29, -56, 58, 10, 4, p); caja(c, -23, -41, 32, 25, 3, C.oscuro);
      c.save(); c.translate(-7, -28.5); c.rotate(f < 0 ? 0.3 : t * 14); circ(c, 0, 0, 9, C.acero); caja(c, -2, -9, 4, 18, 0, C.acero3); c.restore();
      if (f >= 0) { c.fillStyle = '#ffd36b'; for (let i = 0; i < 5; i++) c.fillRect(-1 + Math.random() * 10, -26 + Math.random() * 9, 2, 2); }
      caja(c, 13, -41, 12, 16, 2, '#26343d'); caja(c, 15, -39, 8, 5, 1, C.verde);
    },
    envase(c, f, t, p) {
      caja(c, -27, -62, 54, 12, 3, p); caja(c, -27, -52, 6, 52, 1, C.acero2); caja(c, 21, -52, 6, 52, 1, C.acero2);
      circ(c, -9, -42, 9, '#d9bd92'); circ(c, -9, -42, 3, C.oscuro);
      const b = f < 0 ? 0 : Math.abs(Math.sin(f * 6.28)) * 8;
      caja(c, 4, -50, 10, 20 + b, 2, C.acero); caja(c, -16, -20, 32, 20, 2, '#c99f68'); caja(c, -2, -20, 4, 20, 0, '#eadbb9');
    },
    palet(c, f, t, p) {
      caja(c, -28, -74, 6, 74, 1, p); caja(c, -28, -74, 34, 6, 1, p);
      const n = f < 0 ? 4 : 2 + Math.floor(f * 4.99);
      caja(c, -17, -6, 42, 6, 1, '#8a6238');
      for (let i = 0; i < n; i++) caja(c, -14 + (i % 2) * 19, -21 - Math.floor(i / 2) * 15, 17, 13, 1, i % 3 ? '#c99f68' : '#b98a58');
      caja(c, 0, -68, 3, f < 0 ? 8 : 8 + Math.abs(Math.sin(f * 3.14)) * 12, 0, C.acero);
    },
    control(c, f, t, p) {
      caja(c, -26, -28, 52, 28, 3, C.acero3); caja(c, -26, -28, 52, 6, 3, p); caja(c, -15, -70, 34, 26, 3, C.oscuro); caja(c, 0, -46, 4, 20, 0, C.acero2);
      c.strokeStyle = f < 0 ? '#587078' : C.verde; c.lineWidth = 2; c.beginPath();
      for (let i = 0; i <= 13; i++) { const y = -57 + (f < 0 ? 0 : Math.sin(i * 1.1 + t * 7) * 7); i ? c.lineTo(-11 + i * 2, y) : c.moveTo(-11, y); } c.stroke();
    },
    lab(c, f, t, p) {
      persona(c, 11, -20, 1.2, '#eef4f5', f < 0 ? 0 : Math.sin(t * 5));
      caja(c, -28, -22, 56, 22, 2, '#dfe7ea'); caja(c, -28, -22, 56, 4, 1, p);
      c.fillStyle = C.vidrio; c.beginPath(); c.moveTo(-17, -44); c.lineTo(-13, -44); c.lineTo(-6, -23); c.lineTo(-24, -23); c.fill();
      c.fillStyle = p; c.beginPath(); c.moveTo(-18.5, -34); c.lineTo(-11.5, -34); c.lineTo(-7, -23.5); c.lineTo(-23, -23.5); c.fill();
      if (f >= 0) circ(c, -15, -36 - (t * 12 % 12), 1.6, '#ffffffbb');
    }
  };

  /* op: { estaciones:[{k,m,min,parada,cap}], cuello, color, demo } */
  function crear(lienzo, op) {
    const c = lienzo.getContext('2d');
    let W = 0, H = 0, fondo = null, raf = 0, previo = 0, viva = true;
    let est, piezas, hechas, llega, T = 0, marcha = false, señalado = -1, vel;

    function prepara(estaciones, cuello) {
      est = estaciones.map((e, i) => ({
        k: MAQ[e.k] ? e.k : 'envase', m: e.m || 1, cap: e.cap || 60 * (e.m || 1) / (e.min || 1), parada: e.parada || 0,
        p: PINTURA[i % PINTURA.length], cola: 0, sirve: [], rota: false, reloj: i * 1.7, avisa: 0
      }));
      const manda = Math.min(...est.map(e => e.cap));
      vel = (op.demo ? 1.2 : 2) / manda;                  // piezas por segundo que saca el cuello
      const i = cuello >= 0 ? cuello : est.findIndex(e => e.cap === manda);
      // se alimenta la línea por encima del cuello, sin saturar a las que van antes
      const antes = Math.min(...est.slice(0, i).map(e => e.cap), manda * 1.6);
      llega = { cada: 1 / ((op.demo ? manda * 1.12 : i === 0 ? manda * 1.5 : antes) * vel), falta: 0.1 };
      piezas = []; hechas = 0;
    }

    const cx = i => W * (i + 0.5) / est.length;
    const esc = () => Math.min(W / est.length / 88, (H - 40) / 104, 1.7);
    const suelo = () => H - 26;

    function viaja(i) {     // de la estación i a la cola de la siguiente
      piezas.push({ i, k: 0 });
    }

    function paso(dt) {
      T += dt;
      if (!marcha) return;
      llega.falta -= dt;
      if (llega.falta <= 0) { llega.falta += llega.cada; if (est[0].cola < 60) viaja(-1); }
      for (const p of piezas) p.k += dt / 0.55;
      for (const p of piezas) if (p.k >= 1) { if (p.i + 1 < est.length) est[p.i + 1].cola++; else hechas++; }
      piezas = piezas.filter(p => p.k < 1);
      est.forEach((e, i) => {
        if (e.parada) { e.reloj += dt; const f = (e.reloj % 5) / 5; e.rota = f > 1 - e.parada; }
        if (e.rota) return;
        const dura = e.m * (1 - e.parada) / (e.cap * vel);   // cap ya lleva la parada descontada
        e.sirve = e.sirve.map(s => s + dt / dura);
        const antes = e.sirve.length;
        e.sirve = e.sirve.filter(s => s < 1);
        for (let k = e.sirve.length; k < antes; k++) viaja(i);
        while (e.cola > 0 && e.sirve.length < e.m) { e.cola--; e.sirve.push(0); }
      });
    }

    function pintaFondo() {
      const d = Math.min(devicePixelRatio || 1, 2);
      fondo = document.createElement('canvas'); fondo.width = W * d; fondo.height = H * d;
      const f = fondo.getContext('2d'); f.scale(d, d);
      const g = f.createLinearGradient(0, 0, 0, H); g.addColorStop(0, C.pared2); g.addColorStop(1, C.pared);
      f.fillStyle = g; f.fillRect(0, 0, W, H);
      const n = Math.max(3, Math.round(W / 150)), a = W / n;
      for (let i = 0; i < n; i++) {                       // ventanales con cielo de tarde
        const x = i * a + a * 0.16, w = a * 0.68, y = H * 0.13, h = H * 0.27;
        const s = f.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, '#46697c'); s.addColorStop(1, '#d99a68');
        f.globalAlpha = 0.5; f.fillStyle = s; f.fillRect(x, y, w, h); f.globalAlpha = 1;
        f.fillStyle = C.pared2; for (let k = 1; k < 4; k++) f.fillRect(x + w * k / 4 - 1, y, 2, h); f.fillRect(x, y + h / 2 - 1, w, 2);
      }
      f.strokeStyle = C.viga; f.lineWidth = 3; f.beginPath(); f.moveTo(0, 5); f.lineTo(W, 5); f.moveTo(0, 19); f.lineTo(W, 19); f.stroke();
      f.lineWidth = 1.6; f.beginPath(); for (let x = 0; x < W; x += 28) { f.moveTo(x, 19); f.lineTo(x + 14, 5); f.lineTo(x + 28, 19); } f.stroke();
      f.fillStyle = C.suelo; f.fillRect(0, suelo() - 2, W, H);
      for (let x = -10; x < W; x += 18) { f.fillStyle = '#d9992b'; f.beginPath(); f.moveTo(x, H); f.lineTo(x + 6, H - 5); f.lineTo(x + 15, H - 5); f.lineTo(x + 9, H); f.fill(); }
    }

    function pintaPieza(x, y, s) {
      caja(c, x - 4.6 * s, y - 9 * s, 9.2 * s, 9 * s, 1.8 * s, op.color || '#d9a55f');
      c.fillStyle = '#00000026'; c.fillRect(x - 4.6 * s, y - 3 * s, 9.2 * s, 3 * s);
    }

    function pinta() {
      const d = Math.min(devicePixelRatio || 1, 2);
      c.setTransform(d, 0, 0, d, 0, 0);
      c.drawImage(fondo, 0, 0, W, H);
      const s = esc(), y = suelo() - 9, paso = W / est.length;
      est.forEach((e, i) => {                              // lámparas
        const x = cx(i), on = marcha || op.demo, foco = señalado === i;
        c.globalAlpha = foco ? 0.3 : on ? 0.13 : 0.06;
        const g = c.createLinearGradient(0, 20, 0, y); g.addColorStop(0, foco ? C.ambar : C.luz); g.addColorStop(1, 'transparent');
        c.fillStyle = g; c.beginPath(); c.moveTo(x - 6, 26); c.lineTo(x + 6, 26); c.lineTo(x + paso * 0.5, y); c.lineTo(x - paso * 0.5, y); c.fill(); c.globalAlpha = 1;
        c.fillStyle = C.viga; c.fillRect(x - 0.8, 18, 1.6, 7); caja(c, x - 7, 23, 14, 4, 2, on ? C.luz : '#5d6b72');
      });
      caja(c, -4, y, W + 8, 8, 3, '#3a4a54');                // cinta
      c.fillStyle = '#5d717d'; const o = marcha ? (T * 34) % 12 : 0;
      for (let x = -12 + o; x < W; x += 12) c.fillRect(x, y + 2, 5, 2);

      const hueco = Math.max(paso - 60 * s, 14), pw = 10.4 * Math.min(s, 1.15), ps = Math.min(s, 1.15);
      for (const p of piezas) {
        const a = p.i < 0 ? -10 : cx(p.i), b = p.i + 1 < est.length ? cx(p.i + 1) - 30 * s - 4 : W + 12;
        pintaPieza(a + (b - a) * p.k, y, ps);
      }
      est.forEach((e, i) => {
        const x = cx(i), trabajando = marcha && !e.rota && e.sirve.length > 0;
        const f = trabajando ? Math.max(...e.sirve) : -1;
        const extra = Math.min(e.m - 1, 3);
        for (let k = extra; k >= 0; k--) {                  // las máquinas repetidas, detrás
          c.save(); c.translate(x + k * 5 * s, y - k * 7 * s); c.scale(s * (1 - k * 0.04), s * (1 - k * 0.04));
          c.globalAlpha = k ? 0.62 - k * 0.1 : 1;
          MAQ[e.k](c, k < e.sirve.length || k === 0 ? f : -1, T + k, e.p);
          c.restore();
        }
        const lx = x - 23 * s, ly = y - 76 * s - 9;          // baliza
        c.fillStyle = C.acero3; c.fillRect(lx - 1, ly + 3, 2, 8);
        const luz = !marcha ? '#5d6b72' : e.rota ? C.rojo : trabajando ? C.verde : C.ambar;
        if (marcha) { c.globalAlpha = 0.3; circ(c, lx, ly, 8, luz); c.globalAlpha = 1; }
        circ(c, lx, ly, 4, luz);
        const sitio = i ? hueco : hueco / 2, cabe = Math.max(1, Math.floor(sitio / pw)), tope = cabe * 4;   // cola
        for (let q = 0; q < Math.min(e.cola, tope); q++) pintaPieza(x - 30 * s - 5 * ps - (q % cabe) * pw, y - Math.floor(q / cabe) * 9.6 * ps, ps);
        c.font = "800 12px 'Barlow Condensed', sans-serif"; c.textAlign = 'center';
        if (e.cola > tope) { const tx = Math.max(17, x - 30 * s - sitio / 2); caja(c, tx - 14, y - 58 * ps, 28, 16, 8, C.rojo); c.fillStyle = '#fff'; c.fillText('+' + (e.cola - tope), tx, y - 58 * ps + 12); }
        if (e.rota) { caja(c, x - 25, y - 50 * s, 50, 17, 4, C.rojo); c.fillStyle = '#fff'; c.fillText('PARADA', x, y - 50 * s + 13); }
      });
      if (señalado >= 0) {
        const x = cx(señalado), b = quieto ? 0 : Math.sin(T * 5) * 3, yy = Math.max(30, y - 76 * s - 30) + b;
        c.font = "800 13px 'Barlow Condensed', sans-serif"; c.textAlign = 'center';
        const t = op.rotulo || 'CUELLO', w = c.measureText(t).width + 16;
        caja(c, x - w / 2, yy - 9, w, 19, 5, C.ambar); c.fillStyle = C.ambar; c.beginPath(); c.moveTo(x - 6, yy + 9); c.lineTo(x + 6, yy + 9); c.lineTo(x, yy + 16); c.fill();
        c.fillStyle = '#231a07'; c.fillText(t, x, yy + 5);
      }
      if (marcha && !op.demo) {
        c.font = "700 12px 'Barlow Condensed', sans-serif"; c.textAlign = 'right';
        const t = `${hechas} terminadas`, w = c.measureText(t).width + 14; caja(c, W - w - 6, 30, w, 18, 9, '#0c1216cc'); c.fillStyle = '#fff'; c.fillText(t, W - 13, 43);
      }
    }

    function ajusta() {
      const r = lienzo.getBoundingClientRect(); if (!r.width) return;
      const d = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; lienzo.width = W * d; lienzo.height = H * d; pintaFondo(); pinta();
    }
    function cuadro(ahora) {
      if (!viva || !lienzo.isConnected) { obs.disconnect(); return; }
      const dt = Math.min((ahora - previo) / 1000 || 0, 0.05); previo = ahora;
      if (W) { paso(dt); pinta(); }
      raf = requestAnimationFrame(cuadro);
    }
    function fijo(seg) { for (let k = 0; k < seg * 30; k++) paso(1 / 30); if (W) pinta(); }

    prepara(op.estaciones, op.cuello ?? -1);
    const obs = new ResizeObserver(ajusta); obs.observe(lienzo);
    ajusta();
    if (op.demo) { marcha = true; for (let k = 0; k < 200; k++) paso(1 / 30); }
    if (!quieto) raf = requestAnimationFrame(cuadro); else if (op.demo) fijo(1);
    if (document.fonts) document.fonts.ready.then(() => viva && W && pinta());

    return {
      arranca(i, estaciones) {      // pone la línea en marcha y señala el cuello
        if (estaciones) prepara(estaciones, i);
        marcha = true; señalado = i; est[i].cola = 6;   // ya lleva un rato en marcha: hay cola hecha
        for (let k = 0; k < 40; k++) paso(1 / 30);
        if (quieto) fijo(9);
      },
      fin() { viva = false; cancelAnimationFrame(raf); obs.disconnect(); }
    };
  }
  return { crear, KINDS: Object.keys(MAQ) };
})();
