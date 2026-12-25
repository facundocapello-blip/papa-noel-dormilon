// Papá Noel dormilón: 1) tirar los regalos  2) se duerme  3) despertarlo a los gritos  4) ¡ya viene! Un solo botón: tocar.
const JUEGO = (() => {
  const { TAU, sen, cos, lerp, lim, suave, azar, lienzo, brillo } = ARTE, cv = document.querySelector('#cv'), c = cv.getContext('2d', { alpha: false });
  let img = {}, casa = {}, hojas = {}, bufs = {}, sndMeta = {}, ctx = null, sal = null, musGan = null, T = 0, antes = 0, esc = 'nada', tE = 0, cola = [], ap = false, listo = false;
  let part = [], fuegos = [], temblor = 0, pulgar = null, luces = {}, casaC = null, casaClave = '', sprites = [];
  // --- sonido
  const audio = () => { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } const k = ctx.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 6; sal = ctx.createGain(); sal.gain.value = 1.15; sal.connect(k).connect(ctx.destination); musGan = ctx.createGain(); musGan.gain.value = .5; musGan.connect(sal); } if (ctx.state !== 'running') ctx.resume(); return ctx; };
  function sonar(n, { bucle, vol = 1, en = 0, mus, rit = 1 } = {}) {
    if (!ctx || !bufs[n]) return { parar() { } }; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bufs[n]; s.playbackRate.value = rit; if (bucle) { s.loop = true; s.loopEnd = Math.min(bufs[n].duration, sndMeta[n]?.dur || 99); } g.gain.value = vol; s.connect(g).connect(mus ? musGan : sal); s.start(ctx.currentTime + en);
    return { s, g, parar(f = .3) { try { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + f); s.stop(t + f + .05); } catch { } } };
  }
  let vozHasta = 0, vozAct = null, pista = null, pistaN = '', bucles = {};
  function decir(n, fuerza = true) { if (!ctx) return 0; const t = ctx.currentTime; if (t < vozHasta) { if (!fuerza) return 0; vozAct?.parar(.08); } vozAct = sonar(n, { vol: 1.25 }); const d = bufs[n]?.duration || 1; vozHasta = t + d; musGan.gain.cancelScheduledValues(t); musGan.gain.setTargetAtTime(.17, t, .06); musGan.gain.setTargetAtTime(.5, t + d, .35); return d; }
  function musica(n, vol = 1) { if (pistaN === n) return; pista?.parar(.8); pistaN = n; pista = n ? sonar(n, { bucle: true, mus: true, vol }) : null; }
  function bucle(n, vol) { if (vol > 0) { if (!bucles[n]) bucles[n] = sonar(n, { bucle: true, vol }); } else { bucles[n]?.parar(.25); delete bucles[n]; } }
  const callar = () => { for (const k in bucles) bucle(k, 0); };
  // --- micrófono, solo si el adulto lo prende
  let mic = null; async function microfono() { if (mic) { mic.st.getTracks().forEach(t => t.stop()); mic = null; return false; } try { const st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } }), a = audio().createAnalyser(); a.fftSize = 1024; ctx.createMediaStreamSource(st).connect(a); mic = { st, a, d: new Float32Array(1024), base: .02 }; return true; } catch { return false; } }
  function grito() { if (!mic) return 0; mic.a.getFloatTimeDomainData(mic.d); let s = 0; for (const x of mic.d) s += x * x; s = Math.sqrt(s / mic.d.length); mic.base = lerp(mic.base, s, s < mic.base ? .05 : .002); return ctx.currentTime < vozHasta + .3 ? 0 : lim((s - Math.max(.05, mic.base * 2.6)) * 9); }
  // --- escenas y tiempos
  const luego = (s, f) => cola.push({ t: tE + s, f });
  function ir(n) { esc = n; tE = 0; cola = []; pulgar = null; temblor = 0; ap = false; callar(); ESC[n].entra?.(); }
  const chispas = (x, y, n, col, f = 1) => { for (let i = 0; i < n; i++) { const a = azar(TAU), v = azar(60, 420) * f; part.push({ x, y, vx: cos(a) * v, vy: sen(a) * v - 120 * f, g: 420, v: azar(.6, 1.5), t: 0, r: azar(9, 24), col: col || ['255,220,110', '255,120,90', '130,220,255', '150,255,160', '255,150,230'][azar(5) | 0] }); } };
  function fuego(x, y, con = true) { const col = ['255,210,90', '255,90,90', '110,200,255', '130,255,150', '255,130,230', '200,160,255'][azar(6) | 0]; fuegos.push({ x, y: 1000, y1: y, x1: x, t: 0, col, con }); }
  function explota(f) { const n = 46, tipo = azar(3) | 0; for (let i = 0; i < n; i++) { const a = i / n * TAU + azar(.1), v = tipo === 0 ? 360 : tipo === 1 ? (i % 2 ? 390 : 210) : azar(90, 420); part.push({ x: f.x1, y: f.y1, vx: cos(a) * v, vy: sen(a) * v, g: 130, fr: 1.5, v: azar(1.1, 1.9), t: 0, r: azar(14, 26), col: i % 5 ? f.col : '255,255,230' }); } part.push({ x: f.x1, y: f.y1, vx: 0, vy: 0, g: 0, v: .35, t: 0, r: 260, col: f.col }); if (f.con) sonar('fuego', { vol: .55, rit: azar(.85, 1.2) }); }
  function particulas(dt) {
    fuegos = fuegos.filter(f => { f.t += dt / .75; const u = lim(f.t), y = lerp(f.y, f.y1, 1 - (1 - u) * (1 - u)); brillo(c, f.x1, y, 22, f.col, 1); part.push({ x: f.x1 + azar(-3, 3), y, vx: 0, vy: 30, g: 60, v: .4, t: 0, r: 9, col: '255,220,150' }); if (u >= 1) { explota(f); return false; } return true; });
    if (part.length > 620) part.splice(0, part.length - 620);
    part = part.filter(p => { p.t += dt; if (p.t > p.v) return false; if (p.fr) { const k = Math.exp(-p.fr * dt); p.vx *= k; p.vy *= k; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const u = 1 - p.t / p.v; if (p.z) { c.save(); c.globalAlpha = Math.min(1, u * 2); c.translate(p.x + sen(p.t * 2 + p.f) * 24, p.y); c.rotate(-.15 + sen(p.t * 1.5 + p.f) * .15); c.font = `900 ${p.r * (1.3 - u * .6)}px Fredoka,Arial Black,sans-serif`; c.lineWidth = 12; c.lineJoin = 'round'; c.strokeStyle = '#1b2350'; c.strokeText('Z', 0, 0); c.fillStyle = '#fff'; c.fillText('Z', 0, 0); c.restore(); } else if (p.hum) { c.globalAlpha = u * .4; c.fillStyle = p.hum; c.beginPath(); c.arc(p.x, p.y, p.r * (1.8 - u), 0, TAU); c.fill(); c.globalAlpha = 1; } else brillo(c, p.x, p.y, p.r * (.5 + u * .6), p.col, u * 1.2 * (p.fr ? Math.min(1, .1 + p.t * 3) : 1)); return true; });
  }
  const zeta = (x, y, r = 90) => part.push({ x, y, vx: azar(26, 60), vy: -azar(80, 120), g: 0, v: 3.2, t: 0, r, z: 1, f: azar(6) });
  // --- la foto de la casa, con las luces que ya se prendieron
  const ZONAS = ['arbusto', 'galeria_izq', 'galeria_der', 'farol', 'techo'];
  const apagar = v => { for (const z of ZONAS) luces[z] = { v, a: v }; };
  function casaDibujo(dt) {
    let clave = ''; for (const z of ZONAS) { const l = luces[z]; if (l.v !== l.a) l.v = l.v < l.a ? Math.min(l.a, l.v + dt * 1.4) : Math.max(l.a, l.v - dt * 1.4); const w = l.v < l.a && l.v > .1 && l.v < .6 && sen(T * 60) > .3 ? l.v * .4 : l.v; clave += (l.w = Math.round(w * 40) / 40) + '|'; }
    if (clave !== casaClave) { casaClave = clave; casaC ||= lienzo(1600, 900); const g = casaC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1600, 900); g.scale(1600 / 1920, 900 / 1080); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(img.casa_noche, 0, 0, 1920, 1080); g.globalCompositeOperation = 'lighter'; for (const z of ZONAS) { const w = luces[z].w; if (w <= 0) continue; const b = casa['luz_' + z]; g.globalAlpha = w; g.drawImage(img['luz_' + z], b[0], b[1], b[2], b[3]); } g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(img.casa_noche, 0, 0, 1920, 1080); g.globalCompositeOperation = 'source-over'; }
    c.drawImage(casaC, 0, 0, 1920, 1080);
    casa.focos.forEach(([x, y, k], i) => { const l = k ? (x < 940 ? luces.galeria_izq : luces.galeria_der) : luces.arbusto; if (l.v > .05) brillo(c, x, y, (k ? 30 : 19) * (1 + .3 * sen(T * 3 + i * 1.9)), k ? '255,190,90' : ['255,220,120', '255,130,90', '150,220,255', '170,255,150'][i % 4], l.v * (.55 + .45 * sen(T * 3.4 + i * 2.3))); });
  }
  function humo(dt) { if (azar() < dt * 5) part.push({ x: CH.x + azar(-22, 22), y: CH.y + 4, vx: azar(6, 26), vy: -azar(30, 60), g: -6, v: 3.4, t: 0, r: azar(16, 30), hum: '#dfe6ff' }); }
  // --- Papá Noel (recortes de sus fotos y su video)
  function cuadro(n, i, x, y, alto, esp = 1, rot = 0, ay = 1) { // apoyado abajo al medio
    const h = hojas[n]; if (!h) return; const j = Math.max(0, Math.min(h.n - 1, i | 0)), im = img[n], w = alto * h.w / h.h; c.save(); c.translate(x, y); c.rotate(rot); c.scale(esp, 1); c.drawImage(im, (j % h.cols) * h.w, (j / h.cols | 0) * h.h, h.w, h.h, -w / 2, -alto * ay, w, alto); c.restore();
  }
  const enT = (n, t) => { const l = hojas[n]?.t || [0]; let i = l.length - 1; while (i > 0 && l[i] > t) i--; return i; }; // cuadro que toca según el tiempo del video
  const vaiven = (t, n, fps) => { const k = Math.floor(t * fps) % (2 * n - 2); return k < n ? k : 2 * n - 2 - k; };
  function trineo(x, y, dir, s, t, dormido) {
    c.save(); c.translate(x, y); c.scale(s * dir, s); c.rotate(sen(t * 2.1) * .025); const f = t * 9;
    ARTE.riendas(c, [[120, -96], [330, -74], [560, -84]]);
    ARTE.reno(c, 590, -62 + 8 * sen(f + 2), .86, f + 2, false, t); ARTE.reno(c, 344, -56 + 8 * sen(f + .7), .86, f + .7, false, t); ARTE.reno(c, 640, -30 + 9 * sen(f), .96, f, true, t); ARTE.reno(c, 392, -24 + 9 * sen(f + 1.6), .96, f + 1.6, false, t); ARTE.riendas(c, [[130, -84], [380, -44], [630, -46]]);
    if (dormido === 2) cuadro('duerme', 0, 26, 26, 372, 1, .1 + .03 * sen(t * 1.8)); else cuadro('saluda', dormido ? [0, 1, 2, 3][Math.floor(t * 5) % 4] : 4 + vaiven(t, 8, 11), 14, -8, 352); ARTE.trineoAtras(c); ARTE.trineoFrente(c, t); c.restore();
    if (Math.random() < .8) part.push({ x: x - dir * s * azar(180, 230), y: y + azar(-40, 40) * s, vx: -dir * azar(40, 140), vy: azar(-20, 40), g: 60, v: azar(.6, 1.4), t: 0, r: azar(8, 20), col: azar() < .6 ? '255,220,120' : '180,220,255' });
  }
  // --- 1. regalos
  const CH = { x: 341, y: 428 }; let R = {};
  const techoY = x => x < 745 ? lerp(676, 575, (x - 498) / 247) : lerp(573, 553, (x - 745) / 528);
  const ESC = {};
  ESC.menu = {
    entra() { apagar(1); musica(''); },
    pinta(dt) { exterior(dt, () => trineo(1010 + 40 * sen(T * .5), 330 + 16 * sen(T * 1.4), -1, .85, T)); }
  };
  function exterior(dt, atras, delante) { ARTE.cielo(c, T); atras?.(); casaDibujo(dt); humo(dt); brillo(c, CH.x, CH.y, 90, '255,150,60', .5 + .15 * sen(T * 4)); delante?.(); }
  ESC.regalos = {
    entra() { apagar(.16); R = { x: 2500, dir: -1, v: 330, n: 0, reg: [], esp: 1.2, sin: 0, fin: false, chim: 0, pasadas: 0 }; musica('musica'); bucle('cascabeles', .22); luego(.5, () => decir('intro')); luego(1.2, () => sonar('jojo', { vol: 0 })); },
    toca() { if (R.fin || R.esp > 0 || R.n >= 5 || R.x < -20 || R.x > 1960) return; const dx = CH.x - R.x; let vx = R.dir * R.v * .35; const cae = 1.02; if (Math.abs(dx + 0) < 150) vx = dx / cae; R.reg.push({ x: R.x, y: 250, vx, vy: -60, rot: 0, vr: azar(-3, 3), k: R.n, e: 'cae', b: 0, a: Math.abs(dx) < 150 }); R.n++; R.esp = 1.5; R.sin = 0; sonar('silbido', { vol: .55 }); chispas(R.x, 270, 14); },
    pinta(dt) {
      R.esp -= dt; R.sin += dt; if (!R.fin) { R.x += R.dir * R.v * dt; if (R.dir < 0 && R.x < -300 || R.dir > 0 && R.x > 2260) { R.dir *= -1; R.x = R.dir < 0 ? 2560 : -640; R.pasadas++; } }
      const cerca = Math.abs(R.x - CH.x) < 330 && R.esp <= 0 && R.n < 5;
      exterior(dt, () => { if (!R.fin || R.x > -900) trineo(R.x, 316 + 12 * sen(T * 1.7), R.dir, .85, T); }, () => {
        if (R.n < 5) { const p = .5 + .5 * sen(T * 5); c.strokeStyle = `rgba(255,226,110,${.5 + .5 * p})`; c.lineWidth = 9; c.beginPath(); c.ellipse(CH.x, CH.y, 104 + 12 * p, 30 + 5 * p, 0, 0, TAU); c.stroke(); brillo(c, CH.x, CH.y, 170, '255,200,80', .5 + .3 * p); }
      });
      for (const r of R.reg) regaloFisica(r, dt); if (cerca || R.sin > 6 && R.n < 5 && R.x > 0 && R.x < 1920) ARTE.mano(c, cerca ? CH.x + 190 : 960, cerca ? 470 : 800, 1.15, sen(T * 9) > 0);
      if (R.sin > 9 && Math.abs(R.x - CH.x) < 420 && R.n < 5 && decir('toca', false)) R.sin = 0;
      for (let i = 0; i < 5; i++) { const x = 750 + i * 105, ok = i < R.n; c.globalAlpha = ok ? 1 : .32; ARTE.regalo(c, x, 1030, ok ? .62 : .5, ok ? .08 * sen(T * 4 + i) : 0, i); c.globalAlpha = 1; if (ok) brillo(c, x, 1030, 52, '255,220,120', .3); }
    }
  };
  function prende(r, x, y, chim) { const z = ZONAS[r.k]; luces[z].a = 1; sonar('luz'); sonar('arpegio', { vol: .5, en: .05 }); chispas(x, y, chim ? 60 : 26, null, chim ? 1.5 : 1); R.luz = (R.luz || 0) + 1; if (R.luz >= 5 && !R.fin) { R.fin = true; luego(1.6, () => { decir('luces'); pulgar = { t: 0, d: 3.4 }; for (let i = 0; i < 9; i++) luego(i * .42, () => fuego(azar(420, 1450), azar(130, 420))); }); luego(6.4, () => ir('sueno')); } }
  function regaloFisica(r, dt) {
    if (r.e === 'listo') { ARTE.regalo(c, r.x, r.y, .8, r.rot, r.k); return; } if (r.e === 'no') return; r.vy += 560 * dt; if (r.e === 'chimenea') { r.x = lerp(r.x, CH.x, .2); r.y += 260 * dt; r.s = (r.s ?? .8) - dt * 1.6; if (r.s <= .1) { r.e = 'no'; return; } c.save(); c.beginPath(); c.rect(0, 0, 1920, CH.y + 14); c.clip(); ARTE.regalo(c, r.x, r.y, r.s, r.rot, r.k); c.restore(); return; }
    r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt; part.push({ x: r.x + azar(-14, 14), y: r.y - 30, vx: 0, vy: -20, g: 0, v: .5, t: 0, r: 12, col: '255,225,130' });
    if (r.a && r.b === 0 && r.y > CH.y - 14) { r.e = 'chimenea'; R.chim++; sonar('chimenea'); decir('chim' + (1 + (R.chim - 1) % 3)); pulgar = { t: 0, d: 2 }; temblor = .5; prende(r, CH.x, CH.y - 30, true); for (let i = 0; i < 3; i++) luego(.2 + i * .3, () => fuego(azar(200, 700), azar(110, 300))); return; }
    const x = r.x, enTecho = x > 498 && x < 1297, enArbol = x >= 1440, piso = enTecho ? techoY(x) + 34 + r.b * 26 : x >= 1297 && !enArbol ? 640 : enArbol ? 420 : 640;
    if (r.b < 3 && r.vy > 0 && r.y > piso) { // rebota en las tejas, el arbusto o el árbol, y después cae al pasto
      r.y = piso; r.vy = -[300, 230, 170][r.b]; r.vx = enTecho ? (x < 900 ? -70 : 80) * (r.b + 1) * .6 : enArbol ? -130 : x < 498 ? 110 : -40; r.vr = azar(-5, 5); sonar(enTecho ? 'tejas' : enArbol ? 'buho' : 'resorte', { vol: .8, rit: 1 + r.b * .12 }); chispas(x, r.y, 10, enTecho ? '255,190,130' : '140,255,140', .6);
      if (r.b === 0) { decir(enTecho ? (r.k % 2 ? 'techo2' : 'techo1') : 'techo3', false); prende(r, x, r.y, false); } r.b++;
    }
    if (r.b > 0 && r.y > 1000 && r.vy > 0) { r.y = 1000; if (r.vy > 330) { r.vy *= -.34; r.vx *= .4; r.vr *= .3; sonar('resorte', { vol: .3 }); } else { r.e = 'listo'; r.rot = azar(-.12, .12); r.x = lim(r.x, 60, 1860); } }
    if (r.y > 1000 && r.b === 0) { r.y = 1000; r.b = 3; r.vy = -260; prende(r, x, 990, false); } ARTE.regalo(c, r.x, r.y, .8, r.rot, r.k);
  }
  // --- 2. le agarra sueño, baja detrás de la casa y nos metemos por la ventana
  const VEN = { x: 905, y: 825 };
  ESC.sueno = {
    entra() { for (const z of ZONAS) luces[z].a = 1; musica('cuna'); bucle('cascabeles', .12); luego(1.6, () => sonar('bostezo', { vol: 1.1 })); luego(4.4, () => decir('sueno')); luego(8.6, () => { for (const z of ZONAS) luces[z].a = .18; }); luego(9.9, () => { sonar('resorte'); sonar('tejas', { en: .1 }); temblor = .6; bucle('cascabeles', 0); for (let i = 0; i < 16; i++) part.push({ x: azar(780, 1400), y: azar(430, 500), vx: azar(-60, 60), vy: -azar(30, 90), g: -10, v: 1.6, t: 0, r: azar(30, 60), hum: '#fff' }); }); luego(11, () => { decir('shh'); bucle('ronca', .5); }); luego(15.2, () => ir('cuarto')); },
    toca() { },
    pinta(dt) {
      const x = tE < 3 ? lerp(2500, 900, suave(tE / 3)) : 900, cae = suave((tE - 8.2) / 1.9), y = 330 + 12 * sen(T * 1.7) + cae * 560, z = 1 + Math.pow(suave((tE - 11.2) / 3.9), 2) * 5.5;
      c.save(); c.translate(960, 540); c.scale(z, z); const k = suave((z - 1) / 3); c.translate(-lerp(960, VEN.x, k), -lerp(540, VEN.y, k)); exterior(dt, () => { if (cae < 1) trineo(x, y, -1, .95, T, tE < 1.5 ? 0 : tE < 4.6 ? 1 : 2); }, () => { brillo(c, VEN.x, VEN.y, 170, '255,180,70', .5 * suave(tE - 8.6)); }); c.restore();
      if (tE > 3.6 && tE < 9.6 && Math.floor(tE * 1.6) !== Math.floor((tE - dt) * 1.6)) zeta(x - 40, y - 330, 100); if (tE > 11 && Math.floor(tE * 1.4) !== Math.floor((tE - dt) * 1.4)) zeta(960, 480, 130);
      const v = suave((tE - 14.3) / .8); if (v) { c.fillStyle = `rgba(247,181,72,${v})`; c.fillRect(0, 0, 1920, 1080); }
    }
  };
  // --- 3. adentro: duerme y hay que gritar
  let D = {};
  ESC.cuarto = {
    entra() { D = { modo: 'quieto', et: 0, niv: 0, cort: 0, cortA: 0, susto: 0, hueco: 830, golpe: 0 }; musica('cuna'); luego(.3, () => { D.cortA = 1; sonar('ventana'); bucle('ronca', .8); }); luego(3, () => decir('griten')); luego(4.4, () => { D.modo = 'escucha'; }); },
    toca() { if (D.modo === 'escucha') { D.niv += .09; D.golpe = 1; } },
    pinta(dt) {
      if (D.modo === 'asoma') return asoma(dt); if (D.modo === 'escucha') { const g = grito(), dur = [2.6, 3.4, 4.2][D.et]; D.niv += (ap ? dt / dur : 0) + g * dt * .55 - (ap || g > .05 ? 0 : dt * .05); D.niv = Math.max(0, D.niv); temblor = Math.max(temblor, (ap || g > .1 ? .35 : 0) * (1 + D.et * .4)); if (ap && azar() < dt * 9 || g > .1 && azar() < dt * 9) D.golpe = 1; if (D.niv >= 1) sigue(); }
      D.golpe = Math.max(0, D.golpe - dt * 2.4); D.cort = lerp(D.cort, D.cortA, 1 - Math.exp(-dt * 3.2)); D.susto = Math.max(0, D.susto - dt);
      const duerme = D.modo === 'escucha' || D.modo === 'quieto', ro = sen(tE * 1.75), z = 1 + .02 * D.niv; c.save(); c.translate(960, 600); c.scale(z, z); c.translate(-960, -600);
      c.drawImage(ARTE.sala(), 0, 0, 1920, 1080); ARTE.salaViva(c, T); c.save(); const sac = (D.golpe + D.niv * .4) * (duerme ? 1 : 0); c.translate(960 + sen(T * 47) * 7 * sac, 985); c.rotate(sen(T * 39) * .008 * sac); ARTE.sillonAtras(c);
      const salto = D.susto > 0 ? Math.abs(sen(D.susto * 9)) * 60 * D.susto : 0; if (D.modo !== 'vacio') cuadro(duerme ? 'duerme' : 'despierta', 0, 26, -88 - salto, 790, 1 + (duerme ? .008 * ro : 0), duerme ? .05 + .02 * ro : 0); ARTE.orejeras(c); ARTE.sillonFrente(c, tE, true); c.restore(); c.restore();
      if (duerme && D.cort > .6) { const f = D.et ? 1.9 : 1.2; if (Math.floor(tE * f) !== Math.floor((tE - dt) * f)) zeta(1080, 330, D.et ? 150 : 110); }
      if (D.modo === 'escucha') { for (let i = 0; i < 3; i++) for (const l of [-1, 1]) { const u = (T * 1.5 + i / 3) % 1, a = (ap || D.golpe > .2 ? 1 : .22) * (1 - u); c.strokeStyle = `rgba(255,240,150,${a})`; c.lineWidth = 20 - 10 * u; c.beginPath(); c.arc(960 - l * 940, 900, 160 + u * 380, l > 0 ? -1.15 : Math.PI + .1, l > 0 ? -.1 : Math.PI + 1.15); c.stroke(); } }
      ARTE.cortinas(c, D.cort, T, D.hueco); const n = 17, p = D.modo === 'escucha' ? D.niv * n : D.modo === 'quieto' ? 0 : n; for (let i = 0; i < n; i++) if (i < p) brillo(c, i * 120, 66, 58 + 10 * sen(T * 14 + i), '255,225,110', 1);
      if (D.modo === 'escucha' && !ap && D.golpe < .1 && !mic) ARTE.mano(c, 1500, 860, 1.25, sen(T * 8) > 0);
    }
  };
  function sigue() {
    D.et++; D.niv = 0; D.modo = 'amaga'; D.susto = 1; temblor = 1; callar(); sonar('resorte'); chispas(960, 380, 40);
    if (D.et < 3) { luego(.35, () => decir(D.et === 1 ? 's1' : 's2')); luego(2.7, () => { D.modo = 'quieto'; sonar('resorte', { rit: .7, vol: .7 }); bucle(D.et > 1 ? 'roncafuerte' : 'ronca', 1); }); luego(3.7, () => decir(D.et === 1 ? 'mas' : 'ultima')); luego(5.4, () => { D.modo = 'escucha'; }); }
    else { musica(''); luego(.3, () => decir('s3')); luego(.9, () => { D.susto = 1; }); luego(2.7, () => { D.cortA = 0; sonar('ventana'); }); luego(3.5, () => { decir('desperto'); musica('final', .8); }); luego(4.4, () => { D.modo = 'asoma'; D.t0 = tE; sonar('ventana'); sonar('jojo', { vol: 1.35, en: .05 }); vozHasta = ctx ? ctx.currentTime + 2.6 : 0; for (let i = 0; i < 5; i++) luego(.3 + i * .5, () => chispas(azar(300, 1620), azar(200, 500), 34, null, 1.3)); }); luego(8.2, () => decir('voy')); luego(10.6, () => { D.cortA = -1; sonar('ventana'); sonar('pasos'); }); luego(12, () => ir('salida')); }
  }
  function rayos() { c.fillStyle = ARTE.rad(c, 960, 560, 40, 1200, '#fff2b0', '#ffb52e', '#e2541f', '#8e1830'); c.fillRect(0, 0, 1920, 1080); c.save(); c.translate(960, 560); c.rotate(T * .22); c.fillStyle = 'rgba(255,255,220,.28)'; for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); c.beginPath(); c.moveTo(0, 0); c.lineTo(1300, -130); c.lineTo(1300, 130); c.fill(); } c.restore(); }
  function asoma(dt) { const t = tE - D.t0, h = hojas.viene; rayos(); if (h) cuadro('viene', t < 2.1 ? enT('viene', t) : t < 5 ? 9 + vaiven(t - 2.1, 10, 8) : enT('viene', 1.93 + (t - 5) * .8), 960, 1230, 1210); const hu = 300; D.cort = D.cortA < 0 ? Math.max(0, D.cort - dt * 1.6) : Math.min(1, D.cort + dt * 2.6); ARTE.cortinas(c, suave(D.cort), T, hu); for (let i = 0; i < 17; i++) brillo(c, i * 120, 66, 50 + 16 * sen(T * 10 + i * 2), '255,225,110', 1); }
  // --- 4. sale corriendo: que entre el de verdad. Tocar = fuegos artificiales
  ESC.salida = {
    entra() { apagar(1); musica('final'); D.sal = 0; luego(.2, () => fuego(700, 220)); luego(3.6, () => sonar('pasos', { vol: .9 })); luego(5.2, () => { decir('llamen'); }); luego(11, () => bucle('cascabeles', .3)); luego(16, function r() { if (esc === 'salida') { decir('llamen', false); luego(14, r); } }); },
    toca(x, y) { fuego(lim(x, 80, 1840), lim(y, 100, 620)); },
    pinta(dt) {
      exterior(dt); if (azar() < dt * .75) fuego(azar(420, 1400), azar(110, 400), azar() < .5); const h = hojas.chau, u = suave(tE / .5) - suave((tE - 3.4) / .5); if (h && u > .01) { const a = 1000, t = tE - .5; brillo(c, 1660, 700, 620, '255,200,90', .4 * u); cuadro('chau', t < 1.75 ? enT('chau', t) : h.n - 3 + vaiven(t, 3, 8), 1924 - a * h.w / h.h / 2, 1200 + a * (1 - u), a); }
      if (tE > 5) { const p = .5 + .5 * sen(T * 4); brillo(c, 1770, 930, 240 + 50 * p, '255,190,80', .2 + .25 * p); for (let i = 0; i < 2; i++) if (azar() < .35) part.push({ x: azar(1680, 1860), y: azar(960, 1040), vx: azar(-20, 20), vy: -azar(60, 160), g: 0, v: 1.6, t: 0, r: azar(8, 18), col: '255,225,130' }); }
    }
  };
  function pulgarArriba(dt) { if (!pulgar || !img.pulgar) return; pulgar.t += dt; const u = pulgar.t, e = u < .45 ? 1 - Math.pow(1 - u / .45, 3) * cos(u * 9) : 1, s = suave((u - pulgar.d) / .35), a = 800, w = a * img.pulgar.width / img.pulgar.height, k = e - s; c.save(); c.translate(1920 + w * (1 - k), 1085); c.rotate(.03 * sen(u * 7)); brillo(c, -w * .5, -a * .5, 560, '255,210,100', .5 * k); c.drawImage(img.pulgar, -w, -a, w + 14, a + 12); c.restore(); if (u > pulgar.d + .5) pulgar = null; }
  // --- pantalla y reloj
  let ES = 1, OX = 0, OY = 0; function medir() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, Math.sqrt(1600 * 900 / (w * h))); cv.width = Math.round(w * d); cv.height = Math.round(h * d); ES = Math.min(cv.width / 1920, cv.height / 1080); OX = (cv.width - 1920 * ES) / 2; OY = (cv.height - 1080 * ES) / 2; document.body.classList.toggle('parado', h > w * 1.1); }
  addEventListener('resize', medir); addEventListener('orientationchange', () => setTimeout(medir, 300));
  function vuelta(ms) {
    requestAnimationFrame(vuelta); const dt = Math.min(.05, (ms - antes) / 1000 || .016); antes = ms; if (!listo || document.hidden) return; T += dt; tE += dt; const ya = cola.filter(k => k.t <= tE); if (ya.length) { cola = cola.filter(k => k.t > tE); const e0 = esc; for (const k of ya) if (esc === e0) k.f(); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#060a1c'; c.fillRect(0, 0, cv.width, cv.height); temblor = Math.max(0, temblor - dt * 1.6); const q = temblor * 12; c.setTransform(ES, 0, 0, ES, OX + sen(T * 71) * q * ES, OY + cos(T * 83) * q * ES); c.save(); c.beginPath(); c.rect(-20, -20, 1960, 1120); c.clip(); ESC[esc].pinta(dt); particulas(dt); pulgarArriba(dt); c.restore();
    if (OX > 1 || OY > 1) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#060a1c'; if (OX > 1) { c.fillRect(0, 0, OX, cv.height); c.fillRect(cv.width - OX, 0, OX + 1, cv.height); } if (OY > 1) { c.fillRect(0, 0, cv.width, OY); c.fillRect(0, cv.height - OY, cv.width, OY + 1); } }
  }
  function pulsar(x = 960, y = 400) { audio(); ap = true; ESC[esc]?.toca?.(x, y); } const soltar = () => { ap = false; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); const r = cv.getBoundingClientRect(), k = cv.width / r.width; pulsar(((e.clientX - r.left) * k - OX) / ES, ((e.clientY - r.top) * k - OY) / ES); }); for (const n of ['pointerup', 'pointercancel', 'blur']) addEventListener(n, soltar); addEventListener('contextmenu', e => e.preventDefault());
  const ORDEN = { 1: 'regalos', 2: 'sueno', 3: 'cuarto', 4: 'salida' };
  addEventListener('keydown', e => { if (e.repeat || esc === 'menu' || esc === 'nada') return; if (ORDEN[e.key]) ir(ORDEN[e.key]); else if (e.key === 'd') despertarYa(); else if ([' ', 'Enter', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); pulsar(azar(400, 1500), azar(150, 420)); } }); addEventListener('keyup', soltar);
  function despertarYa() { if (esc !== 'cuarto') { ir('cuarto'); D.cort = D.cortA = 1; cola = []; } if (D.modo === 'asoma') return; D.et = 2; cola = []; sigue(); }
  async function arrancar(datos) { ({ img, casa, hojas, sndMeta } = datos); if (datos.img.pulgar) img.pulgar = datos.img.pulgar; apagar(1); medir(); listo = true; esc = 'menu'; ESC.menu.entra(); requestAnimationFrame(vuelta); }
  return { arrancar, ir, audio, bufs, microfono, despertarYa, pulsar, soltar, estado: () => ({ esc, tE, R, D, luces, T, ap, part: part.length }) };
})();
