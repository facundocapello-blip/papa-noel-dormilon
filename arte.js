// Dibujos del juego. Todo en un escenario de 1920 x 1080. Papá Noel y la casa vienen de fotos; lo demás se dibuja acá.
const ARTE = (() => {
  const TAU = Math.PI * 2, sen = Math.sin, cos = Math.cos, lerp = (a, b, t) => a + (b - a) * t, lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const suave = t => (t = lim(t), t * t * (3 - 2 * t)), azar = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function semilla(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const gr = (c, x0, y0, x1, y1, ...p) => { const g = c.createLinearGradient(x0, y0, x1, y1); p.forEach((k, i) => g.addColorStop(i / (p.length - 1), k)); return g; };
  const rad = (c, x, y, r0, r1, ...p) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); p.forEach((k, i) => g.addColorStop(i / (p.length - 1), k)); return g; };
  const caja = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };
  // --- brillos precalculados: mucho más livianos que hacer sombras en cada cuadro
  const brillos = {};
  function brillo(c, x, y, r, col = '255,210,120', a = 1) {
    let b = brillos[col];
    if (!b) { b = brillos[col] = lienzo(128, 128); const g = b.getContext('2d'); g.fillStyle = rad(g, 64, 64, 0, 64, `rgba(255,255,255,1)`, `rgba(${col},.75)`, `rgba(${col},.28)`, `rgba(${col},.08)`, `rgba(${col},0)`); g.fillRect(0, 0, 128, 128); }
    if (a <= .01) return; const o = c.globalCompositeOperation, ga = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = ga * Math.min(1, a); c.drawImage(b, x - r, y - r, r * 2, r * 2); c.globalAlpha = ga; c.globalCompositeOperation = o;
  }
  // --- cielo
  let cieloC = null; const est = []; { const z = semilla(77); for (let i = 0; i < 170; i++) est.push([z() * 1920, z() * 720, .7 + z() * z() * 2.4, z() * 9, .5 + z() * 2]); }
  function cielo(c, t) {
    if (!cieloC) {
      cieloC = lienzo(960, 540); const g = cieloC.getContext('2d'); g.scale(.5, .5); g.fillStyle = gr(g, 0, 0, 0, 800, '#0a1848', '#16357f', '#3a5cb0', '#7a79c0', '#c78fae'); g.fillRect(0, 0, 1920, 1080);
      const z = semilla(5); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const u = z(), x = u * 1900, y = 420 - u * 380 + (z() - .5) * 190, r = 60 + z() * 120; g.fillStyle = rad(g, x, y, 0, r, 'rgba(120,140,255,.07)', 'rgba(120,120,255,0)'); g.fillRect(x - r, y - r, r * 2, r * 2); }
      // luna
      g.fillStyle = rad(g, 985, 175, 70, 420, 'rgba(255,244,210,.55)', 'rgba(200,210,255,.12)', 'rgba(200,210,255,0)'); g.fillRect(500, -300, 980, 980); g.globalCompositeOperation = 'source-over';
      g.fillStyle = rad(g, 960, 150, 10, 130, '#fffdf2', '#fff3cf', '#f0d79a'); g.beginPath(); g.arc(985, 175, 104, 0, TAU); g.fill(); g.fillStyle = 'rgba(205,176,120,.28)'; for (const [x, y, r] of [[950, 145, 20], [1020, 200, 27], [975, 225, 13], [1030, 135, 12], [935, 200, 11]]) { g.beginPath(); g.ellipse(x, y, r, r * .86, .3, 0, TAU); g.fill(); }
    }
    c.drawImage(cieloC, 0, 0, 1920, 1080);
    c.fillStyle = '#fff'; for (const [x, y, r, f, v] of est) { if (Math.hypot(x - 985, y - 175) < 120) continue; c.globalAlpha = .45 + .5 * sen(t * v + f); if (c.globalAlpha < .12) continue; if (r > 2) { const k = r * (1.6 + .8 * sen(t * v + f)); c.fillRect(x - k, y - .8, k * 2, 1.6); c.fillRect(x - .8, y - k, 1.6, k * 2); } c.beginPath(); c.arc(x, y, r * .8, 0, TAU); c.fill(); } c.globalAlpha = 1;
  }
  // --- regalo
  const COL = [['#ff3b4e', '#ffd84a'], ['#28c76f', '#fff'], ['#2f9bff', '#ffd84a'], ['#ff8a1f', '#fff'], ['#b04cff', '#ffe36b'], ['#ff5fb0', '#fff']];
  function regalo(c, x, y, s, rot, k) {
    const [a, b] = COL[k % COL.length]; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineJoin = 'round';
    c.fillStyle = 'rgba(0,0,0,.25)'; caja(c, -37, -29, 78, 72, 9); c.fill(); c.fillStyle = a; caja(c, -38, -34, 76, 70, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.22)'; caja(c, -34, -30, 22, 62, 6); c.fill(); c.fillStyle = 'rgba(0,0,0,.14)'; caja(c, 18, -34, 20, 70, 8); c.fill();
    c.fillStyle = b; c.fillRect(-8, -34, 16, 70); c.fillRect(-38, -7, 76, 14); c.fillStyle = a; caja(c, -43, -46, 86, 20, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; caja(c, -43, -46, 86, 7, 5); c.fill(); c.fillStyle = b; c.fillRect(-9, -46, 18, 20);
    c.strokeStyle = b; c.lineWidth = 8; for (const l of [-1, 1]) { c.beginPath(); c.moveTo(0, -48); c.bezierCurveTo(l * 12, -82, l * 44, -76, l * 32, -56); c.quadraticCurveTo(l * 22, -44, 0, -48); c.stroke(); } c.beginPath(); c.arc(0, -49, 7, 0, TAU); c.fill(); c.restore();
  }
  // --- reno galopando, mirando a la derecha. (0,0) = centro del cuerpo
  function pata(c, x, y, a, b, col, atras) {
    c.strokeStyle = col; c.lineCap = 'round'; const kx = x + sen(a) * 34, ky = y + cos(a) * 34, fx = kx + sen(b) * 36, fy = ky + cos(b) * 36;
    c.lineWidth = atras ? 15 : 17; c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.stroke(); c.lineWidth = 9; c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy); c.stroke(); c.strokeStyle = '#3a2016'; c.lineWidth = 11; c.beginPath(); c.moveTo(fx - sen(b) * 4, fy - cos(b) * 4); c.lineTo(fx + 3, fy + 2); c.stroke();
  }
  function reno(c, x, y, s, f, nariz, t) {
    c.save(); c.translate(x, y); c.scale(s, s); const g = sen(f); c.rotate(g * .05); const osc = '#7a4a2a', cla = '#b5763f';
    pata(c, 34, 20, .75 + g * .8, .2 + g * 1.0, osc, 1); pata(c, -40, 20, -.55 - g * .75, -1.0 - g * .5, osc, 1);
    c.fillStyle = gr(c, 0, -40, 0, 42, '#c98a4e', '#a9693a', '#7d4a29'); c.beginPath(); c.moveTo(-66, -8); c.bezierCurveTo(-68, -38, -20, -38, 20, -34); c.bezierCurveTo(44, -40, 56, -66, 66, -84); c.lineTo(96, -70); c.bezierCurveTo(86, -40, 74, 2, 52, 24); c.bezierCurveTo(20, 40, -46, 40, -62, 20); c.closePath(); c.fill();
    c.fillStyle = '#ead2ae'; c.beginPath(); c.moveTo(94, -66); c.bezierCurveTo(86, -30, 72, 4, 52, 22); c.bezierCurveTo(58, -8, 66, -40, 74, -62); c.fill(); c.beginPath(); c.ellipse(-68, -14, 11, 8, -.6, 0, TAU); c.fill();
    pata(c, 42, 20, .95 - g * .85, .25 - g * .9, cla); pata(c, -48, 18, -.35 + g * .8, -1.05 + g * .5, cla);
    // cabeza
    c.save(); c.translate(82, -88); c.rotate(.12 + sen(f + 1) * .06);
    c.strokeStyle = '#e6c48f'; c.lineCap = 'round'; for (const [l, q] of [[-1, .8], [1, 1]]) { c.lineWidth = 6.5 * q; c.beginPath(); c.moveTo(-8 + l * 4, -18); c.bezierCurveTo(-24 + l * 8, -44, -34 + l * 12, -58, -22 + l * 14, -88); c.moveTo(-24 + l * 8, -46); c.quadraticCurveTo(-44 + l * 8, -52, -48 + l * 8, -70); c.moveTo(-28 + l * 11, -64); c.quadraticCurveTo(-10 + l * 11, -68, -4 + l * 11, -82); c.stroke(); }
    c.fillStyle = '#8a5530'; c.beginPath(); c.ellipse(-20, -12, 17, 7, -.5, 0, TAU); c.fill(); c.fillStyle = gr(c, 0, -26, 0, 24, '#c98a4e', '#9c5f34'); c.beginPath(); c.moveTo(-20, 0); c.bezierCurveTo(-22, -28, 10, -30, 22, -16); c.bezierCurveTo(38, -12, 52, -4, 52, 8); c.bezierCurveTo(50, 22, 24, 22, 8, 20); c.bezierCurveTo(-8, 22, -20, 16, -20, 0); c.fill();
    c.fillStyle = '#ead2ae'; c.beginPath(); c.ellipse(40, 9, 13, 10, .1, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(12, -8, 7, 8, 0, 0, TAU); c.fill(); c.fillStyle = '#22120c'; c.beginPath(); c.arc(14.5, -7, 4.6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(16, -9, 1.6, 0, TAU); c.fill();
    if (nariz) { brillo(c, 52, 2, 46 + 8 * sen(t * 7), '255,60,50', .9); c.fillStyle = '#ff2b2b'; c.beginPath(); c.arc(52, 2, 9.5, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.arc(49, -1, 3, 0, TAU); c.fill(); } else { c.fillStyle = '#2c1710'; c.beginPath(); c.ellipse(51, 2, 7, 6, 0, 0, TAU); c.fill(); } c.restore();
    // arnés con cascabeles
    c.strokeStyle = '#e5273b'; c.lineWidth = 9; c.beginPath(); c.moveTo(38, -40); c.quadraticCurveTo(66, -22, 60, 16); c.stroke(); c.beginPath(); c.moveTo(-6, -36); c.quadraticCurveTo(-1, 0, -8, 35); c.stroke(); c.fillStyle = '#ffd84a'; for (const [a, b] of [[48, -32], [59, -16], [61, 2]]) { c.beginPath(); c.arc(a, b, 5.5, 0, TAU); c.fill(); } c.restore();
  }
  // --- trineo: se dibuja en dos partes para que Papá Noel quede sentado adentro. (0,0) = piso del trineo
  const cuerpoT = c => { c.beginPath(); c.moveTo(-190, -178); c.bezierCurveTo(-222, -196, -236, -150, -206, -140); c.bezierCurveTo(-196, -60, -170, -8, -120, 0); c.lineTo(110, 0); c.bezierCurveTo(168, -6, 196, -60, 190, -112); c.bezierCurveTo(184, -146, 140, -138, 146, -108); c.bezierCurveTo(148, -86, 120, -78, 92, -84); c.bezierCurveTo(20, -98, -40, -92, -96, -120); c.bezierCurveTo(-140, -140, -150, -170, -190, -178); c.closePath(); };
  function trineoAtras(c) { // bolsa de regalos
    c.save(); c.fillStyle = '#7d1020'; c.beginPath(); c.moveTo(-196, -170); c.lineTo(150, -100); c.lineTo(110, -10); c.lineTo(-150, -10); c.fill(); c.fillStyle = gr(c, -210, -260, -60, 0, '#c98a4a', '#8a5426'); c.beginPath(); c.moveTo(-196, -60); c.bezierCurveTo(-236, -170, -214, -236, -160, -240); c.bezierCurveTo(-90, -244, -56, -200, -66, -60); c.fill(); c.strokeStyle = 'rgba(60,30,10,.35)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-170, -236); c.quadraticCurveTo(-196, -170, -182, -90); c.moveTo(-130, -240); c.quadraticCurveTo(-140, -170, -128, -90); c.stroke();
    regalo(c, -190, -262, .72, -.35, 2); regalo(c, -128, -276, .8, .1, 1); regalo(c, -84, -250, .62, .5, 4); c.restore();
  }
  function trineoFrente(c, t) {
    c.save(); c.strokeStyle = '#8f6410'; c.lineCap = 'round'; c.lineWidth = 13; for (const x of [-110, 0, 96]) { c.beginPath(); c.moveTo(x, -6); c.lineTo(x + 6, 40); c.stroke(); } c.lineWidth = 17; c.strokeStyle = gr(c, 0, 20, 0, 60, '#ffe48a', '#c58a18'); c.beginPath(); c.moveTo(-206, 46); c.lineTo(150, 46); c.bezierCurveTo(222, 46, 246, 4, 228, -26); c.bezierCurveTo(214, -44, 190, -30, 202, -12); c.stroke();
    c.fillStyle = gr(c, 0, -180, 0, 4, '#ff5a5f', '#e01f35', '#98101f'); cuerpoT(c); c.fill(); c.save(); cuerpoT(c); c.clip(); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.ellipse(-20, -112, 190, 42, .1, 0, TAU); c.fill(); c.fillStyle = 'rgba(70,0,12,.25)'; c.fillRect(-240, -26, 480, 40); c.restore();
    c.strokeStyle = gr(c, 0, -180, 0, 0, '#fff0a8', '#e2a51e'); c.lineWidth = 10; cuerpoT(c); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ffdf73'; c.beginPath(); c.moveTo(-150, -56); c.bezierCurveTo(-120, -96, -84, -70, -104, -46); c.bezierCurveTo(-84, -20, -40, -60, 0, -50); c.bezierCurveTo(50, -40, 60, -66, 96, -46); c.stroke();
    for (let i = 0; i < 7; i++) { const x = -150 + i * 44, y = -28 + 7 * sen(i * 2), on = .55 + .45 * sen(t * 6 + i * 1.7); c.fillStyle = ['#ffe36b', '#7dffb0', '#8bd0ff'][i % 3]; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); brillo(c, x, y, 26, ['255,220,90', '90,255,150', '110,190,255'][i % 3], on); } c.restore();
  }
  function riendas(c, pts) { c.strokeStyle = '#8a1020'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.quadraticCurveTo((pts[i - 1][0] + pts[i][0]) / 2, Math.max(pts[i - 1][1], pts[i][1]) + 14, pts[i][0], pts[i][1]); c.stroke(); }
  // --- living (se pinta una vez)
  let salaC = null;
  function sala(W = 1920, H = 1080) {
    if (salaC) return salaC; salaC = lienzo(1440, 810); const c = salaC.getContext('2d'); c.scale(.75, .75); const z = semilla(11);
    c.fillStyle = gr(c, 0, 0, 0, 800, '#1b7a78', '#2a9a90', '#1d7f79'); c.fillRect(0, 0, W, 800); c.globalAlpha = .13; c.fillStyle = '#fff6d8'; for (let x = 20; x < W; x += 92) { c.fillRect(x, 0, 30, 800); for (let y = 40; y < 700; y += 92) { c.save(); c.translate(x + 61, y + (x / 92 % 2 | 0) * 46); c.rotate(TAU / 8); c.fillRect(-7, -7, 14, 14); c.restore(); } } c.globalAlpha = 1;
    c.fillStyle = gr(c, 0, 640, 0, 800, '#fff3dc', '#e2c79d'); c.fillRect(0, 648, W, 160); c.fillStyle = '#c9a877'; c.fillRect(0, 648, W, 8); c.fillRect(0, 784, W, 16); for (let x = 30; x < W; x += 170) { c.strokeStyle = 'rgba(150,110,60,.45)'; c.lineWidth = 4; c.strokeRect(x, 676, 140, 88); }
    c.fillStyle = gr(c, 0, 800, 0, H, '#a35f2c', '#d08a45'); c.fillRect(0, 800, W, H - 800); c.strokeStyle = 'rgba(70,30,5,.4)'; c.lineWidth = 4; for (let i = -14; i < 15; i++) { c.beginPath(); c.moveTo(960 + i * 100, 800); c.lineTo(960 + i * 210, H); c.stroke(); } for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(80,35,5,${.05 + z() * .1})`; c.fillRect(z() * W, 806 + z() * 270, 90 + z() * 160, 4); }
    // ventana con la noche
    c.fillStyle = '#fff6e2'; caja(c, 700, 50, 520, 330, 12); c.fill(); c.save(); caja(c, 720, 70, 480, 290, 6); c.clip(); c.fillStyle = gr(c, 0, 70, 0, 360, '#10225e', '#3b5cb0', '#8f86c4'); c.fillRect(720, 70, 480, 290); c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { c.globalAlpha = .4 + z() * .6; c.beginPath(); c.arc(720 + z() * 480, 70 + z() * 220, 1 + z() * 2, 0, TAU); c.fill(); } c.globalAlpha = 1; c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(1110, 140, 38, 0, TAU); c.fill(); c.restore(); c.fillStyle = '#fff6e2'; c.fillRect(952, 60, 16, 310); c.fillRect(710, 208, 500, 12); c.fillRect(680, 372, 560, 20);
    // hogar a leña
    const lad = (x, y, w, h) => { c.fillStyle = '#7e3324'; c.fillRect(x, y, w, h); for (let j = 0, k = 0; j < h; j += 26, k++) for (let i = -(k % 2) * 30; i < w; i += 60) { const a = Math.max(0, i), b = Math.min(w, i + 56); if (b <= a) continue; c.fillStyle = ['#c25b3c', '#b04c32', '#cf6a47', '#a9472f'][z() * 4 | 0]; c.fillRect(x + a, y + j, b - a, Math.min(22, h - j)); } };
    lad(1420, 0, 400, 380); lad(1380, 400, 480, 430); c.fillStyle = '#1c0b08'; c.beginPath(); c.moveTo(1460, 830); c.lineTo(1460, 610); c.quadraticCurveTo(1620, 510, 1780, 610); c.lineTo(1780, 830); c.fill(); c.fillStyle = gr(c, 0, 372, 0, 420, '#f7dfb2', '#b98a4c'); caja(c, 1340, 372, 560, 46, 8); c.fill(); c.fillStyle = '#5c2f1a'; for (const [x, r] of [[1540, .06], [1640, -.05], [1600, .02]]) { c.save(); c.translate(x, 806); c.rotate(r); caja(c, -80, -16, 170, 32, 16); c.fill(); c.restore(); }
    for (let i = 0; i < 3; i++) { const x = 1440 + i * 130; c.fillStyle = ['#e02a3c', '#2ba860', '#e02a3c'][i]; c.beginPath(); c.moveTo(x, 430); c.lineTo(x + 56, 430); c.lineTo(x + 54, 520); c.quadraticCurveTo(x + 92, 530, x + 84, 562); c.quadraticCurveTo(x + 40, 580, x + 8, 556); c.closePath(); c.fill(); c.fillStyle = '#fff'; caja(c, x - 7, 420, 70, 26, 10); c.fill(); }
    // arbolito
    c.fillStyle = '#6b3b1c'; c.fillRect(268, 850, 44, 60); c.fillStyle = '#d8392f'; c.beginPath(); c.moveTo(226, 890); c.lineTo(354, 890); c.lineTo(336, 970); c.lineTo(244, 970); c.fill();
    for (let k = 0; k < 5; k++) { const y0 = 210 + k * 125, a = 104 + k * 48, y1 = y0 + 210; c.fillStyle = gr(c, 290 - a, 0, 290 + a, 0, '#0c5a33', '#1f9a55', '#0b5230'); c.beginPath(); c.moveTo(290, y0 - 36); c.quadraticCurveTo(290 + a * .4, y1 - 90, 290 + a, y1 - 10); for (let i = 8; i >= -8; i--) c.lineTo(290 + a * i / 8, y1 + (i % 2 ? 20 : -8)); c.quadraticCurveTo(290 - a * .4, y1 - 90, 290, y0 - 36); c.fill(); c.strokeStyle = 'rgba(255,225,120,.9)'; c.lineWidth = 7; c.beginPath(); c.moveTo(290 - a * .62, y1 - 62); c.quadraticCurveTo(300, y1 + 10, 290 + a * .66, y1 - 56); c.stroke(); }
    [[250, 380, 0], [345, 455, 1], [215, 510, 2], [310, 565, 3], [400, 620, 0], [170, 640, 4], [265, 690, 1], [365, 745, 2], [130, 770, 3], [225, 815, 0], [445, 790, 4]].forEach(([x, y, k]) => { c.fillStyle = rad(c, x - 7, y - 8, 1, 24, '#fff', COL[k][0], COL[k][0]); c.beginPath(); c.arc(x, y, 20, 0, TAU); c.fill(); }); regalo(c, 120, 950, 1.25, -.06, 2); regalo(c, 470, 965, 1.1, .08, 4); regalo(c, 380, 1000, .9, -.04, 3);
    // alfombra
    c.save(); c.translate(960, 985); c.scale(1, .2); for (const [r, k] of [[600, '#b3202f'], [560, '#fff0cf'], [530, '#d5303f'], [330, '#fff0cf'], [305, '#b3202f']]) { c.fillStyle = k; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); } c.restore();
    c.fillStyle = rad(c, 960, 520, 300, 1250, 'rgba(255,190,90,.16)', 'rgba(60,20,40,0)', 'rgba(25,8,40,.5)'); c.fillRect(0, 0, W, H); return salaC;
  }
  function salaViva(c, t) { // lucecitas del arbolito y fuego
    for (let i = 0; i < 44; i++) { const k = i % 5, a = (104 + k * 48) * .66, u = ((i * .37) % 1) * 2 - 1, y1 = 420 + k * 125, x = 290 + u * a, y = y1 - 60 + 52 * (1 - u * u), on = sen(t * 2.6 + i * 2.1) > -.25; brillo(c, x, y, on ? 24 : 9, ['255,210,90', '255,80,80', '100,200,255', '130,255,140'][i % 4], on ? 1 : .4); }
    c.save(); c.translate(290, 168); c.rotate(sen(t * 1.4) * .06); c.fillStyle = '#ffe14d'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 50, a = -Math.PI / 2 + i * TAU / 10; c.lineTo(cos(a) * r, sen(a) * r); } c.fill(); c.restore(); brillo(c, 290, 168, 120, '255,220,90', .7 + .2 * sen(t * 3));
    c.save(); c.beginPath(); c.moveTo(1460, 830); c.lineTo(1460, 610); c.quadraticCurveTo(1620, 510, 1780, 610); c.lineTo(1780, 830); c.clip(); for (let i = 0; i < 9; i++) { const x = 1530 + i * 23, h = 95 + 55 * sen(t * (5 + i % 3) + i * 2) + (i > 2 && i < 6 ? 60 : 0); for (const [k, col] of [[1, 'rgba(255,90,20,.85)'], [.62, 'rgba(255,190,40,.9)'], [.3, 'rgba(255,250,200,.95)']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - 30 * k, 806); c.quadraticCurveTo(x - 32 * k, 806 - h * k * .5, x + 8 * sen(t * 7 + i), 806 - h * k); c.quadraticCurveTo(x + 32 * k, 806 - h * k * .5, x + 30 * k, 806); c.fill(); } } c.restore(); brillo(c, 1620, 740, 430 + 30 * sen(t * 9), '255,130,40', .55);
  }
  // sillón: (0,0) = piso, al medio
  function sillonAtras(c) {
    c.fillStyle = 'rgba(40,10,10,.35)'; c.beginPath(); c.ellipse(0, 6, 400, 46, 0, 0, TAU); c.fill(); c.fillStyle = '#5a3015'; for (const x of [-250, 250]) { c.beginPath(); c.moveTo(x - 22, -60); c.lineTo(x + 22, -60); c.lineTo(x + 12, 8); c.lineTo(x - 12, 8); c.fill(); }
    c.fillStyle = gr(c, 0, -780, 0, -60, '#ffc94d', '#f0a126', '#b86d12'); c.beginPath(); c.moveTo(-270, -90); c.bezierCurveTo(-300, -420, -330, -640, -270, -730); c.bezierCurveTo(-190, -800, 190, -800, 270, -730); c.bezierCurveTo(330, -640, 300, -420, 270, -90); c.fill(); c.strokeStyle = '#8d4f0c'; c.lineWidth = 8; c.stroke(); c.fillStyle = 'rgba(255,240,180,.35)'; c.beginPath(); c.moveTo(-210, -200); c.bezierCurveTo(-240, -460, -240, -640, -200, -690); c.bezierCurveTo(-120, -730, 120, -730, 200, -690); c.bezierCurveTo(240, -640, 240, -460, 210, -200); c.fill();
    c.fillStyle = '#b86d12'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4 + j % 2; i++) { c.beginPath(); c.arc(-150 + i * 100 - (j % 2) * 50, -650 + j * 90, 8, 0, TAU); c.fill(); }
  }
  function orejeras(c) { // tapan los costados de Papá Noel
    for (const l of [-1, 1]) { c.save(); c.scale(l, 1); c.fillStyle = gr(c, 200, 0, 350, 0, '#ffd366', '#eba02c', '#b06a12'); c.beginPath(); c.moveTo(262, -716); c.bezierCurveTo(330, -740, 356, -640, 344, -520); c.bezierCurveTo(338, -440, 340, -380, 336, -300); c.lineTo(214, -300); c.bezierCurveTo(196, -420, 262, -470, 252, -560); c.bezierCurveTo(248, -620, 236, -690, 262, -716); c.closePath(); c.fill(); c.strokeStyle = '#8d4f0c'; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(255,245,200,.5)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(276, -684); c.bezierCurveTo(268, -640, 280, -580, 270, -520); c.stroke(); c.restore(); }
  }
  function sillonFrente(c, t, manta = 1) {
    // almohadón, manta tejida y botas
    c.fillStyle = gr(c, 0, -190, 0, -40, '#f7b43a', '#c47a17'); caja(c, -270, -196, 540, 150, 30); c.fill();
    if (manta) {
      const b = 6 * sen(t * 1.75); c.save(); const forma = () => { c.beginPath(); c.moveTo(-222, -212 - b * .5); c.bezierCurveTo(-120, -262 - b, 120, -262 - b, 222, -212 - b * .5); c.bezierCurveTo(258, -150, 256, -90, 246, -34); for (let i = 6; i >= -6; i--) c.quadraticCurveTo(i * 41 + 20, -8, i * 41, -30); c.bezierCurveTo(-256, -90, -258, -150, -222, -212 - b * .5); c.closePath(); };
      for (const l of [-1, 1]) { c.fillStyle = '#20232b'; caja(c, l * 78 - 52, -64, 104, 62, 26); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(l * 78 - 18, -46, 18, 9, -.3, 0, TAU); c.fill(); }
      forma(); c.fillStyle = '#2f8fd6'; c.fill(); c.clip(); const K = ['#2f8fd6', '#ffe08a', '#33b679', '#ff9f43', '#f4f7ff', '#8e6bdc']; for (let j = 0; j < 6; j++) for (let i = -4; i < 4; i++) { c.fillStyle = K[(i * 2 + j * 3 + 24) % 6]; const x = i * 66 + 4 * sen(j + t * .8), y = -270 + j * 66 - b * .5 * (1 - j / 6); c.fillRect(x, y, 66, 68); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 3; c.setLineDash([8, 7]); c.strokeRect(x + 6, y + 6, 54, 56); c.setLineDash([]); } c.fillStyle = gr(c, -260, 0, 260, 0, 'rgba(20,20,60,.45)', 'rgba(255,255,255,.12)', 'rgba(20,20,60,.45)'); c.fillRect(-280, -400, 560, 400); c.restore(); c.strokeStyle = 'rgba(30,30,70,.5)'; c.lineWidth = 6; forma(); c.stroke();
    }
    for (const l of [-1, 1]) { c.save(); c.scale(l, 1); c.fillStyle = gr(c, 210, 0, 350, 0, '#ffc94d', '#e0932a', '#a96010'); c.beginPath(); c.moveTo(214, -36); c.lineTo(214, -300); c.bezierCurveTo(206, -390, 352, -390, 346, -296); c.lineTo(326, -36); c.closePath(); c.fill(); c.strokeStyle = '#8d4f0c'; c.lineWidth = 7; c.stroke(); c.fillStyle = 'rgba(255,240,190,.4)'; c.beginPath(); c.ellipse(278, -326, 48, 22, 0, 0, TAU); c.fill(); c.restore(); }
  }
  // cortinas de adelante. ab: 0 cerradas, 1 abiertas; hueco = mitad del ancho que queda libre al estar abiertas
  function cortinas(c, ab, t, hueco = 700) {
    const x = lerp(0, hueco, ab); for (const l of [-1, 1]) { c.save(); c.translate(960, 0); c.scale(l, 1); const W = 980 - x, n = 9, p = W / n; for (let i = 0; i < n; i++) { const a = x + i * p, o = 9 * sen(t * 1.6 + i * .8) * (1 - i / n); c.fillStyle = gr(c, a, 0, a + p, 0, '#d9831f', '#ffd98a', '#f7b548', '#c06a12'); c.beginPath(); c.moveTo(a - 1, 0); c.lineTo(a + p + 1, 0); c.lineTo(a + p + 1 + o * .8, 1080); c.quadraticCurveTo(a + p / 2 + o, 1096, a - 1 + o, 1080); c.fill(); } c.fillStyle = 'rgba(80,20,0,.35)'; c.fillRect(x - 1, 0, 9, 1080); c.restore(); }
    c.fillStyle = gr(c, 0, 0, 0, 110, '#a01525', '#e0293d', '#a81627'); c.fillRect(0, 0, 1920, 62); for (let i = 0; i < 16; i++) { c.beginPath(); c.ellipse(60 + i * 120, 58, 62, 52, 0, 0, Math.PI); c.fill(); } c.fillStyle = '#ffd84a'; for (let i = 0; i < 17; i++) { c.beginPath(); c.arc(i * 120, 66, 10, 0, TAU); c.fill(); }
  }
  // --- ícono de mano que toca
  function mano(c, x, y, s, ap) {
    c.save(); c.translate(x, y + (ap ? 0 : -16)); c.scale(s, s); c.rotate(-.25); if (ap) { c.strokeStyle = '#ffe36b'; c.lineWidth = 9; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = -Math.PI + i * Math.PI / 4; c.beginPath(); c.moveTo(cos(a) * 34, sen(a) * 34 - 4); c.lineTo(cos(a) * 58, sen(a) * 58 - 4); c.stroke(); } }
    c.fillStyle = '#fff'; c.strokeStyle = '#1b2350'; c.lineWidth = 8; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-15, 8); c.arc(0, 8, 15, Math.PI, 0); c.lineTo(15, 62); c.quadraticCurveTo(66, 62, 68, 92); c.lineTo(62, 142); c.quadraticCurveTo(56, 164, 30, 164); c.lineTo(-6, 164); c.quadraticCurveTo(-26, 160, -40, 128); c.lineTo(-58, 98); c.quadraticCurveTo(-46, 78, -15, 104); c.closePath(); c.stroke(); c.fill(); c.restore();
  }
  return { TAU, sen, cos, lerp, lim, suave, azar, lienzo, gr, rad, caja, brillo, cielo, regalo, reno, trineoAtras, trineoFrente, riendas, sala, salaViva, sillonAtras, orejeras, sillonFrente, cortinas, mano, COL };
})();
