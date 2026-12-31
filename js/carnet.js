/* Carnet del jugador: puntos de carrera, aciertos por tipo, medallas y parte del día.
   Son funciones sobre un objeto; guardar en el navegador es cosa de leer() y guardar(). */
const Carnet = (() => {
  'use strict';
  const M = typeof Motor !== 'undefined' ? Motor : require('./motor.js');
  const CLAVE = 'adivina-oee:carnet', VIEJA = 'adivina-oee:mejor';

  const MEDALLAS = [
    { id: 'primer', nombre: 'Primer turno', texto: 'Acaba un turno completo', v: c => c.turnos >= 1 },
    { id: 'cuellos', nombre: 'Ojo clínico', texto: 'Encuentra 15 cuellos de botella', v: c => ac(c, 'cuello') + ac(c, 'cuello-efectivo') >= 15 },
    { id: 'clavado', nombre: 'Buen cubero', texto: 'Clava la aguja del OEE', v: c => c.clavados >= 1 },
    { id: 'clavados', nombre: 'Aguja de oro', texto: 'Clava la aguja 10 veces', v: c => c.clavados >= 10 },
    { id: 'pleno', nombre: 'Cero defectos', texto: 'Doce de doce en un turno', v: (c, t) => t && t.modo === 'turno' && t.aciertos === M.RONDAS },
    { id: 'racha', nombre: 'Sin una avería', texto: 'Diez aciertos seguidos', v: (c, t) => t && t.mejorRacha >= 10 },
    { id: 'solo', nombre: 'Sin mantenimiento', texto: 'Turno sin pistas y con 9 aciertos', v: (c, t) => t && t.modo === 'turno' && !t.pistas && t.aciertos >= 9 },
    { id: 'mundial', nombre: 'De manual', texto: 'Tu propio OEE por encima del 85 %', v: (c, t) => t && t.modo === 'turno' && M.oeePropio(t).OEE >= 0.85 },
    { id: 'aguante', nombre: 'Tres turnos seguidos', texto: 'Llega a 20 aciertos en Sin parar', v: c => c.mejorSinParar >= 20 },
    { id: 'constante', nombre: 'Ficha puntual', texto: 'Cinco partes del día seguidos', v: c => c.rachaDia >= 5 },
    { id: 'completo', nombre: 'Polivalente', texto: 'Acierta los quince tipos de pregunta', v: c => Object.keys(M.TIPOS).every(k => ac(c, k) > 0) },
    { id: 'cien', nombre: 'Cien piezas buenas', texto: '100 aciertos en total', v: c => c.aciertos >= 100 }
  ];
  function ac(c, k) { return (c.tipos[k] || [0, 0])[0]; }

  function nuevo() {
    return { puntos: 0, turnos: 0, aciertos: 0, total: 0, clavados: 0, tipos: {}, vistos: [], medallas: [], mejorTurno: 0, mejorOEE: 0, mejorSinParar: 0, rachaDia: 0, dia: null, sonido: true };
  }

  /* Anota una partida acabada. Devuelve lo que hay que celebrar. */
  function anotar(c, t) {
    if (t.modo === 'diario' && c.dia && c.dia.numero === t.numero) return { medallas: [], subida: null, record: false };
    const antes = M.nivel(c.puntos).nombre;
    c.puntos += t.puntos; c.turnos += t.modo === 'turno' ? 1 : 0;
    for (const h of t.historia) {
      const ok = h.nota === 'ok' || h.nota === 'clavado', r = c.tipos[h.tipo] || [0, 0];
      c.tipos[h.tipo] = [r[0] + (ok ? 1 : 0), r[1] + 1];
      c.total += 1; if (ok) c.aciertos += 1;
      if (h.nota === 'clavado') c.clavados += 1;
      if (h.id) c.vistos = c.vistos.filter(x => x !== h.id).concat(h.id);
    }
    let record = false;
    const oee = M.oeePropio(t).OEE;
    if (t.modo === 'turno') {
      record = c.mejorTurno > 0 && t.puntos > c.mejorTurno;
      c.mejorTurno = Math.max(c.mejorTurno, t.puntos); c.mejorOEE = Math.max(c.mejorOEE, oee);
    }
    if (t.modo === 'sinparar') { record = c.mejorSinParar > 0 && t.aciertos > c.mejorSinParar; c.mejorSinParar = Math.max(c.mejorSinParar, t.aciertos); }
    if (t.modo === 'diario') {
      c.rachaDia = c.dia && c.dia.numero === t.numero - 1 ? c.rachaDia + 1 : 1;
      c.dia = { numero: t.numero, notas: t.historia.map(h => h.nota), oee, aciertos: t.aciertos };
    }
    const medallas = MEDALLAS.filter(m => !c.medallas.includes(m.id) && m.v(c, t));
    c.medallas = c.medallas.concat(medallas.map(m => m.id));
    const ahora = M.nivel(c.puntos).nombre;
    return { medallas, subida: ahora !== antes ? ahora : null, record };
  }

  function rachaViva(c, hoy) { return c.dia && c.dia.numero >= hoy - 1 ? c.rachaDia : 0; }

  function leer() {
    try {
      const g = JSON.parse(localStorage.getItem(CLAVE));
      if (g) return Object.assign(nuevo(), g);
      const c = nuevo(), v = JSON.parse(localStorage.getItem(VIEJA));   // versión anterior del juego
      if (v && v.puntos > 0) { c.puntos = v.puntos; c.mejorTurno = v.puntos; }
      return c;
    } catch (e) { return nuevo(); }
  }
  function guardar(c) { try { localStorage.setItem(CLAVE, JSON.stringify(c)); } catch (e) { /* sin almacenamiento */ } }

  return { MEDALLAS, nuevo, anotar, rachaViva, leer, guardar };
})();
if (typeof module !== 'undefined') module.exports = Carnet;
