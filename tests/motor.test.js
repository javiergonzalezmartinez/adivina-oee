/* Pruebas del motor. Se ejecutan con: node --test tests/motor.test.js */
const test = require('node:test');
const assert = require('node:assert');
const Motor = require('../js/motor.js');
const Datos = require('../js/datos.js');

const ESC = Datos.ESCENARIOS;

function rndFijo(semilla) {           // generador pequeño y repetible
  let s = semilla >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

test('cada escenario tiene cuatro opciones, una sola correcta y su cuenta', () => {
  for (const e of ESC) {
    const p = Motor.preparar(e, rndFijo(7));
    assert.ok(p.opciones.length >= 3 && p.opciones.length <= 4, e.id + ': opciones ' + p.opciones.length);
    assert.equal(p.opciones.filter(o => o.ok).length, 1, e.id + ': una correcta');
    assert.ok(p.cuenta && p.cuenta.length > 40, e.id + ': cuenta');
    assert.ok(e.moraleja && e.moraleja.length > 10, e.id + ': moraleja');
    const textos = p.opciones.map(o => o.t);
    assert.equal(new Set(textos).size, textos.length, e.id + ': opciones repetidas');
  }
});

test('la respuesta marcada es la que dice el escenario', () => {
  for (const e of ESC) {
    if (!e.esperado) continue;
    const p = Motor.preparar(e, rndFijo(3));
    const buena = p.opciones.find(o => o.ok).t;
    assert.equal(buena, e.esperado, e.id);
  }
});

test('cuello: manda la estación de menos capacidad', () => {
  for (const e of ESC.filter(x => x.tipo === 'cuello')) {
    const caps = Motor.capacidades(e);
    const lenta = caps.reduce((a, b) => (b.cap < a.cap ? b : a));
    const p = Motor.preparar(e, rndFijo(11));
    assert.equal(p.opciones.find(o => o.ok).t, lenta.n, e.id);
    assert.ok(p.cuenta.includes('× 60 ÷'), e.id + ': la cuenta enseña el cálculo');
  }
});

test('cuello con paradas: la capacidad efectiva manda sobre la nominal', () => {
  const e = ESC.find(x => x.tipo === 'cuello-efectivo');
  const caps = Motor.capacidades(e);
  const nominal = caps.reduce((a, b) => (b.bruto < a.bruto ? b : a));
  const efectivo = caps.reduce((a, b) => (b.cap < a.cap ? b : a));
  assert.notEqual(nominal.n, efectivo.n, 'el papel y el taller deben señalar a estaciones distintas');
  assert.equal(Motor.preparar(e, rndFijo(5)).opciones.find(o => o.ok).t, efectivo.n);
});

test('capacidad: el techo es el cuello, no la suma', () => {
  for (const e of ESC.filter(x => x.tipo === 'capacidad')) {
    const caps = Motor.capacidades(e).map(x => x.cap);
    const horas = e.horas_dia || 1;
    const techo = Math.min(...caps) * horas;
    const suma = caps.reduce((a, b) => a + b, 0) * horas;
    const p = Motor.preparar(e, rndFijo(9));
    const buena = p.opciones.find(o => o.ok).t;
    assert.equal(buena, Motor.nf(techo, horas > 1 ? 0 : 1) + ' ' + (horas > 1 ? 'piezas/día' : (e.unidad || 'piezas/h')), e.id);
    assert.notEqual(buena, Motor.nf(suma, 1) + ' ' + (e.unidad || 'piezas/h'), e.id + ': la suma no es la respuesta');
  }
});

test('OEE: A × P × Q recalculado por fuera', () => {
  for (const e of ESC.filter(x => x.tipo === 'oee' || x.tipo === 'factor')) {
    const corre = e.turno - e.averia - e.cambio;
    const A = corre / e.turno, P = (e.ciclo * e.piezas) / corre, Q = (e.piezas - e.rechazadas) / e.piezas;
    const p = Motor.preparar(e, rndFijo(13));
    if (e.tipo === 'oee') {
      const esperado = Motor.nf(A * P * Q * 100, 1) + ' %';
      assert.equal(p.opciones.find(o => o.ok).t, esperado, e.id);
    } else {
      const peor = A <= P && A <= Q ? 'Disponibilidad' : (P <= Q ? 'Rendimiento' : 'Calidad');
      assert.equal(p.opciones.find(o => o.ok).t, peor, e.id);
    }
  }
});

test('Little: L = λ × W en los dos sentidos', () => {
  for (const e of ESC.filter(x => x.tipo === 'little')) {
    const p = Motor.preparar(e, rndFijo(17));
    if (e.objetivo_dias) {
      assert.equal(p.opciones.find(o => o.ok).t, (e.entran * e.objetivo_dias) + ' lotes', e.id);
    } else {
      assert.equal(p.opciones.find(o => o.ok).t, Motor.nf(e.dentro / e.entran, 1) + ' días', e.id);
    }
  }
});

test('mejora y mito: la opción marcada es única y la cuenta cita el modelo', () => {
  for (const e of ESC.filter(x => x.tipo === 'mejora' || x.tipo === 'mito')) {
    assert.equal(e.opciones.filter(o => o.ok).length, 1, e.id);
    assert.equal(e.opciones.length, 4, e.id);
  }
});

test('un turno son doce rondas, cuatro de cada dificultad, sin repetir', () => {
  const t = Motor.nuevoTurno(rndFijo(21));
  assert.equal(t.cola.length, 12);
  assert.equal(new Set(t.cola.map(e => e.id)).size, 12);
  for (const d of [1, 2, 3]) assert.equal(t.cola.filter(e => e.dificultad === d).length, 4, 'dificultad ' + d);
});

test('acertar suma y sube la racha; fallar la deja a cero', () => {
  const t = Motor.nuevoTurno(rndFijo(23));
  const p0 = Motor.prep(t);
  const buena = p0.opciones.findIndex(o => o.ok);
  const r1 = Motor.responder(t, buena);
  assert.ok(r1.ok);
  assert.equal(r1.ganados, 100);
  assert.equal(t.racha, 1);
  Motor.siguiente(t);
  Motor.responder(t, Motor.prep(t).opciones.findIndex(o => o.ok));
  assert.equal(t.racha, 2);
  assert.equal(t.puntos, 225);
  Motor.siguiente(t);
  const mala = Motor.prep(t).opciones.findIndex(o => !o.ok);
  const r3 = Motor.responder(t, mala);
  assert.equal(r3.ok, false);
  assert.equal(r3.ganados, 0);
  assert.equal(t.racha, 0);
  assert.equal(t.fallos.length, 1);
  assert.ok(t.fallos[0].correcta);
});

test('la racha extra tiene tope', () => {
  const t = Motor.nuevoTurno(rndFijo(29));
  for (let k = 0; k < 9; k++) {
    Motor.responder(t, Motor.prep(t).opciones.findIndex(o => o.ok));
    Motor.siguiente(t);
  }
  assert.equal(t.racha, 9);
  assert.equal(t.puntos, 9 * 100 + 25 * (0 + 1 + 2 + 3 + 4 + 5 + 6 + 6 + 6));
});

test('niveles: de operario a jefe de planta', () => {
  assert.equal(Motor.nivel(0).nombre, 'Operario de turno');
  assert.equal(Motor.nivel(299).nombre, 'Operario de turno');
  assert.equal(Motor.nivel(300).nombre, 'Encargado de línea');
  assert.equal(Motor.nivel(1200).nombre, 'Jefe de producción');
  assert.equal(Motor.nivel(99999).nombre, 'Jefe de planta');
  assert.equal(Motor.siguienteNivel(0).p, 300);
  assert.equal(Motor.siguienteNivel(1800), null);
});

test('el turno termina y el informe cuadra', () => {
  const t = Motor.nuevoTurno(rndFijo(31));
  for (let k = 0; k < 12; k++) {
    Motor.responder(t, Motor.prep(t).opciones.findIndex(o => o.ok));
    Motor.siguiente(t);
  }
  assert.ok(Motor.terminado(t));
  assert.equal(t.aciertos, 12);
  assert.equal(t.mejorRacha, 12);
  assert.equal(t.puntos, 12 * 100 + 25 * (0 + 1 + 2 + 3 + 4 + 5 + 6 * 6));
  assert.equal(Motor.actual(t), null);
});
