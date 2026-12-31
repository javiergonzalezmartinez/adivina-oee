/* Pantallas de «Adivina el OEE»: portada, rondas, informe, chuleta, mesa de pruebas y medallas. */
(() => {
  'use strict';
  const { GENTE, TEXTOS } = Datos;
  const { esc, icono, cara } = Dibujo;
  const { nf, nfx, pct } = Motor;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const vista = $('#vista'), cab = $('#cab');
  const URL_JUEGO = 'https://javiergonzalezmartinez.github.io/adivina-oee/';
  const hoy = () => Motor.numeroDia();

  let carnet = Carnet.leer(), turno = null, escena = null, respondida = false, desde = 0;
  Sonido.pon(carnet.sonido);

  function pantalla(clase, html) {
    if (escena) { escena.fin(); escena = null; }
    document.body.className = clase;
    vista.innerHTML = html;
    window.scrollTo(0, 0);
    vista.focus({ preventScroll: true });
  }
  const alPulsar = (s, f) => $$(s).forEach(b => b.addEventListener('click', () => f(b)));

  /* ---------------- Cabecera ---------------- */
  function botonSonido() { return `<button class="redondo" id="son" aria-label="Sonido" aria-pressed="${carnet.sonido}">${icono(carnet.sonido ? 'sonido' : 'mudo')}</button>`; }
  function enchufaSonido() {
    $('#son').addEventListener('click', ev => {
      carnet.sonido = !carnet.sonido; Sonido.pon(carnet.sonido); Carnet.guardar(carnet); Sonido.suena('toque');
      ev.currentTarget.innerHTML = icono(carnet.sonido ? 'sonido' : 'mudo'); ev.currentTarget.setAttribute('aria-pressed', carnet.sonido);
    });
  }
  function cabPartida() {
    const t = turno, n = t.cola.length;
    const nombre = { turno: 'Turno', diario: `Parte del día nº ${t.numero}`, sinparar: 'Sin parar', tema: t.tema ? Motor.TEMAS[t.tema].nombre : '' }[t.modo];
    const marcas = t.modo === 'sinparar'
      ? `<div class="averias" role="img" aria-label="${t.fallos} averías de ${Motor.AVERIAS_MAX}">${[0, 1, 2].map(i => `<i class="${i < t.fallos ? 'mal' : ''}"></i>`).join('')}<span>${t.aciertos} aciertos</span></div>`
      : `<div class="pasos" role="img" aria-label="Pregunta ${Math.min(t.i + 1, n)} de ${n}">${t.cola.map((_, i) => `<i class="${t.historia[i] ? t.historia[i].nota : i === t.i ? 'va' : ''}"></i>`).join('')}</div>`;
    cab.innerHTML = `<div class="ancho">
      <button class="redondo" id="salir" aria-label="Salir de la partida">${icono('salir')}</button>
      <div class="centro"><small>${esc(nombre)}</small>${marcas}</div>
      <div class="marcador"><b id="m-puntos">${nf(t.puntos, 0)}</b><small class="${t.racha >= 3 ? 'viva' : ''}">${t.racha > 1 ? `racha ×${t.racha}` : 'puntos'}</small></div>
      ${botonSonido()}</div>`;
    enchufaSonido();
    let seguro = false;
    $('#salir').addEventListener('click', ev => {
      if (seguro || !t.historia.length) return portada();
      seguro = true; const b = ev.currentTarget;
      b.classList.add('seguro'); b.textContent = '¿Salir?';
      setTimeout(() => { if (b.isConnected) { seguro = false; b.classList.remove('seguro'); b.innerHTML = icono('salir'); } }, 2600);
    });
  }
  function cabPagina(titulo) {
    cab.innerHTML = `<div class="ancho"><button class="redondo" id="volver" aria-label="Volver a la portada">${icono('volver')}</button><div class="centro"><b>${esc(titulo)}</b></div>${botonSonido()}</div>`;
    enchufaSonido(); $('#volver').addEventListener('click', portada);
  }

  /* ---------------- Portada ---------------- */
  function portada() {
    turno = null;
    const c = carnet, niv = Motor.nivel(c.puntos), prox = Motor.siguienteNivel(c.puntos);
    const hecho = c.dia && c.dia.numero === hoy() ? c.dia : null, racha = Carnet.rachaViva(c, hoy());
    const k = prox ? (c.puntos - niv.p) / (prox.p - niv.p) : 1;
    cab.innerHTML = `<div class="ancho"><div class="centro"></div>${botonSonido()}</div>`; enchufaSonido();
    pantalla('en-portada', `
      <section class="heroe"><canvas aria-hidden="true"></canvas>
        <div class="rotulo"><h1>Adivina <br>el <span>OEE</span></h1><p>${esc(TEXTOS.lema)}</p></div>
      </section>
      <section class="portada">
        <div class="principal">
          <button class="btn" id="ir-turno">Empezar turno<small>12 preguntas, de fácil a difícil</small></button>
          <p class="que">${esc(TEXTOS.que)}</p>
          <div class="carnet"><div><small>Tu carnet</small><b>${esc(niv.nombre)}</b></div>
            <div class="via"><i style="width:${(k * 100).toFixed(0)}%"></i></div>
            <small>${prox ? `${nf(c.puntos, 0)} puntos · te faltan ${nf(prox.p - c.puntos, 0)} para ${esc(prox.nombre.toLowerCase())}` : `${nf(c.puntos, 0)} puntos · no se puede subir más`}</small></div>
        </div>
        <div class="modos">
          <button class="modo dia" id="ir-dia">${icono('diario')}<span><b>Parte del día</b><small>${hecho ? `Hecho: ${hecho.aciertos} de 6. Mañana, otro` : 'Seis preguntas, las mismas para todos'}</small></span>${racha > 1 ? `<em>${racha} días</em>` : ''}</button>
          <button class="modo" id="ir-sinparar">${icono('sinparar')}<span><b>Sin parar</b><small>${c.mejorSinParar ? `Tu marca: ${c.mejorSinParar} aciertos` : 'Hasta la tercera avería'}</small></span></button>
          <button class="modo" id="ir-temas">${icono('tema')}<span><b>Entrenar un tema</b><small>Ocho preguntas de lo que elijas</small></span></button>
          <div class="utiles">
            <button id="ir-chuleta">${icono('chuleta')}Chuleta</button>
            <button id="ir-mesa">${icono('mesa')}Mesa de pruebas</button>
            <button id="ir-medallas">${icono('medalla')}Medallas ${c.medallas.length}/${Carnet.MEDALLAS.length}</button>
          </div>
        </div>
        <p class="aviso">${esc(TEXTOS.aviso)}</p>
      </section>`);
    const ks = innerWidth > 700
      ? [['tanque', 1, 2], ['prensa', 1, 1.5], ['robot', 2, 3.2], ['cabina', 1, 1.6], ['mesa', 1, 1.4], ['envase', 1, 1.2], ['palet', 1, 1.1]]
      : [['prensa', 1, 1.5], ['robot', 2, 3.4], ['horno', 1, 1.4], ['palet', 1, 1.2]];
    escena = Escena.crear($('.heroe canvas'), { demo: true, estaciones: ks.map(([kk, m, min]) => ({ k: kk, m, min })) });
    alPulsar('#ir-turno', () => empezar(Motor.nuevoTurno(Math.random, carnet.vistos)));
    alPulsar('#ir-dia', () => (hecho ? diaHecho(hecho) : empezar(Motor.turnoDiario(hoy()))));
    alPulsar('#ir-sinparar', () => empezar(Motor.sinParar(Math.random, carnet.vistos)));
    alPulsar('#ir-temas', temas); alPulsar('#ir-chuleta', chuleta); alPulsar('#ir-mesa', mesa); alPulsar('#ir-medallas', medallas);
  }

  function empezar(t) { Sonido.suena('toque'); turno = t; ronda(); }

  /* ---------------- Ronda ---------------- */
  const conEscena = (e, p) => e.linea ? p.estaciones : p.escena ? p.escena.k.map((k, i) => ({ k, m: 1, min: i === p.escena.atasco ? 1.7 : 1 })) : null;

  function estacionesHTML(e, pulsables) {
    return `<ol class="estaciones">${e.linea.map((x, i) => {
      const dentro = `<b>${esc(x.n)}</b><span>${x.m} ${x.m === 1 ? 'máquina' : 'máquinas'}</span><strong>${nf(x.min, 1)}<small> min/pieza</small></strong>${x.parada != null ? `<em class="${x.parada ? '' : 'nada'}">${x.parada ? Math.round(x.parada * 100) + ' % parada' : 'sin paradas'}</em>` : ''}<u></u>`;
      return `<li>${pulsables ? `<button type="button" data-k="${i}">${dentro}</button>` : `<div>${dentro}</div>`}</li>`;
    }).join('')}</ol>`;
  }
  function parteHTML(e) {
    if (e.tipo === 'duelo') {
      const f = [['Averías', 'averia', ' min'], ['Cambios', 'cambio', ' min'], ['Piezas hechas', 'piezas', ''], ['Rechazadas', 'rechazadas', '']];
      return `<div class="hoja"><table><thead><tr><td></td>${e.turnos.map(t => `<th scope="col">${esc(t.nombre.replace('Turno de ', ''))}</th>`).join('')}</tr></thead><tbody>${f.map(([n, k, u]) => `<tr><th scope="row">${n}</th>${e.turnos.map(t => `<td>${nf(t[k], 0)}${u}</td>`).join('')}</tr>`).join('')}</tbody></table><p>Los dos, 480 minutos con un ciclo ideal de ${nfx(e.turnos[0].ciclo, 2)} min/pieza.</p></div>`;
    }
    const fs = Motor.fichas(e);
    return fs.length ? `<dl class="hoja ${fs.length > 4 ? 'seis' : ''}">${fs.map(f => `<div class="${f.v === '¿?' ? 'falta' : ''}"><dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join('')}</dl>` : '';
  }

  function ronda() {
    respondida = false;
    const e = Motor.actual(turno), p = Motor.prep(turno), g = GENTE[e.quien];
    if (!e) return informe();
    cabPartida();
    const est = conEscena(e, p), verdad = p.formato === 'verdad';
    pantalla('en-ronda', `
      <section class="ronda ${est ? 'con-linea' : ''} ${e.tipo}">
        <div class="izq">
          <div class="cab-ronda"><span>${esc(e.planta)}</span><span>${esc(Motor.TIPOS[e.tipo].nombre)}</span></div>
          <h2>${esc(e.titulo)}</h2>
          <div class="habla"><div id="cara">${cara(e.quien)}</div><div class="globo"><small>${esc(g.nombre)} · ${esc(g.cargo)}</small><p class="${verdad ? 'frase' : ''}">${esc(e.enunciado)}</p></div></div>
          ${est ? `<div class="nave"><canvas aria-hidden="true"></canvas>${e.linea ? estacionesHTML(e, p.formato === 'estacion') : ''}</div>` : ''}
          ${e.linea ? '' : parteHTML(e)}
        </div>
        <div class="der">
          <h3 class="pregunta">${esc(e.pregunta)}${p.formato === 'estacion' ? ' <small>Toca la estación</small>' : ''}</h3>
          ${p.formato === 'dial' ? `<div class="dial">${Dibujo.aguja()}
              <output id="lectura">50 %</output>
              <div class="mandos"><button type="button" data-d="-1" aria-label="Bajar uno">−</button><input type="range" id="rango" min="0" max="100" step="1" value="50" aria-label="OEE estimado, en tanto por ciento"><button type="button" data-d="1" aria-label="Subir uno">+</button></div>
              <button class="btn" id="fijar">Fijar la aguja</button></div>`
            : p.formato === 'estacion' ? ''
              : `<div class="opciones ${verdad ? 'dos' : ''}">${p.opciones.map((o, k) => `<button type="button" data-k="${k}"><span class="n">${verdad ? (k ? '✗' : '✓') : k + 1}</span><span class="t">${esc(o.t)}</span></button>`).join('')}</div>`}
          <div id="pista"><button type="button" class="pedir">${icono('pista')}Pedir una pista<small>es una parada: puntúas la mitad</small></button></div>
          <div id="resultado"></div>
        </div>
      </section>
      <div id="pie" hidden></div>`);
    if (est) escena = Escena.crear($('.nave canvas'), { estaciones: est, cuello: e.linea ? p.cuello : p.escena.atasco, color: e.color });
    $$('.ronda [data-k]').forEach(b => b.addEventListener('click', () => responder(Number(b.dataset.k))));
    if (p.formato === 'dial') prepararDial();
    $('.pedir').addEventListener('click', pista);
    desde = performance.now();
  }

  function pista() {
    if (respondida || !$('.pedir')) return;
    $('#pista').innerHTML = `<p class="pista" role="status">${icono('pista')}<span>${esc(Motor.pedirPista(turno))}</span></p>`;
    Sonido.suena('toque');
  }

  function prepararDial() {
    const svg = $('.dial svg'), r = $('#rango'), o = $('#lectura');
    const pinta = () => { Dibujo.pon(svg, +r.value); o.textContent = r.value + ' %'; };
    const lleva = ev => { if (respondida) return; r.value = Math.round(Dibujo.valorEn(svg, ev.clientX, ev.clientY)); pinta(); };
    Dibujo.pon(svg, 0, 'real'); pinta();
    r.addEventListener('input', pinta);
    svg.addEventListener('pointerdown', ev => { svg.setPointerCapture(ev.pointerId); lleva(ev); });
    svg.addEventListener('pointermove', ev => { if (svg.hasPointerCapture(ev.pointerId)) lleva(ev); });
    $$('.mandos [data-d]').forEach(b => b.addEventListener('click', () => { r.value = +r.value + +b.dataset.d; pinta(); }));
    $('#fijar').addEventListener('click', () => responder(+r.value));
  }

  function cuentaHTML(p) {
    const pasos = p.pasos.length ? `<ol class="pasos-cuenta">${p.pasos.map(s => `<li class="${s.c}"><span>${esc(s.k)}</span><code>${esc(s.op)}</code><b>${esc(s.r)}</b></li>`).join('')}</ol>` : '';
    const dib = p.dibujo === 'cascada' ? Dibujo.cascada(p.parte, nf) : p.dibujo === 'barras' ? Dibujo.barras(p.barras, /%/.test(p.barras[0].t) ? 100 : 0) : p.dibujo === 'little' ? Dibujo.little(p.little) : '';
    return pasos + dib + p.cierre.split('\n\n').map(x => `<p>${esc(x).replace(/\n/g, '<br>')}</p>`).join('');
  }

  function responder(resp) {
    if (respondida) return;
    respondida = true;
    const e = Motor.actual(turno), p = Motor.prep(turno), g = GENTE[e.quien];
    const r = Motor.responder(turno, resp, (performance.now() - desde) / 1000);
    const bien = r.ok ? 'ok' : r.nota === 'casi' ? 'casi' : 'mal';
    Sonido.suena(r.nota);
    if (navigator.vibrate) navigator.vibrate(r.ok ? 18 : [30, 50, 30]);
    if ($('.pedir')) $('#pista').remove();
    $$('.ronda [data-k]').forEach(b => {
      const k = +b.dataset.k; b.disabled = true;
      b.classList.add(k === r.correcta ? 'ok' : k === resp ? 'mal' : 'apagada');
    });
    $('#cara').innerHTML = cara(e.quien, r.ok ? 'ok' : 'mal');

    if (p.formato === 'dial') {
      const svg = $('.dial svg'); svg.classList.add('vista'); Dibujo.margen(svg, p.valor, 5); Dibujo.pon(svg, p.valor, 'real');
      $('#rango').disabled = true; $('#fijar').remove(); $('.mandos').remove();
      $('#lectura').innerHTML = `Tú, ${nf(resp, 0)} % · <b>real, ${nf(p.valor, 1)} %</b>`;
    }
    if (escena) {
      escena.arranca(e.linea ? p.cuello : p.escena.atasco, p.despues || null);
      if (e.linea) {
        const caps = p.despues || p.estaciones, max = Math.max(...caps.map(x => x.cap));
        $$('.estaciones li').forEach((li, i) => {
          li.classList.toggle('manda', i === p.cuello); li.classList.toggle('nueva', i === p.refuerzo);
          $('u', li).innerHTML = `<i style="--v:${(caps[i].cap / max * 100).toFixed(0)}%"></i><b>${nf(caps[i].cap, 1)}/h</b>`;
          if (i === p.refuerzo) $('span', li).textContent = `${caps[i].m} máquinas`;
        });
      }
    }

    const mia = p.formato === 'dial' ? null : p.opciones[resp], buena = p.formato === 'dial' ? `${nf(p.valor, 1)} %` : p.opciones[r.correcta].t;
    const titular = { ok: 'Bien', clavado: 'Clavado', casi: 'Por poco', mal: p.formato === 'verdad' ? `Es ${buena.toLowerCase()}` : `Era: ${buena}` }[r.nota];
    const porque = r.ok ? '' : p.formato === 'dial' ? `Te has ido ${nf(r.error, 0)} puntos. Se da por buena a menos de 5.` : mia.porque;
    const frases = GENTE[e.quien][r.ok ? 'ok' : 'mal'];
    $('#resultado').innerHTML = `
      ${porque ? `<p class="porque ${bien}">${esc(porque)}</p>` : ''}
      <div class="cuenta"><h3>${p.pasos.length ? 'La cuenta' : 'Por qué'}</h3>${cuentaHTML(p)}</div>
      <p class="moraleja"><small>Para llevarte</small>${esc(e.moraleja)}</p>
      <p class="dice">«${esc(frases[turno.i % frases.length])}» <small>${esc(g.nombre)}</small></p>`;
    cabPartida();
    const fin = turno.modo === 'sinparar' ? turno.fallos >= Motor.AVERIAS_MAX : turno.i === turno.cola.length - 1;
    const pie = $('#pie');
    pie.hidden = false; pie.className = bien;
    pie.innerHTML = `<div class="ancho"><div role="status"><b>${esc(titular)}</b><small>${r.ganados ? `+${r.ganados} puntos${turno.racha > 2 && r.ok ? ` · racha ×${turno.racha}` : ''}` : turno.modo === 'sinparar' ? `Avería ${turno.fallos} de ${Motor.AVERIAS_MAX}` : p.pasos.length ? 'Mira la cuenta' : 'Mira por qué'}</small></div><button class="btn" id="seguir">${fin ? 'Ver informe' : 'Siguiente'}</button></div>`;
    $('#seguir').addEventListener('click', seguir);
    $('#seguir').focus({ preventScroll: true });
    // en el móvil: con línea dibujada se enseña el atasco; sin ella, la explicación
    const ver = innerWidth < 900 && (escena ? $('.nave') : p.formato === 'dial' ? $('.dial') : $('.opciones'));
    if (ver) window.scrollTo({ top: ver.getBoundingClientRect().top + scrollY - cab.offsetHeight - 10, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function seguir() { if (Motor.siguiente(turno)) ronda(); else informe(); }

  /* ---------------- Informe ---------------- */
  function textoCompartir(numero, notas, oee, racha) {
    const cuadros = notas.map(n => ({ ok: '🟩', clavado: '🎯', casi: '🟨', mal: '🟥' }[n])).join('');
    return `Adivina el OEE · parte nº ${numero}\n${cuadros}\nMi OEE: ${nf(oee * 100, 0)} %${racha > 1 ? ` · ${racha} días seguidos` : ''}\n${URL_JUEGO}`;
  }
  function enchufaCompartir(texto) {
    const b = $('#compartir'); if (!b) return;
    b.addEventListener('click', async () => {
      try {
        if (navigator.share && matchMedia('(pointer: coarse)').matches) return await navigator.share({ text: texto });
        await navigator.clipboard.writeText(texto); b.lastChild.textContent = 'Copiado';
      } catch (err) { if (err.name !== 'AbortError') { const t = $('#texto-compartir'); t.hidden = false; t.value = texto; t.select(); } }
    });
  }
  const BOTON_COMPARTIR = `<button class="btn claro" id="compartir">${icono('compartir')}<span>Compartir resultado</span></button><textarea id="texto-compartir" rows="4" readonly hidden aria-label="Resultado para copiar"></textarea>`;

  const juicio = o => o.OEE >= 0.85 ? 'De manual. Vete a casa antes de que te pongan otro turno.'
    : o.OEE >= 0.65 ? 'Buen turno. Muchas fábricas firmarían ese número.'
      : o.OEE >= 0.45 ? 'Turno normalito, con margen y sin drama.' : 'Turno para olvidar. Mañana será otro.';
  function consejo(o) {
    const [n] = [['A', o.A], ['P', o.P], ['Q', o.Q]].sort((a, b) => a[1] - b[1])[0];
    return { A: 'Lo que más te resta son las pistas: cada una cuenta como veinte segundos de parada.', P: 'Lo que más te resta es el ritmo. Con más práctica irás más rápido sin correr.', Q: 'Lo que más te resta son los fallos. Abre en el repaso las preguntas en rojo.' }[n];
  }

  function informe() {
    const t = turno, o = Motor.oeePropio(t), fiesta = Carnet.anotar(carnet, t);
    Carnet.guardar(carnet);
    cabPagina({ turno: 'Informe de turno', diario: `Parte del día nº ${t.numero}`, sinparar: 'Se acabó la línea', tema: 'Informe de entrenamiento' }[t.modo]);
    pantalla('en-informe', `
      <section class="informe">
        <div class="izq">
          <div class="tuoee" id="tuoee">
            <h2>¿Y tu OEE?</h2>
            <p>Hemos medido tu turno como el de una máquina: pistas, ritmo y aciertos. ¿Qué número te pones?</p>
            <div class="dial">${Dibujo.aguja()}<output id="lectura">50 %</output>
              <div class="mandos"><button type="button" data-d="-1" aria-label="Bajar uno">−</button><input type="range" id="rango" min="0" max="100" value="50" aria-label="Tu OEE estimado, en tanto por ciento"><button type="button" data-d="1" aria-label="Subir uno">+</button></div>
              <button class="btn" id="fijar">Ver mi OEE</button></div>
          </div>
          ${fiesta.subida ? `<p class="fiesta"><b>Asciendes a ${esc(fiesta.subida.toLowerCase())}</b></p>` : ''}
          ${fiesta.record ? '<p class="fiesta"><b>Nueva marca personal</b></p>' : ''}
          ${fiesta.medallas.map(m => `<p class="fiesta">${icono('medalla')}<span><b>${esc(m.nombre)}</b> ${esc(m.texto)}</span></p>`).join('')}
        </div>
        <div class="der">
          <dl class="resumen"><div><dt>Puntos</dt><dd>${nf(t.puntos, 0)}</dd></div><div><dt>Aciertos</dt><dd>${t.aciertos}<small> de ${t.historia.length}</small></dd></div><div><dt>Mejor racha</dt><dd>${t.mejorRacha}</dd></div></dl>
          <h3>Repaso del turno</h3>
          <div class="repaso">${t.historia.map(h => {
            const e = t.cola[h.i], p = t.preparadas[h.i], b = p.formato === 'dial' ? nf(p.valor, 1) + ' %' : p.opciones.find(x => x.ok).t;
            return `<details class="${h.nota}"><summary><i></i><span><b>${esc(e.titulo)}</b><small>${esc(Motor.TIPOS[e.tipo].nombre)}</small></span></summary><div class="cuenta"><p class="frase-repaso">${esc(e.enunciado)}</p><p><b>${esc(e.pregunta)}</b> ${esc(b)}</p>${cuentaHTML(p)}<p class="moraleja">${esc(e.moraleja)}</p></div></details>`;
          }).join('')}</div>
          ${t.modo === 'diario' ? BOTON_COMPARTIR : ''}
          <button class="btn" id="otra">${{ turno: 'Otro turno', diario: 'Empezar un turno completo', sinparar: 'Intentarlo otra vez', tema: 'Otras ocho' }[t.modo]}</button>
          <button class="btn claro" id="inicio">Volver a la portada</button>
        </div>
      </section>`);
    Sonido.suena('fin');
    respondida = false; prepararMio(o, t);
    enchufaCompartir(textoCompartir(t.numero, t.historia.map(h => h.nota), o.OEE, carnet.rachaDia));
    $('#inicio').addEventListener('click', portada);
    $('#otra').addEventListener('click', () => empezar({
      turno: () => Motor.nuevoTurno(Math.random, carnet.vistos), diario: () => Motor.nuevoTurno(Math.random, carnet.vistos),
      sinparar: () => Motor.sinParar(Math.random, carnet.vistos), tema: () => Motor.turnoTema(t.tema, Math.random, carnet.vistos)
    }[t.modo]()));
  }

  function prepararMio(o, t) {
    prepararDial();
    const viejo = $('#fijar'), b = viejo.cloneNode(true); viejo.replaceWith(b);
    b.addEventListener('click', () => {
      respondida = true;
      const mio = +$('#rango').value, svg = $('.dial svg'), dif = Math.abs(mio - o.OEE * 100);
      svg.classList.add('vista'); Dibujo.pon(svg, o.OEE * 100, 'real');
      $('.mandos').remove(); b.remove();
      $('#lectura').innerHTML = `<b>${nf(o.OEE * 100, 0)} %</b>`;
      $('#tuoee h2').textContent = dif <= 5 ? 'Te conoces bien' : mio > o.OEE * 100 ? 'Te veías mejor' : 'Eres mejor de lo que crees';
      $('#tuoee > p').textContent = `Tú decías ${nf(mio, 0)} %. ${juicio(o)}`;
      $('#tuoee').insertAdjacentHTML('beforeend', Dibujo.barras([
        { n: 'Disponibilidad', v: o.A * 100, t: nf(o.A * 100, 0) + ' %', c: 'disp' },
        { n: 'Rendimiento', v: o.P * 100, t: nf(o.P * 100, 0) + ' %', c: 'rend' },
        { n: 'Calidad', v: o.Q * 100, t: nf(o.Q * 100, 0) + ' %', c: 'cal' }], 100)
        + `<p class="nota">${t.pistas} ${t.pistas === 1 ? 'pista' : 'pistas'} · ${nf(t.segundos / t.historia.length, 0)} segundos por respuesta, con ${nf(t.ideal / t.historia.length, 0)} de ciclo ideal · ${t.aciertos} de ${t.historia.length} aciertos${t.casi ? ` y ${t.casi} por poco, que ${t.casi === 1 ? 'cuenta' : 'cuentan'} la mitad` : ''}.${o.OEE < 0.995 ? ' ' + consejo(o) : ''}</p>`);
      Sonido.suena(dif <= 5 ? 'clavado' : 'ok');
    });
  }

  function diaHecho(d) {
    cabPagina(`Parte del día nº ${d.numero}`);
    pantalla('en-pagina', `<section class="pagina dia-hecho"><h2>Parte entregado</h2>
      <div class="cuadros" role="img" aria-label="${d.aciertos} aciertos de 6">${d.notas.map(n => `<i class="${n}"></i>`).join('')}</div>
      <p>${d.aciertos} de 6, con un OEE del ${nf(d.oee * 100, 0)} %. ${carnet.rachaDia > 1 ? `Llevas ${carnet.rachaDia} días seguidos. ` : ''}Mañana hay otro.</p>
      ${BOTON_COMPARTIR}<button class="btn" id="otra">Empezar un turno completo</button></section>`);
    enchufaCompartir(textoCompartir(d.numero, d.notas, d.oee, carnet.rachaDia));
    $('#otra').addEventListener('click', () => empezar(Motor.nuevoTurno(Math.random, carnet.vistos)));
  }

  /* ---------------- Entrenar ---------------- */
  function temas() {
    cabPagina('Entrenar un tema');
    pantalla('en-pagina', `<section class="pagina"><h2>¿Qué quieres practicar?</h2><div class="lista-temas">${Object.entries(Motor.TEMAS).map(([id, t]) => {
      const r = Object.keys(Motor.TIPOS).filter(k => Motor.TIPOS[k].tema === id).map(k => carnet.tipos[k] || [0, 0]).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
      return `<button data-t="${id}"><b>${esc(t.nombre)}</b><small>${esc(t.texto)}</small><div class="via"><i style="width:${r[1] ? r[0] / r[1] * 100 : 0}%"></i></div><small>${r[1] ? `${r[0]} aciertos de ${r[1]}` : 'Sin estrenar'}</small></button>`;
    }).join('')}</div></section>`);
    alPulsar('[data-t]', b => empezar(Motor.turnoTema(b.dataset.t, Math.random, carnet.vistos)));
  }

  /* ---------------- Chuleta ---------------- */
  const CHULETA = [
    ['Capacidad de una estación', 'máquinas × 60 ÷ minutos por pieza', 'Piezas por hora que puede sacar. Si se para, quítale el tanto por ciento que está parada. Dos máquinas a 3 minutos sacan 40 por hora.'],
    ['Cuello de botella', 'la estación con menos capacidad', 'Manda en toda la línea. Las de antes hacen cola delante de él y las de después esperan. Si lo mejoras, pasa a mandar la siguiente más lenta.'],
    ['OEE', 'disponibilidad × rendimiento × calidad', 'La parte del turno que acabó siendo producto bueno. Atajo: piezas buenas × ciclo ideal ÷ minutos de turno.'],
    ['Disponibilidad', 'tiempo en marcha ÷ tiempo de turno', 'La bajan las averías y los cambios de producto.'],
    ['Rendimiento', 'ciclo ideal × piezas hechas ÷ tiempo en marcha', 'Lo bajan las microparadas y la velocidad reducida. Si pasa del 100 %, el ciclo ideal está mal.'],
    ['Calidad', 'piezas buenas ÷ piezas hechas', 'Buenas a la primera. Las repasadas no cuentan.'],
    ['Ley de Little', 'plazo = lotes dentro ÷ lotes al día', 'Para tardar menos sin ir más rápido, ten menos cosas empezadas.'],
    ['Takt time', 'tiempo útil ÷ piezas pedidas', 'El ritmo que pide el cliente. Si el ciclo del cuello es mayor, no llegas.'],
    ['TEEP', 'OEE × horas de turno ÷ 24', 'Lo mismo que el OEE, pero sobre el día entero. Dice cuánta máquina te queda sin usar.'],
    ['SMED', 'preparar antes de parar', 'Método para acortar los cambios: todo lo que se pueda hacer con la máquina en marcha, se hace con la máquina en marcha.']
  ];
  function chuleta() {
    cabPagina('Chuleta');
    pantalla('en-pagina', `<section class="pagina"><h2>Todo lo que hace falta saber</h2><dl class="chuleta">${CHULETA.map(([k, f, x]) => `<div><dt>${esc(k)}</dt><dd><code>${esc(f)}</code>${esc(x)}</dd></div>`).join('')}</dl><button class="btn" id="a-mesa">Probarlo en la mesa</button></section>`);
    alPulsar('#a-mesa', mesa);
  }

  /* ---------------- Mesa de pruebas ---------------- */
  function mesa() {
    const v = { turno: 480, averia: 45, cambio: 30, ciclo: 1, piezas: 360, rechazadas: 15 };
    const M = [['averia', 'Averías', 0, 200, 5, ' min'], ['cambio', 'Cambios', 0, 200, 5, ' min'], ['ciclo', 'Ciclo ideal', 0.2, 4, 0.1, ' min/pieza'], ['piezas', 'Piezas hechas', 10, 2400, 1, ''], ['rechazadas', 'Rechazadas', 0, 400, 1, '']];
    cabPagina('Mesa de pruebas');
    pantalla('en-pagina', `<section class="pagina mesa"><div class="izq"><h2>Mueve y mira qué pasa</h2><p>Un turno de 480 minutos. Prueba con los números de tu máquina: no se envían ni se guardan.</p>
      <div class="dial">${Dibujo.aguja()}<output id="lectura"></output></div>
      ${M.map(([k, n, a, b, s]) => `<label><span>${n}</span><output id="o-${k}"></output><input type="range" id="v-${k}" min="${a}" max="${b}" step="${s}" value="${v[k]}"></label>`).join('')}</div>
      <div class="der"><div id="salida"></div></div></section>`);
    const svg = $('.dial svg'); Dibujo.pon(svg, 0, 'real');
    const pinta = () => {
      for (const [k, , , , s, u] of M) { v[k] = +$('#v-' + k).value; $('#o-' + k).textContent = nf(v[k], s < 1 ? 1 : 0) + u; }
      const malas = Math.min(v.rechazadas, v.piezas), p = Motor.parte({ ...v, rechazadas: malas });
      Dibujo.pon(svg, Math.min(100, p.OEE * 100)); $('#lectura').textContent = pct(p.OEE);
      $('#salida').innerHTML = (malas < v.rechazadas ? '<p class="porque mal">Hay más rechazos que piezas hechas.</p>' : p.P > 1.0001
        ? `<p class="porque mal">El rendimiento sale al ${nf(p.P * 100, 0)} %. En ${nf(p.corre, 0)} minutos en marcha caben ${nf(Math.floor(p.corre / v.ciclo + 1e-9), 0)} piezas como mucho: o sobran piezas o el ciclo ideal está mal medido.</p>` : Dibujo.cascada(p, nf))
        + Dibujo.barras([['Disponibilidad', p.A, 'disp'], ['Rendimiento', p.P, 'rend'], ['Calidad', p.Q, 'cal']].map(([n, x, c]) => ({ n, v: Math.min(x, 1) * 100, t: pct(x), c })), 100);
    };
    $$('.mesa input').forEach(i => i.addEventListener('input', pinta)); pinta();
  }

  /* ---------------- Medallas ---------------- */
  function medallas() {
    cabPagina('Medallas');
    const c = carnet;
    pantalla('en-pagina', `<section class="pagina"><h2>${c.medallas.length} de ${Carnet.MEDALLAS.length}</h2>
      <p>${c.total ? `Llevas ${nf(c.aciertos, 0)} aciertos de ${nf(c.total, 0)} preguntas${c.mejorOEE ? ` y tu mejor OEE es del ${nf(c.mejorOEE * 100, 0)} %` : ''}.` : 'Acaba un turno y cae la primera.'}</p>
      <ul class="medallas">${Carnet.MEDALLAS.map(m => `<li class="${c.medallas.includes(m.id) ? 'si' : ''}">${icono('medalla')}<b>${esc(m.nombre)}</b><small>${esc(m.texto)}</small></li>`).join('')}</ul></section>`);
  }

  /* ---------------- Teclado ---------------- */
  document.addEventListener('keydown', ev => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || !document.body.classList.contains('en-ronda')) return;
    if (!respondida && /^[1-4]$/.test(ev.key)) { const b = $(`.ronda [data-k="${ev.key - 1}"]`); if (b) b.click(); }
    else if (!respondida && ev.key.toLowerCase() === 'p') pista();
    else if (ev.key === 'Enter' && respondida && ev.target.id !== 'seguir' && !ev.target.closest('button')) seguir();
  });

  portada();
})();
