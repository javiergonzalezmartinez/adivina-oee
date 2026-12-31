/* Pruebas del motor. Se ejecutan con: node --test tests/motor.test.js */
const test = require('node:test');
const assert = require('node:assert');
const Motor = require('../js/motor.js');
const Datos = require('../js/datos.js');
const Carnet = require('../js/carnet.js');

const ESC = Datos.ESCENARIOS;
const rndFijo = Motor.azar;
const buena = p => p.opciones.findIndex(o => o.ok);
const acierta = t => { const p = Motor.prep(t); return Motor.responder(t, p.formato === 'dial' ? p.valor : buena(p), 10); };
const falla = t => { const p = Motor.prep(t); return Motor.responder(t, p.formato === 'dial' ? (p.valor > 50 ? 0 : 100) : p.opciones.findIndex(o => !o.ok), 10); };

/* 150 de cada tipo y dificultad que el juego puede generar */
const GENERADAS = [];
for (const d of [1, 2, 3]) for (const tipo of Motor.GENERABLES[d].concat('ojo')) {
  for (let s = 0; s < 150; s++) GENERADAS.push(Motor.generar(tipo, d, rndFijo(s * 31 + d)));
}
const TODAS = ESC.concat(GENERADAS);
const NUM = { cuello: 4, 'cuello-efectivo': 4, capacidad: 4, refuerzo: 4, oee: 4, factor: 3, perdida: 4, inverso: 4, duelo: 2, little: 4, takt: 4, mejora: 4, mito: 4, verdad: 2, ojo: 0 };

test('cada pregunta tiene sus opciones, una sola correcta, y cada error su porqué', () => {
  TODAS.forEach((e, n) => {
    const p = Motor.preparar(e, rndFijo(n)), id = e.id || `${e.tipo} generada ${n}`;
    assert.equal(p.opciones.length, NUM[e.tipo], id + ': número de opciones');
    assert.ok(p.cierre.length > 20, id + ': cierre');
    assert.ok(e.moraleja && e.pregunta && e.enunciado && e.titulo, id + ': textos');
    assert.ok(Datos.GENTE[e.quien], id + ': quién habla');
    assert.ok(p.pista, id + ': pista');
    if (p.formato === 'dial') { assert.ok(p.valor > 0 && p.valor < 100); return; }
    assert.equal(p.opciones.filter(o => o.ok).length, 1, id + ': una correcta');
    assert.equal(new Set(p.opciones.map(o => o.t)).size, p.opciones.length, id + ': opciones repetidas');
    for (const o of p.opciones) if (!o.ok) assert.ok(o.porque, id + ': falta el porqué de ' + o.t);
    const texto = JSON.stringify([p, Motor.fichas(e)]);
    assert.ok(!/NaN|undefined|Infinity/.test(texto), id + ': ' + texto);
  });
});

test('los identificadores no se repiten y la respuesta es la que dice el escenario', () => {
  assert.equal(new Set(ESC.map(e => e.id)).size, ESC.length);
  for (const e of ESC.filter(x => x.esperado)) {
    const p = Motor.preparar(e, rndFijo(3));
    assert.equal(p.opciones[buena(p)].t, e.esperado, e.id);
  }
});

test('cuello: manda la estación que menos saca, recalculado por fuera y sin empates', () => {
  for (const e of TODAS.filter(x => x.tipo === 'cuello' || x.tipo === 'cuello-efectivo')) {
    const caps = e.linea.map(x => 60 * x.m / x.min * (1 - (x.parada || 0)));
    const min = Math.min(...caps), p = Motor.preparar(e);
    assert.equal(p.opciones[buena(p)].t, e.linea[caps.indexOf(min)].n);
    assert.ok(caps.filter(c => c < min * 1.04).length === 1, 'empate dudoso');
  }
});

test('cuello con paradas: el papel y el taller señalan a sitios distintos', () => {
  for (const e of TODAS.filter(x => x.tipo === 'cuello-efectivo')) {
    const caps = Motor.capacidades(e);
    const papel = caps.reduce((a, b) => (b.bruto < a.bruto ? b : a)), taller = caps.reduce((a, b) => (b.cap < a.cap ? b : a));
    assert.notEqual(papel.n, taller.n);
  }
});

test('capacidad y refuerzo: el techo es el cuello, también después de reforzarlo', () => {
  for (const e of TODAS.filter(x => x.tipo === 'capacidad' || x.tipo === 'refuerzo')) {
    const l = e.linea.map(x => ({ ...x })), cap = () => l.map(x => 60 * x.m / x.min);
    if (e.tipo === 'refuerzo') l[cap().indexOf(Math.min(...cap()))].m += 1;
    const p = Motor.preparar(e);
    assert.ok(Math.abs(p.opciones[buena(p)].v - Math.min(...cap()) * (e.horas_dia || 1)) < 1e-9);
  }
});

test('OEE: A × P × Q es lo mismo que piezas buenas × ciclo ÷ turno, y el turno cuadra en minutos', () => {
  for (const e of TODAS.filter(x => ['oee', 'factor', 'ojo', 'perdida'].includes(x.tipo))) {
    const p = Motor.parte(e);
    assert.ok(Math.abs(p.OEE - e.ciclo * (e.piezas - e.rechazadas) / e.turno) < 1e-9);
    assert.ok(Math.abs(p.averia + p.cambio + p.ritmo + p.rechazo + p.buenas - e.turno) < 1e-9);
    assert.ok(p.ritmo >= 0, 'el rendimiento no pasa del 100 %');
    const q = Motor.preparar(e);
    if (e.tipo === 'oee') assert.equal(q.opciones[buena(q)].t, Motor.pct(p.OEE));
    if (e.tipo === 'ojo') assert.ok(Math.abs(q.valor - p.OEE * 100) < 1e-9);
    if (e.tipo === 'factor') assert.equal(q.opciones[buena(q)].v, Math.min(p.A, p.P, p.Q));
    if (e.tipo === 'perdida') assert.equal(q.opciones[buena(q)].v, Math.max(p.averia, p.cambio, p.ritmo, p.rechazo));
  }
});

test('duelo, inverso, Little y takt, recalculados por fuera', () => {
  for (const e of TODAS) {
    if (!['duelo', 'inverso', 'little', 'takt'].includes(e.tipo)) continue;
    const p = Motor.preparar(e), o = p.opciones[buena(p)];
    if (e.tipo === 'duelo') {
      const b = e.turnos.map(x => x.piezas - x.rechazadas);
      assert.equal(o.t, e.turnos[b[0] > b[1] ? 0 : 1].nombre);
      if (e.titulo === 'Mañana contra tarde') assert.ok(e.turnos[1].piezas > e.turnos[0].piezas, 'presume el de tarde');
    }
    if (e.tipo === 'inverso') assert.equal(o.t, Math.round(e.P * 100) + ' %');
    if (e.tipo === 'little') assert.ok(Math.abs(o.v - (e.objetivo_dias ? e.entran * e.objetivo_dias : e.dentro / e.entran)) < 1e-9);
    if (e.tipo === 'takt') assert.equal(o.t, Math.round((e.jornada - e.descanso) * 60 / e.demanda) + ' segundos');
  }
});

test('un turno son doce rondas, cuatro por dificultad, sin repetir tipo en el bloque y con la aguja al final', () => {
  for (let s = 0; s < 60; s++) {
    const t = Motor.nuevoTurno(rndFijo(s));
    assert.equal(t.cola.length, 12);
    for (const b of [0, 1, 2]) {
      const bloque = t.cola.slice(b * 4, b * 4 + 4);
      assert.ok(bloque.every(e => e.dificultad === b + 1));
      assert.equal(new Set(bloque.map(e => e.tipo)).size, 4);
      assert.equal(bloque[3].tipo, 'ojo');
    }
    const ids = t.cola.map(e => e.id).filter(Boolean);
    assert.equal(new Set(ids).size, ids.length);
  }
});

test('las preguntas ya vistas no vuelven mientras queden nuevas', () => {
  const vistos = ESC.filter(e => e.tipo !== 'verdad').map(e => e.id);
  for (let s = 0; s < 40; s++) {
    for (const e of Motor.nuevoTurno(rndFijo(s), vistos).cola) {
      if (e.id && !['mejora', 'mito'].includes(e.tipo)) assert.equal(e.tipo, 'verdad', e.id);
    }
  }
});

test('el parte del día es el mismo para todos y cambia cada día', () => {
  const a = JSON.stringify(Motor.turnoDiario(5).cola);
  assert.equal(a, JSON.stringify(Motor.turnoDiario(5).cola));
  assert.notEqual(a, JSON.stringify(Motor.turnoDiario(6).cola));
  assert.equal(Motor.turnoDiario(5).cola.length, Motor.RONDAS_DIA);
  assert.equal(Motor.numeroDia(new Date(2026, 11, 31, 23, 59)), 1);
  assert.equal(Motor.numeroDia(new Date(2027, 0, 1, 0, 1)), 2);
  assert.equal(Motor.numeroDia(new Date(2027, 6, 1, 0, 1)), 183);   // con el cambio de hora por medio
  for (let n = 1; n < 400; n++) Motor.turnoDiario(n);
});

test('entrenar un tema solo saca preguntas de ese tema', () => {
  for (const tema of Object.keys(Motor.TEMAS)) for (let s = 0; s < 20; s++) {
    const t = Motor.turnoTema(tema, rndFijo(s));
    assert.equal(t.cola.length, Motor.RONDAS_TEMA);
    assert.ok(t.cola.every(e => Motor.TIPOS[e.tipo].tema === tema));
  }
});

test('sin parar acaba con la tercera avería y no antes', () => {
  const t = Motor.sinParar(rndFijo(4));
  for (let k = 0; k < 30; k++) { acierta(t); assert.ok(Motor.siguiente(t)); }
  for (let k = 0; k < 2; k++) { falla(t); assert.ok(Motor.siguiente(t)); }
  falla(t);
  assert.equal(Motor.siguiente(t), false);
  assert.ok(Motor.terminado(t));
  assert.equal(t.historia.length, 33);
});

test('puntos: racha con tope, pista a mitad de precio y aguja por cercanía', () => {
  const t = Motor.nuevoTurno(rndFijo(23));
  assert.equal(acierta(t).ganados, 100); Motor.siguiente(t);
  assert.equal(acierta(t).ganados, 125); Motor.siguiente(t);
  assert.ok(Motor.pedirPista(t)); Motor.pedirPista(t);
  assert.equal(t.pistas, 1);
  assert.equal(acierta(t).ganados, 75); Motor.siguiente(t);
  const v = Motor.prep(t).valor;
  const casi = Motor.responder(t, v > 50 ? v - 8 : v + 8, 10);
  assert.equal(casi.nota, 'casi'); assert.equal(casi.ganados, 40); assert.equal(t.racha, 3);
  Motor.siguiente(t);
  assert.equal(falla(t).ganados, 0); assert.equal(t.racha, 0);
  t.racha = 50; Motor.siguiente(t);
  assert.equal(acierta(t).ganados, 100 + 6 * 25);
});

test('tu OEE: perfecto da 100 %, y pistas, tiempo y fallos restan cada uno en su factor', () => {
  const juega = (seg, fallos, pistas) => {
    const t = Motor.nuevoTurno(rndFijo(31));
    for (let k = 0; k < 12; k++) {
      if (k < pistas) Motor.pedirPista(t);
      const p = Motor.prep(t);
      const r = k < fallos ? (p.formato === 'dial' ? (p.valor > 50 ? 0 : 100) : p.opciones.findIndex(o => !o.ok)) : (p.formato === 'dial' ? p.valor : buena(p));
      Motor.responder(t, r, seg);
      Motor.siguiente(t);
    }
    assert.ok(Motor.terminado(t));
    return Motor.oeePropio(t);
  };
  assert.equal(juega(10, 0, 0).OEE, 1);
  const f = juega(10, 3, 0); assert.equal(f.Q, 0.75); assert.equal(f.A, 1);
  const p = juega(10, 0, 3); assert.equal(p.A, 120 / 180); assert.equal(p.Q, 1);
  assert.ok(juega(100, 0, 0).P < 1);
  assert.ok(juega(1e6, 0, 0).P >= 0.25, 'dejar la pestaña abierta no lo deja a cero');
});

test('carnet: suma, sube de nivel, da medallas una vez y no repite el parte del día', () => {
  const c = Carnet.nuevo(), t = Motor.nuevoTurno(rndFijo(2));
  while (!Motor.terminado(t)) { acierta(t); Motor.siguiente(t); }
  const r = Carnet.anotar(c, t);
  assert.equal(c.aciertos, 12); assert.equal(c.puntos, t.puntos);
  assert.equal(r.subida, 'Encargado de línea');
  assert.ok(['primer', 'pleno', 'racha', 'mundial', 'clavado', 'solo'].every(id => c.medallas.includes(id)));
  assert.ok(!Carnet.anotar(c, t).medallas.some(m => m.id === 'primer'));
  for (const n of [3, 4, 6]) {
    const d = Motor.turnoDiario(n);
    while (!Motor.terminado(d)) { acierta(d); Motor.siguiente(d); }
    Carnet.anotar(c, d);
    const antes = c.puntos; Carnet.anotar(c, d); assert.equal(c.puntos, antes);
    assert.equal(c.rachaDia, { 3: 1, 4: 2, 6: 1 }[n]);
  }
  assert.equal(Carnet.rachaViva(c, 7), 1); assert.equal(Carnet.rachaViva(c, 8), 0);
});

test('números en español', () => {
  assert.equal(Motor.nf(1234.5), '1234,5'); assert.equal(Motor.nf(12345, 0), '12.345');
  assert.equal(Motor.nfx(2), '2'); assert.equal(Motor.nfx(10, 0), '10'); assert.equal(Motor.pct(0.75), '75,0 %');
  assert.equal(Motor.nivel(0).nombre, 'Operario de turno');
  assert.equal(Motor.siguienteNivel(1e9), null);
});
