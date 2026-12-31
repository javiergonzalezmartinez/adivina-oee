/* Pantallas de «Adivina el OEE»: portada, rondas e informe. */
(() => {
  'use strict';
  const { ESCENARIOS, TEXTOS } = Datos;
  const vista = document.getElementById('vista');
  const cab = document.getElementById('cab');
  const progreso = document.getElementById('progreso');
  const barra = document.getElementById('b-progreso');
  const mPuntos = document.getElementById('m-puntos');
  const mRacha = document.getElementById('m-racha');
  const mNivel = document.getElementById('m-nivel');
  const CLAVE = 'adivina-oee:mejor';

  let turno = null;
  let respondida = false;

  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function leerMejor() {
    try { return JSON.parse(localStorage.getItem(CLAVE)) || null; } catch (e) { return null; }
  }
  function guardarMejor(t) {
    const previo = leerMejor();
    if (previo && previo.puntos >= t.puntos) return previo;
    const nuevo = { puntos: t.puntos, aciertos: t.aciertos, racha: t.mejorRacha, nivel: Motor.nivel(t.puntos).nombre };
    try { localStorage.setItem(CLAVE, JSON.stringify(nuevo)); } catch (e) { /* sin almacenamiento */ }
    return nuevo;
  }

  function pintarMarcador() {
    const puntos = turno ? turno.puntos : 0;
    const racha = turno ? turno.racha : 0;
    mPuntos.textContent = puntos.toLocaleString('es-ES');
    mRacha.textContent = racha;
    mRacha.classList.toggle('viva', racha >= 3);
    mNivel.textContent = Motor.nivel(puntos).nombre;
    if (turno) {
      const hechas = turno.i + (respondida ? 1 : 0);
      barra.style.width = (hechas / Motor.RONDAS * 100) + '%';
    }
  }

  /* ---------------- Portada ---------------- */
  function portada() {
    turno = null; respondida = false;
    cab.hidden = true; progreso.hidden = true;
    const mejor = leerMejor();
    vista.innerHTML = `
      <section class="portada">
        <svg class="arte" viewBox="0 0 400 200" role="img" aria-label="Tres máquinas sobre una cinta y un indicador de OEE">
          <rect width="400" height="200" fill="#e7e3d6"/>
          <rect x="0" y="150" width="400" height="10" fill="#c9c3b2"/>
          <g fill="#3c4246">
            <rect x="34" y="96" width="72" height="58" rx="4"/><rect x="42" y="104" width="26" height="18" fill="#8d9791"/><rect x="74" y="104" width="24" height="18" fill="#8d9791"/>
            <rect x="140" y="80" width="82" height="74" rx="4"/><rect x="150" y="90" width="30" height="20" fill="#8d9791"/><rect x="186" y="90" width="26" height="20" fill="#8d9791"/>
            <rect x="256" y="104" width="70" height="50" rx="4"/><rect x="264" y="112" width="24" height="16" fill="#8d9791"/><rect x="294" y="112" width="22" height="16" fill="#8d9791"/>
          </g>
          <rect x="34" y="96" width="72" height="7" fill="#c4622d"/><rect x="140" y="80" width="82" height="7" fill="#e8a33d"/><rect x="256" y="104" width="70" height="6" fill="#3f7d4e"/>
          <g fill="#c4622d"><rect x="52" y="140" width="18" height="12" rx="2"/><rect x="168" y="140" width="18" height="12" rx="2"/><rect x="286" y="140" width="18" height="12" rx="2"/></g>
          <circle cx="352" cy="60" r="30" fill="#f8f6ef" stroke="#2f3336" stroke-width="5"/>
          <path d="M352 60 L352 38" stroke="#b23a3a" stroke-width="4" stroke-linecap="round"/>
          <path d="M352 60 L368 70" stroke="#2f3336" stroke-width="4" stroke-linecap="round"/>
          <text x="352" y="106" text-anchor="middle" font-family="Baloo 2,sans-serif" font-size="13" font-weight="700" fill="#2f3336">OEE</text>
        </svg>
        <h1>Adivina el <span>OEE</span></h1>
        <p class="lema">${esc(TEXTOS.lema)}</p>
        <p class="intro">${esc(TEXTOS.intro)}</p>
        <ul class="reglas">
          <li>12 preguntas por turno, de fácil a difícil</li>
          <li>Cuatro opciones y una sola buena</li>
          <li>Al responder sale la cuenta hecha</li>
          <li>De operario de turno a jefe de planta</li>
        </ul>
        <button class="btn-principal" id="empezar">Empezar turno</button>
        <div class="muestra">
          <small>Así se responde</small>
          <p><b>Compresión</b> · 1 máquina · 4,5 min por pieza</p>
          <p class="calculo">1 × 60 ÷ 4,5 = 13,3 piezas/h → es el cuello</p>
        </div>
        <p class="carnet" ${mejor ? '' : 'hidden'}>${mejor ? `Tu mejor turno: <b>${mejor.puntos.toLocaleString('es-ES')} puntos</b> · ${mejor.aciertos} de 12 · racha ${mejor.racha} · ${esc(mejor.nivel)}` : ''}</p>
        <p class="aviso">${esc(TEXTOS.aviso)}</p>
      </section>`;
    document.getElementById('empezar').addEventListener('click', () => {
      turno = Motor.nuevoTurno();
      respondida = false;
      cab.hidden = false; progreso.hidden = false;
      pintarMarcador();
      ronda();
    });
  }

  /* ---------------- Ronda ---------------- */
  function lineaHTML(e) {
    const est = Motor.capacidades(e);
    const filas = est.map(x => `
      <li class="est">
        <span class="led" style="--t:${(x.min * 0.6).toFixed(2)}s"></span>
        <div class="est-txt"><b>${esc(x.n)}</b><small>${x.m} ${x.m === 1 ? 'máquina' : 'máquinas'} · ${Motor.nf(x.min, 1)} min/pieza</small></div>
        <span class="est-cap" data-cap="${esc(x.n)}">·</span>
      </li>`).join('');
    return `<div class="linea"><ol class="estaciones">${filas}</ol></div>`;
  }

  function fichasHTML(e) {
    const fs = Motor.fichas(e);
    if (!fs.length) return '';
    return `<div class="fichas">${fs.map(f => `<div class="ficha"><small>${esc(f.k)}</small><b>${esc(f.v)}</b></div>`).join('')}</div>`;
  }

  function ronda() {
    respondida = false;
    const e = Motor.actual(turno), pr = Motor.prep(turno);
    if (!e) return informe();
    window.scrollTo(0, 0);
    pintarMarcador();
    vista.innerHTML = `
      <section class="ronda">
        <div class="cab-ronda">
          <span class="chip planta">${esc(e.planta)}</span>
          <span class="chip">Ronda ${turno.i + 1} de ${Motor.RONDAS}</span>
        </div>
        <h2>${esc(e.titulo)}</h2>
        <p class="enunciado">${esc(e.enunciado)}</p>
        ${e.linea ? lineaHTML(e) : fichasHTML(e)}
        <h3 class="pregunta">${esc(e.pregunta)}</h3>
        <div class="opciones" id="opciones">
          ${pr.opciones.map((o, k) => `<button type="button" data-k="${k}"><span class="n">${k + 1}</span>${esc(o.t)}</button>`).join('')}
        </div>
        <div id="resultado"></div>
      </section>`;

    document.getElementById('opciones').addEventListener('click', ev => {
      const b = ev.target.closest('button[data-k]');
      if (!b || respondida) return;
      responder(Number(b.dataset.k));
    });
  }

  function responder(k) {
    const e = Motor.actual(turno), pr = Motor.prep(turno);
    const r = Motor.responder(turno, k);
    respondida = true;
    const botones = [...document.querySelectorAll('#opciones button')];
    botones.forEach((b, i) => {
      b.disabled = true;
      if (pr.opciones[i].ok) b.classList.add('ok');
      else if (i === k) b.classList.add('mal');
      else b.classList.add('apagada');
    });

    /* descubrir capacidades en la línea */
    if (e.linea) {
      document.querySelectorAll('.est-cap').forEach(s => {
        const fila = pr.tabla.find(t => t.n === s.dataset.cap);
        if (fila) s.textContent = fila.cap + '/h';
        if (fila && fila.cuello) s.closest('.est').classList.add('cuello');
      });
    }

    pintarMarcador();
    const buena = pr.opciones.find(o => o.ok).t;
    const ultima = turno.i === Motor.RONDAS - 1;
    const res = document.getElementById('resultado');
    res.innerHTML = `
      <div class="marca-acierto ${r.ok ? 'ok' : 'mal'}" role="status">
        ${r.ok ? 'Bien.' : 'Casi.'}
        <span class="puntos">${r.ok ? '+' + r.ganados + ' puntos' : 'Era: ' + esc(buena)}</span>
      </div>
      <div class="cuenta" style="margin-top:9px">
        <h3>La cuenta</h3>
        <pre>${esc(pr.cuenta)}</pre>
        <div class="moraleja"><small>Para llevarte</small><p>${esc(e.moraleja)}</p></div>
      </div>
      <button class="btn-principal" id="seguir" style="margin-top:11px">${ultima ? 'Ver el informe' : 'Siguiente'}</button>`;
    document.getElementById('seguir').addEventListener('click', () => {
      Motor.siguiente(turno);
      if (Motor.terminado(turno)) informe(); else ronda();
    });
    res.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ---------------- Informe ---------------- */
  function informe() {
    respondida = false;
    const nivel = Motor.nivel(turno.puntos);
    const mejor = guardarMejor(turno);
    const fallos = turno.fallos;
    const proximo = Motor.siguienteNivel(turno.puntos);
    pintarMarcador();
    barra.style.width = '100%';
    cab.hidden = false;
    vista.innerHTML = `
      <section class="informe">
        <h2>Informe de turno</h2>
        <p class="titulo-nivel">Terminas como <b>${esc(nivel.nombre)}</b>${mejor && mejor.puntos === turno.puntos ? ' · tu mejor turno hasta ahora' : ''}.</p>
        <div class="resumen">
          <div class="ficha"><small>Puntos</small><b>${turno.puntos.toLocaleString('es-ES')}</b></div>
          <div class="ficha"><small>Aciertos</small><b>${turno.aciertos} de ${Motor.RONDAS}</b></div>
          <div class="ficha"><small>Racha máxima</small><b>${turno.mejorRacha}</b></div>
          <div class="ficha"><small>${proximo ? 'Para ' + esc(proximo.nombre.toLowerCase()) : 'Nivel máximo'}</small><b>${proximo ? (proximo.p - turno.puntos).toLocaleString('es-ES') + ' pts' : 'hecho'}</b></div>
        </div>
        <div class="fallos">
          <h3>Lo que se te escapó</h3>
          ${fallos.length
            ? `<ul>${fallos.map(f => `<li><b>${esc(f.titulo)}</b> · ${esc(f.correcta)}</li>`).join('')}</ul>`
            : '<p class="limpio">Nada. Doce de doce: puedes apagar la línea y marcharte.</p>'}
        </div>
        <p class="nota-final">Los escenarios son ficticios y las cuentas son las que has visto. Los resultados de planta salen de los modelos de line-sim del mismo autor, con datos inventados.</p>
        <button class="btn-principal" id="otro">Otro turno</button>
      </section>`;
    document.getElementById('otro').addEventListener('click', () => {
      turno = Motor.nuevoTurno();
      pintarMarcador();
      ronda();
    });
    window.scrollTo(0, 0);
  }

  portada();
})();
