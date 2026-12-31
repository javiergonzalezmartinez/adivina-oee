/* Motor de «Adivina el OEE». No toca la pantalla: se puede ejecutar en Node.
   Resuelve las cuentas de cada escenario, arma las opciones, puntúa y decide el nivel. */
const Motor = (() => {
  'use strict';
  const D = typeof Datos !== 'undefined' ? Datos : require('./datos.js');
  const { ESCENARIOS } = D;

  const RONDAS = 12;
  const NIVELES = [
    { p: 0, nombre: 'Operario de turno' },
    { p: 300, nombre: 'Encargado de línea' },
    { p: 700, nombre: 'Técnico de procesos' },
    { p: 1200, nombre: 'Jefe de producción' },
    { p: 1800, nombre: 'Jefe de planta' }
  ];
  const BASE = 100;          // puntos por acierto
  const RACHA_PUNTOS = 25;   // extra por acierto seguido
  const RACHA_TOPE = 6;      // a partir de aquí el extra ya no sube

  function nf(x, d = 1) { return x.toFixed(d).replace('.', ','); }
  function pct(x) { return nf(x * 100, 1) + ' %'; }
  function nfx(x, d = 1) { return nf(x, d).replace(/,0$/, ''); }

  function barajar(v, rnd = Math.random) {
    const a = v.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* Capacidad por estación: piezas/hora contando máquinas y paradas. */
  function capacidades(esc) {
    return esc.linea.map(e => {
      const bruto = 60 * e.m / e.min;
      return { ...e, bruto, cap: bruto * (1 - (e.parada || 0)) };
    });
  }

  function tresDistintos(correcta, candidatos) {
    const vistos = [correcta];
    for (const c of candidatos) {
      if (vistos.length >= 4) break;
      if (!vistos.some(v => Math.abs(v - c) < 1e-9)) vistos.push(c);
    }
    return vistos;
  }

  /* Devuelve { opciones:[{t, ok}], cuenta, tabla } para un escenario. */
  function preparar(esc, rnd = Math.random) {
    if (esc.tipo === 'cuello' || esc.tipo === 'cuello-efectivo') {
      const est = capacidades(esc);
      const lento = est.reduce((a, b) => (b.cap < a.cap ? b : a));
      const filas = est.map(e => {
        const base = `${e.n}: ${e.m} × 60 ÷ ${nf(e.min, 1)} = ${nf(e.bruto, 1)}/h`;
        return esc.tipo === 'cuello-efectivo' && e.parada
          ? `${base} → con ${Math.round(e.parada * 100)} % parado, ${nf(e.cap, 1)}/h`
          : base;
      });
      const cuenta = filas.join('\n') +
        `\n\nEl más lento manda: la línea no pasa de ${nf(lento.cap, 1)} piezas/h.` +
        (esc.nota ? '\n\n' + esc.nota : '');
      return {
        opciones: barajar(est.map(e => ({ t: e.n, ok: e.n === lento.n })), rnd),
        cuenta,
        tabla: est.map(e => ({ n: e.n, cap: nf(e.cap, 1), cuello: e.n === lento.n }))
      };
    }

    if (esc.tipo === 'capacidad') {
      const est = capacidades(esc);
      const caps = est.map(e => e.cap);
      const lento = Math.min(...caps);
      const unidad = esc.unidad || 'piezas/h';
      const horas = esc.horas_dia || 1;
      const valor = lento * horas;
      const etiqueta = horas > 1 ? 'piezas/día' : unidad;
      const candidatos = [
        Math.max(...caps) * horas,
        caps.reduce((a, b) => a + b, 0) * horas,
        caps.slice().sort((a, b) => a - b)[1] * horas,
        lento * 8,
        lento * 24
      ];
      const valores = tresDistintos(valor, candidatos);
      const filas = est.map(e => `${e.n}: ${e.m} × 60 ÷ ${nf(e.min, 1)} = ${nf(e.cap, 1)}/h`);
      const cuenta = filas.join('\n') +
        `\n\nEl cuello va a ${nf(lento, 1)}/h` +
        (horas > 1 ? ` × ${horas} h = ${nf(valor, 0)} al día.` : `: la planta no pasa de ahí.`) +
        (esc.nota ? '\n\n' + esc.nota : '');
      return {
        opciones: barajar(valores.map(v => ({
          t: `${nf(v, horas > 1 ? 0 : 1)} ${etiqueta}`, ok: Math.abs(v - valor) < 1e-9
        })), rnd),
        cuenta,
        tabla: est.map(e => ({ n: e.n, cap: nf(e.cap, 1), cuello: Math.abs(e.cap - lento) < 1e-9 }))
      };
    }

    if (esc.tipo === 'oee' || esc.tipo === 'factor') {
      const corre = esc.turno - esc.averia - esc.cambio;
      const A = corre / esc.turno;
      const P = (esc.ciclo * esc.piezas) / corre;
      const Q = (esc.piezas - esc.rechazadas) / esc.piezas;
      const OEE = A * P * Q;
      const cuenta = `Turno ${nf(esc.turno, 0)} min − ${nf(esc.averia, 0)} de averías − ${nf(esc.cambio, 0)} de cambios = ${nf(corre, 0)} min funcionando.\n` +
        `A = ${nf(corre, 0)} ÷ ${nf(esc.turno, 0)} = ${pct(A)}\n` +
        `P = (${nf(esc.ciclo, 1)} × ${nf(esc.piezas, 0)}) ÷ ${nf(corre, 0)} = ${pct(P)}\n` +
        `Q = ${nf(esc.piezas - esc.rechazadas, 0)} ÷ ${nf(esc.piezas, 0)} = ${pct(Q)}\n` +
        `OEE = ${nf(A, 3)} × ${nf(P, 3)} × ${nf(Q, 3)} = ${pct(OEE)}`;
      if (esc.tipo === 'oee') {
        const valores = tresDistintos(OEE, [A * P, P * Q, A * Q, A, P]);
        return {
          opciones: barajar(valores.map(v => ({ t: pct(v), ok: Math.abs(v - OEE) < 1e-9 })), rnd),
          cuenta,
          factores: { A, P, Q, OEE }
        };
      }
      const f = [['Disponibilidad', A], ['Rendimiento', P], ['Calidad', Q]].sort((x, y) => x[1] - y[1]);
      return {
        opciones: barajar(f.map(([n, v]) => ({ t: n, ok: n === f[0][0], v })), rnd),
        cuenta: cuenta + `\n\nEl más flojo es ${f[0][0].toLowerCase()}: ${pct(f[0][1])}, frente a ${pct(f[1][1])} y ${pct(f[2][1])}.`,
        factores: { A, P, Q, OEE }
      };
    }

    if (esc.tipo === 'little') {
      const lam = esc.entran;
      if (esc.objetivo_dias) {
        const valor = lam * esc.objetivo_dias;
        const candidatos = [esc.dentro, lam, esc.dentro / 2, esc.dentro + lam];
        const valores = tresDistintos(valor, candidatos);
        return {
          opciones: barajar(valores.map(v => ({ t: `${nf(v, 0)} lotes`, ok: Math.abs(v - valor) < 1e-9 })), rnd),
          cuenta: `Little: L = λ × W.\nCon ${nf(lam, 0)} lotes/día y ${nf(esc.objetivo_dias, 0)} días de plazo: L = ${nf(lam, 0)} × ${nf(esc.objetivo_dias, 0)} = ${nf(valor, 0)} lotes dentro.\nHoy hay ${nf(esc.dentro, 0)}: el plazo actual es ${nfx(esc.dentro / lam, 1)} días.`,
          little: { L: esc.dentro, lam, W: esc.dentro / lam }
        };
      }
      const W = esc.dentro / lam;
      const valores = tresDistintos(W, [esc.dentro, lam, esc.dentro + lam, W * 2]);
      return {
        opciones: barajar(valores.map(v => ({ t: `${nfx(v, 1)} días`, ok: Math.abs(v - W) < 1e-9 })), rnd),
        cuenta: `Little: L = λ × W.\n${nf(esc.dentro, 0)} lotes dentro = ${nf(lam, 0)} lotes/día × W → W = ${nf(esc.dentro, 0)} ÷ ${nf(lam, 0)} = ${nfx(W, 1)} días.`,
        little: { L: esc.dentro, lam, W }
      };
    }

    /* mejora y mito: opciones y cuenta escritas en los datos */
    return {
      opciones: barajar(esc.opciones.map(o => ({ t: o.t, ok: !!o.ok })), rnd),
      cuenta: esc.cuenta
    };
  }

  /* Fichas de datos que se enseñan en la ronda (las de OEE salen de los números). */
  function fichas(esc) {
    if (esc.tipo === 'oee' || esc.tipo === 'factor') {
      return [
        { k: 'Turno', v: nf(esc.turno, 0) + ' min' },
        { k: 'Averías', v: nf(esc.averia, 0) + ' min' },
        { k: 'Cambios', v: nf(esc.cambio, 0) + ' min' },
        { k: 'Ciclo ideal', v: nf(esc.ciclo, 1) + ' min/pieza' },
        { k: 'Piezas hechas', v: nf(esc.piezas, 0) },
        { k: 'Rechazadas', v: nf(esc.rechazadas, 0) }
      ];
    }
    return esc.datos || [];
  }

  function nuevoTurno(rnd = Math.random) {
    const porNivel = [1, 2, 3].map(d =>
      barajar(ESCENARIOS.filter(e => e.dificultad === d), rnd).slice(0, RONDAS / 3)
    );
    const cola = porNivel[0].concat(porNivel[1], porNivel[2]);
    return {
      cola,
      preparadas: cola.map(e => preparar(e, rnd)),
      i: 0, puntos: 0, racha: 0, mejorRacha: 0, aciertos: 0, fallos: []
    };
  }

  function actual(t) { return t.cola[t.i] || null; }
  function prep(t) { return t.preparadas[t.i] || null; }

  function responder(t, idx) {
    const esc = actual(t), pr = prep(t);
    if (!esc || !pr) return null;
    const ok = !!(pr.opciones[idx] && pr.opciones[idx].ok);
    let ganados = 0;
    if (ok) {
      ganados = BASE + Math.min(t.racha, RACHA_TOPE) * RACHA_PUNTOS;
      t.puntos += ganados;
      t.racha += 1;
      t.aciertos += 1;
      if (t.racha > t.mejorRacha) t.mejorRacha = t.racha;
    } else {
      t.racha = 0;
      const buena = pr.opciones.find(o => o.ok);
      t.fallos.push({ titulo: esc.titulo, correcta: buena ? buena.t : '' });
    }
    return { ok, ganados, correcta: pr.opciones.findIndex(o => o.ok) };
  }

  function siguiente(t) { if (t.i < t.cola.length) t.i += 1; return t.i < t.cola.length; }
  function terminado(t) { return t.i >= t.cola.length; }

  function nivel(puntos) {
    let n = NIVELES[0];
    for (const x of NIVELES) if (puntos >= x.p) n = x;
    return n;
  }
  function siguienteNivel(puntos) {
    return NIVELES.find(x => x.p > puntos) || null;
  }

  return {
    RONDAS, NIVELES, preparar, nuevoTurno, actual, prep, responder, siguiente, terminado,
    nivel, siguienteNivel, capacidades, fichas, barajar, nf, nfx, pct
  };
})();
if (typeof module !== 'undefined') module.exports = Motor;
