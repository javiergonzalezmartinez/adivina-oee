/* Dibujos en SVG y HTML: personajes, aguja del OEE, cascada de minutos, barras y lotes. */
const Dibujo = (() => {
  'use strict';
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  /* ---------- Personajes ---------- */
  const casco = (a, b) => `<path d="M14 27a18 17 0 0 1 36 0z" fill="${a}"/><path d="M28 10h8v10h-8z" fill="${b}"/><rect x="11" y="25" width="42" height="4.5" rx="2.2" fill="${b}"/>`;
  const GENTE = {
    paqui: { fondo: '#f2c063', piel: '#eab992', ropa: '#2f6f8f', antes: '<path d="M13 28c-3 14 0 22 5 25h28c5-3 8-11 5-25z" fill="#5a3322"/>', extra: casco('#f4f1e8', '#d8d2c0') + '<circle cx="17" cy="42" r="2" fill="#e06a35"/><circle cx="47" cy="42" r="2" fill="#e06a35"/>' },
    julian: { fondo: '#9fc3b1', piel: '#d9a37b', ropa: '#35566b', extra: casco('#ffb02e', '#dd8f12') + '<path d="M22 43c3-4 8-3 10-1 2-2 7-3 10 1-3 3-8 3-10 1-2 2-7 2-10-1z" fill="#4a4038"/>', boca: 49 },
    vero: { fondo: '#b9cfe0', piel: '#f0c7a5', ropa: '#f7f8f6', antes: '<path d="M14 26C10 40 13 52 17 55h30c4-3 7-15 3-29z" fill="#a5472d"/>', extra: '<path d="M15 32c0-14 8-20 17-20s17 6 17 20c-4-3-6-8-7-11-6 5-18 6-22 4-1 3-3 5-5 7z" fill="#a5472d"/><g fill="none" stroke="#23282a" stroke-width="1.7"><circle cx="25" cy="36" r="5.2"/><circle cx="39" cy="36" r="5.2"/><path d="M30 36h4"/></g>' },
    anselmo: { fondo: '#d9b8a6', piel: '#e9b591', ropa: '#2b333b', antes: '', extra: '<path d="M14 36c-2-6 0-11 3-13l2 11zM50 36c2-6 0-11-3-13l-2 11z" fill="#d9dcdc"/><path d="M20 30l8-1.6M44 30l-8-1.6" stroke="#b9bdbd" stroke-width="2.4" stroke-linecap="round"/><path d="M29 57l3 4 3-4 1 7h-8z" fill="#c4442d"/>' },
    nacho: { fondo: '#e9a58c', piel: '#eebb95', ropa: '#4b6fb0', extra: '<path d="M15 31C13 15 24 9 34 11c10-1 17 7 15 20-3-2-4-6-5-9-8 1-16-1-20-4-3 4-7 8-9 13z" fill="#2c2420"/><path d="M50 34v7c0 3-3 5-8 6" stroke="#23282a" stroke-width="2" fill="none"/><rect x="47.500" y="30" width="5" height="9" rx="2.500" fill="#23282a"/>' },
    merche: { fondo: '#c5b6dd', piel: '#c98f68', ropa: '#7a3f6d', antes: '<circle cx="32" cy="12" r="8" fill="#26201f"/>', extra: '<path d="M14 33c-1-14 8-20 18-20s19 6 18 20c-3-4-5-8-6-11-8 2-17 2-24 0-1 3-3 7-6 11z" fill="#26201f"/><path d="M40 9l10-5" stroke="#f2c063" stroke-width="2.600" stroke-linecap="round"/>' }
  };
  function cara(id, gesto = 'habla') {
    const g = GENTE[id], y = g.boca || 45;
    const boca = gesto === 'ok' ? `<path d="M25 ${y - 1}q7 8 14 0z" fill="#fff" stroke="#6b2f22" stroke-width="1.500"/>`
      : gesto === 'mal' ? `<path d="M26 ${y + 2.5}q6-5 12 0" fill="none" stroke="#6b2f22" stroke-width="2" stroke-linecap="round"/>`
        : `<path d="M27 ${y}q5 3 10 0" fill="none" stroke="#6b2f22" stroke-width="2" stroke-linecap="round"/>`;
    return `<svg class="cara" viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="16" fill="${g.fondo}"/>${g.antes || ''}
      <path d="M10 64c1-9 9-12 22-12s21 3 22 12z" fill="${g.ropa}"/><rect x="27" y="46" width="10" height="10" rx="4" fill="${g.piel}"/>
      <ellipse cx="32" cy="35" rx="15.500" ry="17" fill="${g.piel}"/>
      <g class="ojos" fill="#23282a"><circle cx="25" cy="36" r="2.100"/><circle cx="39" cy="36" r="2.100"/></g>${boca}${g.extra}</svg>`;
  }

  /* ---------- Aguja ---------- */
  const R = 88, CX = 110, CY = 108;
  const punto = (v, r) => { const a = Math.PI * (1 - v / 100); return [CX + Math.cos(a) * r, CY - Math.sin(a) * r]; };
  function arco(a, b, r) { const [x, y] = punto(a, r), [X, Y] = punto(b, r); return `M${x.toFixed(2)} ${y.toFixed(2)}A${r} ${r} 0 0 1 ${X.toFixed(2)} ${Y.toFixed(2)}`; }
  /* La posición se mueve con pon(svg, valor); `real` es una segunda aguja que se descubre al final. */
  function aguja() {
    const zonas = [[0, 40, '#d9543f'], [40, 60, '#e98a35'], [60, 75, '#efbe45'], [75, 85, '#8fc06a'], [85, 100, '#3f9d63']];
    let marcas = '';
    for (let v = 0; v <= 100; v += 5) {
      const g = v % 20 === 0, [x, y] = punto(v, 74), [X, Y] = punto(v, g ? 65 : 69);
      marcas += `<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${X.toFixed(1)} ${Y.toFixed(1)}" stroke="#23282a" stroke-width="${g ? 2.2 : 1}"/>`;
      if (g) { const [a, b] = punto(v, 54); marcas += `<text x="${a.toFixed(1)}" y="${(b + (v % 100 ? 4 : -3)).toFixed(1)}">${v}</text>`; }
    }
    return `<svg class="aguja" viewBox="0 0 220 132" aria-hidden="true">
      <path d="M6 112a104 104 0 0 1 208 0v8a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8z" fill="#26343d"/><path d="M13 111a97 97 0 0 1 194 0z" fill="#fbf8ef"/>
      ${zonas.map(([a, b, c]) => `<path d="${arco(a, b, R - 6)}" stroke="${c}" stroke-width="13" fill="none"/>`).join('')}
      <path class="margen" fill="none" stroke="#46c480" stroke-width="6"/>
      <g class="marcas">${marcas}</g>
      <g class="ag real"><path d="M107 108L110 28l3 80z" fill="#1f7a4a"/></g>
      <g class="ag tuya"><path d="M106 108L110 32l4 76z" fill="#c4442d"/></g>
      <circle cx="110" cy="108" r="10" fill="#26343d"/><circle cx="110" cy="108" r="4" fill="#93a4ad"/></svg>`;
  }
  function pon(svg, v, cual = 'tuya') { svg.querySelector('.ag.' + cual).style.transform = `rotate(${v * 1.8 - 90}deg)`; }
  function margen(svg, v, m) { svg.querySelector('.margen').setAttribute('d', arco(Math.max(0, v - m), Math.min(100, v + m), 97)); }
  function valorEn(svg, x, y) {
    const r = svg.getBoundingClientRect(), k = r.width / 220;
    const a = Math.atan2(CY - (y - r.top) / k, (x - r.left) / k - CX);
    return Math.max(0, Math.min(100, a < -Math.PI / 2 ? 0 : a < 0 ? 100 : 100 * (1 - a / Math.PI)));
  }

  /* ---------- Cascada: adónde fue el turno ---------- */
  function cascada(p, nf) {
    let queda = p.turno;
    const filas = [['Averías', p.averia, 'averia'], ['Cambios', p.cambio, 'cambio'], ['Ritmo lento', p.ritmo, 'ritmo'], ['Rechazos', p.rechazo, 'rechazo']];
    const fila = (n, izq, ancho, clase, t, i) => `<li><span>${n}</span><div class="via"><i class="${clase}" style="left:${(izq / p.turno * 100).toFixed(2)}%;width:${(ancho / p.turno * 100).toFixed(2)}%;--i:${i}"></i></div><b>${t}</b></li>`;
    let html = fila('Turno', 0, p.turno, 'turno', nf(p.turno, 0) + ' min', 0);
    filas.forEach(([n, v, k], i) => { queda -= v; html += fila(n, queda, v, k, v < 0.5 ? '0' : '−' + nf(v, 0), i + 1); });
    html += fila('Producto bueno', 0, p.buenas, 'buenas', nf(p.buenas, 0) + ' min', 5);
    return `<figure class="cascada"><figcaption>Adónde fue el turno, en minutos</figcaption><ol>${html}</ol></figure>`;
  }

  function barras(v, tope) {
    const max = tope || Math.max(...v.map(x => x.v));
    return `<ol class="barras">${v.map((x, i) => `<li><span>${esc(x.n)}</span><div class="via"><i class="${x.c}" style="width:${(x.v / max * 100).toFixed(1)}%;--i:${i}"></i></div><b>${esc(x.t)}</b></li>`).join('')}</ol>`;
  }

  /* Cada columna es lo que sale en un día: contar columnas es contar días de plazo. */
  function little({ L, lam, W, antes }) {
    const total = Math.max(L, antes || 0), dias = Math.ceil(total / lam), filas = Math.min(lam, 12), por = lam / filas;
    let html = '';
    for (let d = 0; d < dias; d++) {
      let col = '';
      for (let f = 0; f < filas; f++) { const n = (d * filas + f + 0.5) * por; if (n < total) col += `<i class="${n < L ? '' : 'sobra'}"></i>`; }
      html += `<div><div class="col">${col}</div><small>día ${d + 1}</small></div>`;
    }
    const nota = (por > 1 ? `Cada caja son ${String(+por.toFixed(1)).replace('.', ',')} lotes. ` : 'Cada caja es un lote. ') + (antes > L ? 'Las rayadas son las que sobran para cumplir.' : 'Cada columna es lo que sale en un día.');
    return `<figure class="little"><div class="dias">${html}</div><figcaption>${nota}</figcaption></figure>`;
  }

  const TRAZOS = {
    sonido: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>',
    mudo: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.500l5 5M22 9.500l-5 5"/>',
    salir: '<path d="M6 6l12 12M18 6L6 18"/>', volver: '<path d="M14.500 5l-7 7 7 7"/>',
    diario: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M8.500 15l2.500 2.200 4.500-4"/>',
    sinparar: '<path d="M20 12a8 8 0 1 1-2.500-5.800"/><path d="M20 3v4.500h-4.500M12 8v4.500l3 1.500"/>',
    tema: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><circle cx="12" cy="12" r=".8"/>',
    chuleta: '<path d="M6 3h9l4 4v14H6z"/><path d="M9.500 11h6M9.500 15h6M9.500 7.500h2.500"/>',
    mesa: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>',
    medalla: '<circle cx="12" cy="9" r="5.500"/><path d="M8.500 13.500L7 21l5-2.500L17 21l-1.500-7.500"/>',
    pista: '<path d="M9 17.500h6M10 20.500h4M8.500 14.500a6 6 0 1 1 7 0c-.6.500-.8 1.200-.8 3H9.300c0-1.800-.2-2.500-.8-3z"/>',
    compartir: '<path d="M12 15V4M8 7.500L12 3.500l4 4M5 12v8h14v-8"/>'
  };
  const icono = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${TRAZOS[n]}</svg>`;

  return { esc, cara, aguja, pon, margen, valorEn, cascada, barras, little, icono };
})();
