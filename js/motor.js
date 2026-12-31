/* Motor de «Adivina el OEE». No toca la pantalla: se puede ejecutar en Node.
   Resuelve las cuentas de cada escenario, arma las opciones con el porqué de cada
   error, reparte los turnos, puntúa y calcula tu propio OEE. */
const Motor = (() => {
  'use strict';
  const D = typeof Datos !== 'undefined' ? Datos : require('./datos.js');
  const { ESCENARIOS } = D;

  const RONDAS = 12, RONDAS_DIA = 6, RONDAS_TEMA = 8, AVERIAS_MAX = 3;
  const NIVELES = [
    { p: 0, nombre: 'Operario de turno' },
    { p: 1500, nombre: 'Encargado de línea' },
    { p: 4500, nombre: 'Técnico de procesos' },
    { p: 10000, nombre: 'Jefe de producción' },
    { p: 20000, nombre: 'Jefe de planta' },
    { p: 40000, nombre: 'Leyenda del polígono' }
  ];
  const BASE = 100;          // puntos por acierto
  const RACHA_PUNTOS = 25;   // extra por acierto seguido
  const RACHA_TOPE = 6;      // a partir de aquí el extra ya no sube
  const PUNTOS_CASI = 40;    // aguja cerca, sin llegar a acierto
  const PUNTOS_CLAVADO = 50; // aguja clavada
  const PARADA_PISTA = 20;   // segundos de parada que cuesta una pista

  /* `s` es el ciclo ideal: los segundos en que un veterano responde. */
  const TIPOS = {
    cuello: { nombre: 'Cuello de botella', tema: 'linea', s: 35 },
    'cuello-efectivo': { nombre: 'Cuello con paradas', tema: 'linea', s: 45 },
    capacidad: { nombre: 'Capacidad', tema: 'linea', s: 40 },
    refuerzo: { nombre: 'Una máquina más', tema: 'linea', s: 50 },
    oee: { nombre: 'Calcular el OEE', tema: 'oee', s: 60 },
    ojo: { nombre: 'OEE a ojo', tema: 'oee', s: 35 },
    factor: { nombre: 'Factor flojo', tema: 'oee', s: 50 },
    perdida: { nombre: 'Minutos perdidos', tema: 'oee', s: 50 },
    inverso: { nombre: 'Falta un número', tema: 'oee', s: 50 },
    duelo: { nombre: 'Duelo de turnos', tema: 'oee', s: 45 },
    little: { nombre: 'Ley de Little', tema: 'plazo', s: 30 },
    takt: { nombre: 'Ritmo del cliente', tema: 'plazo', s: 40 },
    mejora: { nombre: 'Qué arreglar primero', tema: 'criterio', s: 40 },
    mito: { nombre: 'Lo que engaña', tema: 'criterio', s: 40 },
    verdad: { nombre: '¿Verdad o cuento?', tema: 'criterio', s: 18 }
  };
  const TEMAS = {
    linea: { nombre: 'Cuellos y capacidad', texto: 'Dónde se atasca y cuánto puede salir' },
    oee: { nombre: 'OEE y sus pérdidas', texto: 'Calcularlo, estimarlo y ver por dónde se va' },
    plazo: { nombre: 'Plazos y ritmo', texto: 'Ley de Little y takt time' },
    criterio: { nombre: 'Decidir en planta', texto: 'Qué arreglar primero y qué suena bien pero no es' }
  };

  /* ---------------- Números y azar ---------------- */
  function nf(x, d = 1) {
    const [e, f] = (Math.round(x * 10 ** d + (x < 0 ? -1e-6 : 1e-6)) / 10 ** d).toFixed(d).split('.');
    const miles = e.length > 4 ? e.replace(/\B(?=(\d{3})+$)/g, '.') : e;
    return f ? miles + ',' + f : miles;
  }
  function nfx(x, d = 1) { return nf(x, d).replace(/(,\d*?)0+$/, '$1').replace(/,$/, ''); }
  function pct(x) { return nf(x * 100, 1) + ' %'; }

  function azar(semilla) {   // mulberry32: mismo número, mismas preguntas
    let a = semilla >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function barajar(v, rnd = Math.random) {
    const a = v.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const una = (v, rnd) => v[Math.floor(rnd() * v.length)];
  const entre = (a, b, rnd) => a + (b - a) * rnd();

  /* ---------------- Cuentas ---------------- */
  /* Capacidad por estación: piezas/hora contando máquinas y paradas. */
  function capacidades(esc) {
    return esc.linea.map(e => {
      const bruto = 60 * e.m / e.min;
      return { ...e, bruto, cap: bruto * (1 - (e.parada || 0)) };
    });
  }
  const masLenta = est => est.reduce((a, b) => (b.cap < a.cap ? b : a));

  /* El turno repartido en minutos: cada pérdida y lo que queda como producto bueno. */
  function parte(e) {
    const corre = e.turno - e.averia - e.cambio;
    const A = corre / e.turno;
    const P = (e.ciclo * e.piezas) / corre;
    const Q = (e.piezas - e.rechazadas) / e.piezas;
    return {
      A, P, Q, OEE: A * P * Q, corre, turno: e.turno,
      averia: e.averia, cambio: e.cambio,
      ritmo: corre - e.ciclo * e.piezas,
      rechazo: e.ciclo * e.rechazadas,
      buenas: e.ciclo * (e.piezas - e.rechazadas)
    };
  }

  /* Una correcta y hasta tres errores típicos, bien separados entre sí. */
  function conErrores(correcta, errores, formato, hueco, rnd, total = 4) {
    const elegidas = [{ v: correcta, t: formato(correcta), ok: true }];
    for (const [v, porque] of errores) {
      if (elegidas.length >= total) break;
      if (!(v > 0) || !isFinite(v)) continue;
      const t = formato(v);
      if (elegidas.some(o => o.t === t || Math.abs(o.v - v) < hueco)) continue;
      elegidas.push({ v, t, ok: false, porque });
    }
    return barajar(elegidas, rnd);
  }

  function pasosParte(e, p) {
    return [
      { c: 'gris', k: 'En marcha', op: `${nf(e.turno, 0)} − ${nf(e.averia, 0)} − ${nf(e.cambio, 0)}`, r: `${nf(p.corre, 0)} min` },
      { c: 'disp', k: 'Disponibilidad', op: `${nf(p.corre, 0)} ÷ ${nf(e.turno, 0)}`, r: pct(p.A) },
      { c: 'rend', k: 'Rendimiento', op: `${nfx(e.ciclo, 2)} × ${nf(e.piezas, 0)} ÷ ${nf(p.corre, 0)}`, r: pct(p.P) },
      { c: 'cal', k: 'Calidad', op: `${nf(e.piezas - e.rechazadas, 0)} ÷ ${nf(e.piezas, 0)}`, r: pct(p.Q) },
      { c: 'total', k: 'OEE', op: 'los tres multiplicados', r: pct(p.OEE) }
    ];
  }
  const atajo = e => `Atajo de veterano: piezas buenas × ciclo ideal ÷ turno. ${nf(e.piezas - e.rechazadas, 0)} × ${nfx(e.ciclo, 2)} ÷ ${nf(e.turno, 0)} da lo mismo de un tirón.`;

  function pasosLinea(est, lento) {
    return est.map(e => ({
      c: e.n === lento.n ? 'manda' : 'gris', k: e.n,
      op: `${e.m} × 60 ÷ ${nf(e.min, 1)}` + (e.parada ? ` − ${Math.round(e.parada * 100)} % parada` : ''),
      r: `${nf(e.cap, 1)}/h`
    }));
  }

  /* Devuelve lo que hace falta para jugar y explicar un escenario:
     formato ('estacion' | 'opciones' | 'dial' | 'verdad'), opciones, pasos, cierre, pista y dibujo. */
  function preparar(esc, rnd = Math.random) {
    const e = esc;

    if (e.tipo === 'cuello' || e.tipo === 'cuello-efectivo') {
      const est = capacidades(e), lento = masLenta(est);
      const lentaPorPieza = est.reduce((a, b) => (b.min > a.min ? b : a));
      const nominal = est.reduce((a, b) => (b.bruto < a.bruto ? b : a));
      return {
        formato: 'estacion',
        opciones: est.map(x => ({
          t: x.n, ok: x.n === lento.n,
          porque: x.n === lento.n ? '' :
            e.tipo === 'cuello-efectivo' && x.n === nominal.n ? `Sobre el papel, sí. Pero con sus paradas, ${lento.n.toLowerCase()} baja de ${nf(lento.bruto, 1)} a ${nf(lento.cap, 1)} por hora.` :
            x.n === lentaPorPieza.n ? `Cada pieza tarda más ahí, pero con ${x.m} ${x.m === 1 ? 'máquina' : 'máquinas'} saca ${nf(x.cap, 1)} por hora.` :
            `Saca ${nf(x.cap, 1)} por hora. ${lento.n} se queda en ${nf(lento.cap, 1)}.`
        })),
        pasos: pasosLinea(est, lento),
        cierre: `La línea no pasa de ${nf(lento.cap, 1)} por hora.` + (e.nota ? '\n\n' + e.nota : ''),
        pista: e.pista || (e.tipo === 'cuello-efectivo'
          ? 'Piezas por hora = máquinas × 60 ÷ minutos. Luego quítale a cada una el tanto por ciento que está parada.'
          : 'Piezas por hora = máquinas × 60 ÷ minutos por pieza. Manda la que menos saca.'),
        estaciones: est, cuello: est.indexOf(lento)
      };
    }

    if (e.tipo === 'capacidad') {
      const est = capacidades(e), lento = masLenta(est);
      const caps = est.map(x => x.cap), orden = caps.slice().sort((a, b) => a - b);
      const horas = e.horas_dia || 1;
      const unidad = horas > 1 ? 'piezas/día' : (e.unidad || 'piezas/h');
      const suma = caps.reduce((a, b) => a + b, 0);
      const errores = [
        [orden[orden.length - 1] * horas, 'Esa es la estación más rápida. Las piezas también tienen que pasar por la más lenta.'],
        [suma * horas, 'Has sumado las estaciones. Cada pieza pasa por todas, así que no se suman.'],
        [horas > 1 ? lento.cap * 8 : suma / caps.length, horas > 1 ? 'Eso es un turno. Preguntan por dos.' : 'Es la media de las cuatro. La línea no va a la media: va al ritmo de la peor.'],
        [orden[1] * horas, 'Es la segunda más lenta. Hay otra que saca menos.'],
        [lento.cap * 24, 'Eso serían 24 horas seguidas.'],
        [lento.cap / 2 * horas, 'Te has quedado corto: el cuello da para más.']
      ];
      return {
        formato: 'opciones',
        opciones: conErrores(lento.cap * horas, errores, v => `${nf(v, horas > 1 ? 0 : 1)} ${unidad}`, lento.cap * horas * 0.03, rnd),
        pasos: pasosLinea(est, lento).concat(horas > 1
          ? [{ c: 'total', k: 'Al día', op: `${nf(lento.cap, 1)} × ${horas} h`, r: nf(lento.cap * horas, 0) }] : []),
        cierre: `Manda ${lento.n.toLowerCase()}: por mucho que corran las demás, de ahí no pasa nadie.`,
        pista: e.pista || 'Calcula cuánto saca cada estación por hora (máquinas × 60 ÷ minutos) y quédate con la menor.',
        estaciones: est, cuello: est.indexOf(lento)
      };
    }

    if (e.tipo === 'refuerzo') {
      const est = capacidades(e), lento = masLenta(est), i = est.indexOf(lento);
      const despues = capacidades({ linea: e.linea.map((x, k) => (k === i ? { ...x, m: x.m + 1 } : x)) });
      const nuevo = masLenta(despues), sube = nuevo.cap / lento.cap - 1;
      const errores = [
        [lento.cap * 2, 'Has doblado la línea entera, y solo has reforzado una estación.'],
        [despues[i].cap, `Eso sacaría ${lento.n.toLowerCase()} con otra máquina, pero ahora frena ${nuevo.n.toLowerCase()}.`],
        [lento.cap, 'Eso es lo que saca hoy. Reforzar el cuello sí se nota.'],
        [Math.max(...despues.map(x => x.cap)), 'Esa es la más rápida. La línea va al ritmo de la más lenta.'],
        [(lento.cap + nuevo.cap) / 2, 'Se nota más que eso: calcula cuál es ahora la más lenta.']
      ];
      return {
        formato: 'opciones',
        opciones: conErrores(nuevo.cap, errores, v => `${nf(v, 1)} ${e.unidad}`, nuevo.cap * 0.03, rnd),
        pasos: [
          { c: 'gris', k: `Hoy manda ${lento.n.toLowerCase()}`, op: `${lento.m} × 60 ÷ ${nf(lento.min, 1)}`, r: `${nf(lento.cap, 1)}/h` },
          { c: 'gris', k: 'Con una más', op: `${lento.m + 1} × 60 ÷ ${nf(lento.min, 1)}`, r: `${nf(despues[i].cap, 1)}/h` },
          { c: 'manda', k: `Ahora manda ${nuevo.n.toLowerCase()}`, op: `${nuevo.m} × 60 ÷ ${nf(nuevo.min, 1)}`, r: `${nf(nuevo.cap, 1)}/h` }
        ],
        cierre: `La línea sube de ${nf(lento.cap, 1)} a ${nf(nuevo.cap, 1)} por hora, un ${nf(sube * 100, 0)} % más.`,
        pista: 'Busca primero el cuello. Súmale una máquina y vuelve a mirar cuál es la más lenta de todas.',
        estaciones: est, despues, cuello: despues.indexOf(nuevo), refuerzo: i
      };
    }

    if (e.tipo === 'oee' || e.tipo === 'factor' || e.tipo === 'ojo' || e.tipo === 'perdida') {
      const p = parte(e);
      const comun = { pasos: pasosParte(e, p), cierre: atajo(e), parte: p, dibujo: 'cascada' };
      if (e.tipo === 'ojo') {
        return {
          ...comun, formato: 'dial', valor: p.OEE * 100, opciones: [],
          pista: `Cuenta primero lo parado: ${nf(e.averia + e.cambio, 0)} de ${nf(e.turno, 0)} minutos ya no vuelven. La aguja no puede pasar del ${nf(p.A * 100, 0)} %.`
        };
      }
      if (e.tipo === 'oee') {
        const errores = [
          [p.A * p.P, 'Te has dejado los rechazos: falta multiplicar por la calidad.'],
          [(p.A + p.P + p.Q) / 3, 'Has hecho la media de los tres. Se multiplican.'],
          [p.A * p.Q, 'Falta el rendimiento: el tiempo en marcha no dice a qué ritmo iba.'],
          [p.A, 'Eso es solo la disponibilidad.'],
          [p.P * p.Q, 'Te has dejado las paradas: falta la disponibilidad.'],
          [p.OEE * 0.85, 'Demasiado castigo: alguna pérdida la has contado dos veces.'],
          [p.OEE * 0.7, 'Demasiado castigo: alguna pérdida la has contado dos veces.']
        ];
        return {
          ...comun, formato: 'opciones',
          opciones: conErrores(p.OEE, errores, pct, 0.012, rnd),
          pista: 'Disponibilidad: tiempo en marcha ÷ turno. Rendimiento: ciclo × piezas ÷ tiempo en marcha. Calidad: buenas ÷ hechas. Y se multiplican.'
        };
      }
      if (e.tipo === 'factor') {
        const f = [['Disponibilidad', p.A], ['Rendimiento', p.P], ['Calidad', p.Q]];
        const peor = f.reduce((a, b) => (b[1] < a[1] ? b : a));
        return {
          ...comun, formato: 'opciones',
          opciones: f.map(([n, v]) => ({ t: n, ok: n === peor[0], v, porque: n === peor[0] ? '' : `Está en el ${pct(v)}. ${peor[0]} se queda en el ${pct(peor[1])}.` })),
          cierre: `El más flojo es ${peor[0].toLowerCase()}, con un ${pct(peor[1])}.`,
          pista: 'Disponibilidad: minutos en marcha ÷ turno. Rendimiento: ciclo × piezas ÷ minutos en marcha. Calidad: buenas ÷ hechas.'
        };
      }
      const f = [
        ['Averías', p.averia, `${nf(e.averia, 0)} min del parte`],
        ['Cambios', p.cambio, `${nf(e.cambio, 0)} min del parte`],
        ['Ritmo lento', p.ritmo, `${nf(p.corre, 0)} − ${nfx(e.ciclo, 2)} × ${nf(e.piezas, 0)}`],
        ['Rechazos', p.rechazo, `${nfx(e.ciclo, 2)} × ${nf(e.rechazadas, 0)}`]
      ];
      const peor = f.reduce((a, b) => (b[1] > a[1] ? b : a));
      return {
        ...comun, formato: 'opciones',
        opciones: f.map(([n, v]) => ({ t: n, ok: n === peor[0], v, porque: n === peor[0] ? '' : `Se lleva ${nf(v, 0)} minutos. ${peor[0]}, ${nf(peor[1], 0)}.` })),
        pasos: f.map(([n, v, op]) => ({ c: n === peor[0] ? 'manda' : 'gris', k: n, op, r: `${nf(v, 0)} min` })),
        cierre: `De ${nf(e.turno, 0)} minutos de turno, ${nf(p.buenas, 0)} acabaron siendo producto bueno: un OEE del ${pct(p.OEE)}.`,
        pista: 'Los rechazos en minutos son piezas malas × ciclo. El ritmo lento es el tiempo en marcha menos ciclo × piezas hechas.'
      };
    }

    if (e.tipo === 'inverso') {
      const OEE = e.A * e.P * e.Q;
      const errores = [
        [OEE / e.A, 'Has quitado la disponibilidad, pero te falta dividir también por la calidad.'],
        [OEE / e.Q, 'Has quitado la calidad, pero te falta dividir también por la disponibilidad.'],
        [e.A * e.Q, 'Eso es disponibilidad por calidad. Falta comparar con el OEE.'],
        [(e.A + e.Q) / 2, 'La media no sirve aquí: los factores se multiplican.'],
        [e.P - 0.06, 'Cerca. Divide el OEE entre los otros dos factores.'],
        [e.P - 0.12, 'Te quedas corto. Divide el OEE entre los otros dos factores.'],
        [e.P - 0.18, 'Te quedas corto. Divide el OEE entre los otros dos factores.']
      ].filter(x => x[0] <= 1);
      return {
        formato: 'opciones',
        opciones: conErrores(e.P, errores, v => nf(v * 100, 0) + ' %', 0.015, rnd),
        pasos: [
          { c: 'gris', k: 'Lo que se sabe', op: `${nf(e.A * 100, 0)} % × ${nf(e.Q * 100, 0)} %`, r: pct(e.A * e.Q) },
          { c: 'rend', k: 'Rendimiento', op: `${pct(OEE)} ÷ ${pct(e.A * e.Q)}`, r: nf(e.P * 100, 0) + ' %' }
        ],
        cierre: 'Si multiplicando se llega al OEE, dividiendo se vuelve.',
        pista: 'OEE = disponibilidad × rendimiento × calidad. Despeja el que falta.',
        dibujo: 'barras',
        barras: [
          { n: 'Disponibilidad', v: e.A * 100, t: nf(e.A * 100, 0) + ' %', c: 'disp' },
          { n: 'Rendimiento', v: e.P * 100, t: nf(e.P * 100, 0) + ' %', c: 'rend' },
          { n: 'Calidad', v: e.Q * 100, t: nf(e.Q * 100, 0) + ' %', c: 'cal' },
          { n: 'OEE', v: OEE * 100, t: pct(OEE), c: 'total' }
        ]
      };
    }

    if (e.tipo === 'duelo') {
      const [a, b] = e.turnos.map(parte), gana = a.OEE > b.OEE ? 0 : 1;
      const p = [a, b], masPiezas = e.turnos[0].piezas > e.turnos[1].piezas ? 0 : 1;
      return {
        formato: 'opciones',
        opciones: e.turnos.map((x, i) => ({
          t: x.nombre, ok: i === gana,
          porque: i === gana ? '' : i === masPiezas
            ? `Hizo más piezas, sí, pero buenas solo ${nf(x.piezas - x.rechazadas, 0)}. Las del otro turno: ${nf(e.turnos[gana].piezas - e.turnos[gana].rechazadas, 0)}.`
            : `Se queda en ${nf(x.piezas - x.rechazadas, 0)} piezas buenas, frente a ${nf(e.turnos[gana].piezas - e.turnos[gana].rechazadas, 0)}.`
        })),
        pasos: e.turnos.map((x, i) => ({
          c: i === gana ? 'manda' : 'gris', k: x.nombre,
          op: `${nf(x.piezas - x.rechazadas, 0)} buenas × ${nfx(x.ciclo, 2)} ÷ ${nf(x.turno, 0)}`, r: pct(p[i].OEE)
        })),
        cierre: 'Con la misma máquina y las mismas horas, gana quien saca más piezas buenas. Las paradas y el ritmo ya van dentro.',
        pista: 'Misma máquina y mismas horas: basta con comparar las piezas buenas, no las hechas.',
        dibujo: 'barras',
        barras: e.turnos.map((x, i) => ({ n: x.nombre, v: p[i].OEE * 100, t: pct(p[i].OEE), c: i === gana ? 'cal' : 'gris' }))
      };
    }

    if (e.tipo === 'little') {
      const lam = e.entran;
      if (e.objetivo_dias) {
        const valor = lam * e.objetivo_dias;
        const errores = [
          [e.dentro, `Eso es lo que hay ahora, y sale a ${nfx(e.dentro / lam, 1)} días.`],
          [lam, 'Eso es lo que sale en un solo día.'],
          [e.dentro / 2, 'Has partido por dos lo que hay. Lo que cuenta es el ritmo de salida.'],
          [e.dentro + lam, 'Con más dentro, el plazo sube.'],
          [valor * 1.5, 'Con tantos dentro no llegas al plazo.']
        ];
        return {
          formato: 'opciones',
          opciones: conErrores(valor, errores, v => `${nf(v, 0)} lotes`, 0.9, rnd),
          pasos: [
            { c: 'gris', k: 'Ahora', op: `${nf(e.dentro, 0)} dentro ÷ ${nf(lam, 0)} al día`, r: `${nfx(e.dentro / lam, 1)} días` },
            { c: 'manda', k: 'Para cumplir', op: `${nf(lam, 0)} al día × ${nfx(e.objetivo_dias, 1)} días`, r: `${nf(valor, 0)} lotes` }
          ],
          cierre: 'Es la ley de Little: lo que hay dentro = lo que sale al día × días de plazo.',
          pista: 'Ley de Little: lotes dentro = lotes al día × días de plazo.',
          dibujo: 'little', little: { L: valor, lam, W: e.objetivo_dias, antes: e.dentro }
        };
      }
      const W = e.dentro / lam;
      const errores = [
        [lam / e.dentro, 'Has dividido al revés: es lo que hay dentro entre lo que sale.'],
        [W * 2, 'El doble de la cuenta. Con entrar y salir al mismo ritmo, se cuenta una sola vez.'],
        [W + 1, 'Un día de más: la cuenta ya incluye el día de salida.'],
        [lam, 'Eso son los lotes que salen al día, no los días que tarda uno.'],
        [W / 2, 'La mitad de la cuenta. Divide todo lo que hay dentro.']
      ];
      return {
        formato: 'opciones',
        opciones: conErrores(W, errores, v => `${nfx(v, 1)} ${nfx(v, 1) === '1' ? 'día' : 'días'}`, 0.09, rnd),
        pasos: [{ c: 'manda', k: 'Plazo medio', op: `${nf(e.dentro, 0)} dentro ÷ ${nf(lam, 0)} al día`, r: `${nfx(W, 1)} días` }],
        cierre: 'Es la ley de Little: plazo = lo que hay dentro ÷ lo que sale al día. Vale para lotes, pedidos y colas del súper.',
        pista: 'Si salen unos cuantos al día y no entrase nadie más, ¿cuántos días tardarías en vaciar la planta?',
        dibujo: 'little', little: { L: e.dentro, lam, W }
      };
    }

    if (e.tipo === 'takt') {
      const util = e.jornada - e.descanso, takt = util / e.demanda;
      const seg = v => `${nf(v * 60, 0)} segundos`;
      const errores = [
        [e.jornada / e.demanda, 'No has descontado el descanso. En ese rato no sale nada.'],
        [e.ciclo, 'Ese es el ciclo del cuello: lo que puedes. El takt es lo que te piden.'],
        [e.demanda / util, 'Has dividido al revés: es tiempo entre piezas.'],
        [takt * 1.25, 'A ese paso te faltarían piezas al acabar el día.'],
        [takt * 0.7, 'Irías más deprisa de lo que piden. Eso es almacén.'],
        [takt * 1.5, 'A ese paso te faltarían piezas al acabar el día.']
      ];
      const llega = e.ciclo <= takt;
      return {
        formato: 'opciones',
        opciones: conErrores(takt, errores, seg, takt * 0.03, rnd),
        pasos: [
          { c: 'gris', k: 'Tiempo útil', op: `${nf(e.jornada, 0)} − ${nf(e.descanso, 0)} min`, r: `${nf(util, 0)} min` },
          { c: 'manda', k: 'Takt', op: `${nf(util, 0)} × 60 ÷ ${nf(e.demanda, 0)}`, r: seg(takt) }
        ],
        cierre: llega
          ? `El cuello tarda ${seg(e.ciclo)}: llegas, con un margen del ${nf((1 - e.ciclo / takt) * 100, 0)} %.`
          : `El cuello tarda ${seg(e.ciclo)}: así no llegas. O bajas ese ciclo o alargas la jornada.`,
        pista: 'Takt = tiempo útil del día ÷ piezas pedidas. El descanso no es tiempo útil.',
        dibujo: 'barras',
        barras: [
          { n: 'Takt, lo que piden', v: takt, t: seg(takt), c: 'total' },
          { n: 'Ciclo, lo que puedes', v: e.ciclo, t: seg(e.ciclo), c: llega ? 'cal' : 'mal' }
        ]
      };
    }

    if (e.tipo === 'verdad') {
      return {
        formato: 'verdad',
        opciones: [
          { t: 'Verdad', ok: e.verdad, porque: e.verdad ? '' : 'Suena bien, pero es un cuento.' },
          { t: 'Cuento', ok: !e.verdad, porque: e.verdad ? 'Pues es verdad.' : '' }
        ],
        pasos: [], cierre: e.cuenta,
        pista: e.pista || 'Ponle números a la frase: inventa un caso pequeño y mira si se cumple.'
      };
    }

    /* mejora y mito: opciones y cuenta escritas en los datos */
    return {
      formato: 'opciones',
      opciones: barajar(e.opciones.map(o => ({ t: o.t, ok: !!o.ok, porque: o.porque || '' })), rnd),
      pasos: [], cierre: e.cuenta, pista: e.pista || '',
      escena: e.escena || null
    };
  }

  /* Fichas de datos que se enseñan en la ronda. */
  function fichas(e) {
    if (e.tipo === 'oee' || e.tipo === 'factor' || e.tipo === 'ojo' || e.tipo === 'perdida') {
      return [
        { k: 'Turno', v: nf(e.turno, 0) + ' min' },
        { k: 'Averías', v: nf(e.averia, 0) + ' min' },
        { k: 'Cambios', v: nf(e.cambio, 0) + ' min' },
        { k: 'Ciclo ideal', v: nfx(e.ciclo, 2) + ' min/pieza' },
        { k: 'Piezas hechas', v: nf(e.piezas, 0) },
        { k: 'Rechazadas', v: nf(e.rechazadas, 0) }
      ];
    }
    if (e.tipo === 'inverso') {
      return [
        { k: 'Disponibilidad', v: nf(e.A * 100, 0) + ' %' },
        { k: 'Rendimiento', v: '¿?' },
        { k: 'Calidad', v: nf(e.Q * 100, 0) + ' %' },
        { k: 'OEE', v: pct(e.A * e.P * e.Q) }
      ];
    }
    if (e.tipo === 'little') {
      return [{ k: 'Salen', v: `${nf(e.entran, 0)} lotes/día` }, { k: 'Hay dentro', v: `${nf(e.dentro, 0)} lotes` }]
        .concat(e.objetivo_dias ? [{ k: 'Plazo que piden', v: `${nfx(e.objetivo_dias, 1)} días` }] : []);
    }
    if (e.tipo === 'takt') {
      return [
        { k: 'Jornada', v: nf(e.jornada, 0) + ' min' }, { k: 'Descanso', v: nf(e.descanso, 0) + ' min' },
        { k: 'Pedido diario', v: `${nf(e.demanda, 0)} ${e.pieza}` }, { k: 'Ciclo del cuello', v: `${nf(e.ciclo * 60, 0)} segundos` }
      ];
    }
    return e.datos || [];
  }

  /* ---------------- Preguntas generadas ---------------- */
  /* Repite `hacer` hasta que salga un caso que enseñe algo y sin empates dudosos. */
  function insiste(hacer, vale) {
    let x;
    for (let k = 0; k < 400; k++) { x = hacer(); if (vale(x)) return x; }
    throw new Error('No sale un caso válido');
  }

  function generaLinea(rnd, d, planta, conParadas) {
    return insiste(() => {
      const base = entre(18, 55, rnd), i = Math.floor(rnd() * 4);
      return planta.est.map(([n, k], j) => {
        const m = una(d === 1 ? [1, 1, 2, 2, 3] : [1, 2, 2, 3, 4], rnd);
        const cap = base * (j === i ? 1 : entre(d === 1 ? 1.2 : 1.08, d === 1 ? 2.3 : 1.8, rnd));
        const x = { n, k, m, min: Math.round(600 * m / cap) / 10 };
        if (conParadas) x.parada = una([0, 0, 0.05, 0.1, 0.2, 0.25, 0.3], rnd);
        return x;
      });
    }, linea => {
      const est = capacidades({ linea }), o = est.map(x => x.cap).sort((a, b) => a - b);
      const lento = masLenta(est);
      if (linea.some(x => x.min < 0.4 || x.min > 9.9)) return false;
      if (o[1] / o[0] < 1.06) return false;
      if (new Set(linea.map(x => x.min)).size < 4) return false;
      if (conParadas) return est.reduce((a, b) => (b.bruto < a.bruto ? b : a)) !== lento;
      // a partir de dificultad 2, que no baste con mirar quién tarda más por pieza
      return d === 1 || Math.max(...linea.map(x => x.min)) > lento.min;
    });
  }

  function generaParte(rnd, d) {
    return insiste(() => {
      const turno = 480, averia = 5 * Math.round(entre(0, 22, rnd)), cambio = 5 * Math.round(entre(0, 16, rnd));
      const ciclo = una(d === 1 ? [0.5, 1, 2] : [0.5, 0.8, 1, 1.2, 1.5, 2, 2.5], rnd);
      const corre = turno - averia - cambio;
      const piezas = Math.round(corre * entre(0.62, 0.98, rnd) / ciclo / (d === 1 ? 10 : 1)) * (d === 1 ? 10 : 1);
      const rechazadas = Math.max(1, Math.round(piezas * entre(0.005, 0.16, rnd)));
      return { turno, averia, cambio, ciclo, piezas, rechazadas };
    }, e => { const p = parte(e); return p.P <= 0.985 && p.OEE > 0.38 && p.OEE < 0.92 && e.averia + e.cambio >= 10; });
  }

  const MORALEJA = {
    cuello: ['No mires quién tarda más: mira quién saca menos por hora.', 'Antes de tocar una estación, comprueba que es la que manda.', 'La que más corre no ayuda si la de al lado no la sigue.'],
    'cuello-efectivo': ['Una máquina rápida que se para mucho es una máquina lenta.', 'Pide siempre los tiempos con las paradas puestas.'],
    capacidad: ['Promete lo que da el cuello, no lo que da la suma.', 'La capacidad de una línea es la de su peor estación.'],
    refuerzo: ['Reforzar el cuello funciona hasta que manda el siguiente.', 'Antes de comprar, mira quién será el próximo cuello.'],
    oee: ['Un OEE sin sus tres factores no te dice qué arreglar.', 'Cada pérdida muerde de lo que dejó la anterior.'],
    ojo: ['Empieza por lo parado y ve quitando. El ojo se entrena.', 'Estimar antes de calcular te avisa cuando la cuenta sale mal.'],
    factor: ['Saber cuál es el factor flojo te dice a quién llamar.', 'El OEE dice cuánto. El factor dice dónde.'],
    perdida: ['En minutos, todas las pérdidas hablan el mismo idioma.', 'La pérdida más comentada no suele ser la más grande.'],
    inverso: ['Con tres números de la fórmula, el cuarto sale solo.', 'Si un dato del parte no cuadra, despéjalo y compruébalo.'],
    duelo: ['Las piezas que se tiran no cuentan, por muchas que sean.', 'Compara piezas buenas, no piezas hechas.'],
    little: ['Cuenta lo que hay por el suelo y sabrás lo que tardas.', 'Para ir más rápido, empieza menos cosas a la vez.'],
    takt: ['El takt lo pone el cliente. El ciclo lo pones tú.', 'Ir más rápido que el takt es fabricar almacén.']
  };

  /* Qué se puede generar en cada dificultad. */
  const GENERABLES = {
    1: ['cuello', 'capacidad', 'oee', 'factor', 'duelo', 'little'],
    2: ['cuello', 'capacidad', 'refuerzo', 'perdida', 'duelo', 'little', 'takt', 'factor'],
    3: ['cuello', 'cuello-efectivo', 'capacidad', 'refuerzo', 'factor', 'perdida', 'inverso', 'oee', 'takt', 'little']
  };

  function generar(tipo, d, rnd = Math.random) {
    const planta = una(D.PLANTAS, rnd), [quien, titulo, enunciado] = una(D.FRASES[tipo], rnd);
    const e = { tipo, dificultad: d, quien, titulo, enunciado, planta: planta.nombre, color: planta.color, pieza: planta.pieza, moraleja: una(MORALEJA[tipo], rnd), generada: true };
    const u = planta.pieza;

    if (tipo === 'cuello' || tipo === 'cuello-efectivo') {
      e.linea = generaLinea(rnd, d, planta, tipo === 'cuello-efectivo');
      e.pregunta = tipo === 'cuello' ? '¿Dónde está el cuello?' : 'Contando las paradas, ¿dónde está el cuello?';
    } else if (tipo === 'capacidad') {
      e.linea = generaLinea(rnd, d, planta);
      e.unidad = u + '/h';
      e.pregunta = `¿Cuánto saca la línea por hora, como mucho?`;
    } else if (tipo === 'refuerzo') {
      e.unidad = u + '/h';
      e.linea = insiste(() => generaLinea(rnd, d, planta), l => {
        const est = capacidades({ linea: l }), len = masLenta(est);
        const des = capacidades({ linea: l.map((x, k) => (k === est.indexOf(len) ? { ...x, m: x.m + 1 } : x)) });
        return masLenta(des).n !== len.n && masLenta(des).cap / len.cap > 1.08;
      });
      e.pregunta = 'Con una máquina más en el cuello, ¿a cuánto sube la línea?';
    } else if (tipo === 'oee' || tipo === 'ojo') {
      Object.assign(e, generaParte(rnd, d));
      e.pregunta = tipo === 'oee' ? '¿Cuál es el OEE del turno?' : 'Mueve la aguja: ¿qué OEE le pones?';
    } else if (tipo === 'factor') {
      Object.assign(e, insiste(() => generaParte(rnd, d), x => { const p = parte(x), o = [p.A, p.P, p.Q].sort((a, b) => a - b); return o[1] - o[0] > (d === 1 ? 0.06 : 0.03); }));
      e.pregunta = '¿Qué factor se lleva la peor parte?';
    } else if (tipo === 'perdida') {
      Object.assign(e, insiste(() => generaParte(rnd, d), x => { const p = parte(x), o = [p.averia, p.cambio, p.ritmo, p.rechazo].sort((a, b) => b - a); return o[0] - o[1] > 8 && o[0] !== p.cambio; }));
      e.pregunta = '¿Qué pérdida se come más minutos del turno?';
    } else if (tipo === 'inverso') {
      e.A = Math.round(entre(68, 94, rnd)) / 100; e.P = Math.round(entre(66, 95, rnd)) / 100; e.Q = Math.round(entre(86, 98, rnd)) / 100;
      e.pregunta = '¿Cuánto fue el rendimiento?';
    } else if (tipo === 'duelo') {
      e.turnos = insiste(() => {
        const ciclo = una([0.5, 1, 1.5, 2], rnd);
        return ['Turno de mañana', 'Turno de tarde'].map(nombre => ({ nombre, ...generaParte(rnd, 1), ciclo })).map(x => {
          const corre = x.turno - x.averia - x.cambio;
          x.piezas = Math.round(corre * entre(0.65, 0.97, rnd) / ciclo);
          x.rechazadas = Math.max(1, Math.round(x.piezas * entre(0.01, 0.2, rnd)));
          return x;
        });
      }, ([a, b]) => {
        const dif = parte(b).OEE - parte(a).OEE;
        // en «Mañana contra tarde» presume el de tarde: que haga más piezas y pierda
        return b.piezas > a.piezas * 1.02 && dif < -0.025;
      });
      if (titulo === 'Pique entre turnos' && rnd() < 0.5) {
        const [a, b] = e.turnos; e.turnos = [{ ...b, nombre: a.nombre }, { ...a, nombre: b.nombre }];
      }
      e.pregunta = '¿Qué turno tiene mejor OEE?';
    } else if (tipo === 'little') {
      const W = una([1.5, 2, 2.5, 3, 4, 5, 6], rnd);
      e.entran = una(d === 1 ? [10, 20, 30] : [8, 12, 14, 16, 24, 36], rnd);
      e.dentro = e.entran * W;
      if (d > 1 && rnd() < 0.55 && W > 2) { e.objetivo_dias = una([1, 1.5, 2].filter(x => x < W), rnd); e.pregunta = '¿Cuántos lotes puede haber dentro para cumplir ese plazo?'; }
      else e.pregunta = '¿Cuánto tarda un lote de media en salir?';
    } else if (tipo === 'takt') {
      e.jornada = 480; e.descanso = una([15, 20, 30], rnd);
      const takt = una([30, 36, 40, 45, 50, 60, 72, 75, 90, 100, 120], rnd) / 60;
      e.demanda = Math.round((e.jornada - e.descanso) / takt);
      e.ciclo = Math.round(takt * una([0.8, 0.88, 1.12, 1.2], rnd) * 60) / 60;
      e.pregunta = '¿Cada cuánto tiene que salir una pieza?';
    }
    return e;
  }

  /* ---------------- Turnos ---------------- */
  /* Una pregunta de dificultad d, evitando tipos y escenarios recientes. */
  function sacar(d, rnd, { evitarTipos = [], evitarIds = [], tipos = null } = {}) {
    const fijos = ESCENARIOS.filter(e => e.dificultad === d && (!tipos || tipos.includes(e.tipo)));
    const gen = GENERABLES[d].filter(t => !tipos || tipos.includes(t));
    let cand = [...new Set(fijos.map(e => e.tipo).concat(gen))];
    const libres = cand.filter(t => !evitarTipos.includes(t));
    if (libres.length) cand = libres;
    const tipo = una(cand, rnd);
    const deEse = fijos.filter(e => e.tipo === tipo), nuevos = deEse.filter(e => !evitarIds.includes(e.id));
    const puedeGen = gen.includes(tipo);
    if (puedeGen && (!nuevos.length || rnd() < 0.5)) return generar(tipo, d, rnd);
    // sin ninguno nuevo, vuelve el que hace más tiempo que no sale
    return nuevos.length ? una(nuevos, rnd) : deEse.reduce((a, b) => (evitarIds.indexOf(b.id) < evitarIds.indexOf(a.id) ? b : a));
  }

  function base(modo) {
    return { modo, cola: [], preparadas: [], i: 0, puntos: 0, racha: 0, mejorRacha: 0, aciertos: 0, casi: 0, pistas: 0, segundos: 0, ideal: 0, pistaUsada: false, historia: [], fallos: 0 };
  }
  function meter(t, e, rnd) { t.cola.push(e); t.preparadas.push(preparar(e, rnd)); }

  /* Doce rondas: tres bloques de cuatro, de fácil a difícil, y cada bloque acaba a ojo. */
  function nuevoTurno(rnd = Math.random, vistos = []) {
    const t = base('turno'), ids = vistos.slice();
    let previos = [];
    for (const d of [1, 2, 3]) {
      const usados = [];
      for (let k = 0; k < RONDAS / 3 - 1; k++) {
        const e = sacar(d, rnd, { evitarTipos: usados.concat(previos), evitarIds: ids });
        usados.push(e.tipo); if (e.id) ids.push(e.id);
        meter(t, e, rnd);
      }
      meter(t, generar('ojo', d, rnd), rnd);
      previos = usados;
    }
    return t;
  }

  /* El parte del día: el mismo para todo el mundo en la misma fecha. */
  function numeroDia(fecha = new Date()) {
    return Math.round((Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) - Date.UTC(2026, 11, 30)) / 864e5);
  }
  function turnoDiario(numero) {
    const rnd = azar(numero * 7919 + 17), t = base('diario'), tipos = [], ids = [];
    t.numero = numero;
    for (const d of [1, 1, 2, 2, 3]) {
      const e = sacar(d, rnd, { evitarTipos: tipos, evitarIds: ids });
      tipos.push(e.tipo); if (e.id) ids.push(e.id);
      meter(t, e, rnd);
    }
    meter(t, generar('ojo', 3, rnd), rnd);
    return t;
  }

  function turnoTema(tema, rnd = Math.random, vistos = []) {
    const t = base('tema'), ids = vistos.slice();
    t.tema = tema;
    const tipos = Object.keys(TIPOS).filter(k => TIPOS[k].tema === tema);
    let usados = [];
    for (const d of [1, 1, 2, 2, 2, 3, 3, 3]) {
      if (tema === 'oee' && (t.cola.length === 3 || t.cola.length === 7)) { meter(t, generar('ojo', d, rnd), rnd); continue; }
      const e = sacar(d, rnd, { tipos, evitarTipos: usados, evitarIds: ids });
      usados = usados.concat(e.tipo).slice(-3); if (e.id) ids.push(e.id);
      meter(t, e, rnd);
    }
    return t;
  }

  /* Sin parar: preguntas hasta la tercera avería, cada vez más difíciles. */
  function sinParar(rnd = Math.random, vistos = []) {
    const t = base('sinparar');
    t.rnd = rnd; t.ids = vistos.slice();
    otra(t);
    return t;
  }
  function otra(t) {
    const n = t.cola.length, d = n < 4 ? 1 : n < 10 ? 2 : 3;
    if (n % 5 === 4) return meter(t, generar('ojo', d, t.rnd), t.rnd);
    const e = sacar(d, t.rnd, { evitarTipos: t.cola.slice(-3).map(x => x.tipo), evitarIds: t.ids });
    if (e.id) t.ids.push(e.id);
    meter(t, e, t.rnd);
  }

  function actual(t) { return t.cola[t.i] || null; }
  function prep(t) { return t.preparadas[t.i] || null; }
  function pedirPista(t) {
    const p = prep(t);
    if (!p || !p.pista) return '';
    if (!t.pistaUsada) { t.pistaUsada = true; t.pistas += 1; }
    return p.pista;
  }

  /* `resp` es el índice de la opción o, en el dial, el porcentaje puesto. */
  function responder(t, resp, segundos = 0) {
    const e = actual(t), p = prep(t);
    if (!e || !p) return null;
    let nota, error = null, correcta = -1;
    if (p.formato === 'dial') {
      error = Math.abs(resp - p.valor);
      nota = error <= 1.5 ? 'clavado' : error <= 5 ? 'ok' : error <= 10 ? 'casi' : 'mal';
    } else {
      correcta = p.opciones.findIndex(o => o.ok);
      nota = resp === correcta ? 'ok' : 'mal';
    }
    const ok = nota === 'ok' || nota === 'clavado';
    let ganados = 0;
    if (ok) {
      ganados = BASE + Math.min(t.racha, RACHA_TOPE) * RACHA_PUNTOS + (nota === 'clavado' ? PUNTOS_CLAVADO : 0);
      if (t.pistaUsada) ganados = Math.round(ganados / 2);
      t.racha += 1; t.aciertos += 1;
      t.mejorRacha = Math.max(t.mejorRacha, t.racha);
    } else if (nota === 'casi') {        // ni rompe la racha ni la sube
      ganados = t.pistaUsada ? PUNTOS_CASI / 2 : PUNTOS_CASI;
      t.casi += 1;
    } else { t.racha = 0; t.fallos += 1; }
    t.puntos += ganados;
    const ideal = TIPOS[e.tipo].s;
    t.ideal += ideal;
    t.segundos += Math.min(Math.max(segundos, 0), ideal * 4);   // ir a por un café no hunde el turno
    t.historia.push({ i: t.i, nota, error, resp, pista: t.pistaUsada, tipo: e.tipo, id: e.id || null });
    t.pistaUsada = false;
    return { ok, nota, ganados, correcta, error };
  }

  function siguiente(t) {
    t.i += 1;
    if (t.modo === 'sinparar' && t.fallos < AVERIAS_MAX) otra(t);
    return !terminado(t);
  }
  function terminado(t) { return t.modo === 'sinparar' ? t.fallos >= AVERIAS_MAX && t.i >= t.cola.length : t.i >= t.cola.length; }

  /* Tu OEE: las pistas son paradas, el tiempo es el ritmo y los aciertos, la calidad. */
  function oeePropio(t) {
    const n = t.historia.length;
    if (!n) return { A: 0, P: 0, Q: 0, OEE: 0 };
    const marcha = Math.max(t.segundos, 1), paradas = t.pistas * PARADA_PISTA;
    const A = marcha / (marcha + paradas);
    const P = Math.min(1, t.ideal / marcha);
    const Q = (t.aciertos + t.casi / 2) / n;
    return { A, P, Q, OEE: A * P * Q };
  }

  function nivel(puntos) {
    let n = NIVELES[0];
    for (const x of NIVELES) if (puntos >= x.p) n = x;
    return n;
  }
  function siguienteNivel(puntos) { return NIVELES.find(x => x.p > puntos) || null; }

  return {
    RONDAS, RONDAS_DIA, RONDAS_TEMA, AVERIAS_MAX, NIVELES, TIPOS, TEMAS, GENERABLES,
    preparar, generar, parte, capacidades, fichas, azar, barajar, nf, nfx, pct,
    nuevoTurno, turnoDiario, numeroDia, turnoTema, sinParar, actual, prep, pedirPista,
    responder, siguiente, terminado, oeePropio, nivel, siguienteNivel
  };
})();
if (typeof module !== 'undefined') module.exports = Motor;
