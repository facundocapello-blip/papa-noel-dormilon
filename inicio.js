// Baja el paquete cifrado, lo abre con la clave del link y arranca. La clave va después del # y nunca viaja al servidor.
(async () => {
  const $ = s => document.querySelector(s), nota = t => { $('#nota').textContent = t; }, guardada = (() => { try { return localStorage.getItem('pnd'); } catch { return null; } })();
  const clave = location.hash.slice(1) || guardada; if (!clave) return nota('Falta la clave: abrí el link completo que te pasaron.');
  const cartel = () => { nota(document.body.classList.contains('parado') ? 'Acostá el celular para que se vea grande.' : ''); };
  try {
    const de64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), k => k.charCodeAt(0)), r = await fetch('datos.bin'); if (!r.ok) throw Error('sin datos'); const tot = +r.headers.get('content-length') || 0, partes = []; let van = 0;
    if (r.body?.getReader) { const l = r.body.getReader(); for (; ;) { const { done, value } = await l.read(); if (done) break; partes.push(value); van += value.length; if (tot) nota(`Cargando… ${Math.min(99, Math.round(van / tot * 100))}%`); } } else partes.push(new Uint8Array(await r.arrayBuffer()));
    const todo = new Uint8Array(await new Blob(partes).arrayBuffer()); let claro;
    try { const k = await crypto.subtle.importKey('raw', de64(clave), 'AES-GCM', false, ['decrypt']); claro = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: todo.subarray(0, 12) }, k, todo.subarray(12))); } catch { return nota('El link está incompleto: copialo entero, hasta el final.'); }
    try { localStorage.setItem('pnd', clave); } catch { }
    const n = new DataView(claro.buffer).getUint32(0), ind = JSON.parse(new TextDecoder().decode(claro.subarray(4, 4 + n))), trozo = k => { const [a, l] = ind.archivos[k]; return claro.subarray(4 + n + a, 4 + n + a + l); }, img = {}, voces = {};
    await Promise.all(Object.keys(ind.archivos).map(async k => { const id = k.replace(/\.\w+$/, ''); if (k.endsWith('.mp3')) { voces[id] = trozo(k).slice().buffer; return; } const u = URL.createObjectURL(new Blob([trozo(k)], { type: 'image/webp' })), i = new Image(); i.src = u; await i.decode(); img[id] = i; }));
    await document.fonts.load('900 40px Fredoka').catch(() => { }); await JUEGO.arrancar({ img, casa: ind.casa, hojas: ind.hojas, sndMeta: ind.snd }); $('#tapa').classList.remove('lisa'); $('#dale').disabled = false; cartel(); addEventListener('resize', cartel);
    $('#dale').onclick = async () => {
      const x = JUEGO.audio(); $('#dale').disabled = true; $('#dale').textContent = '…'; await Promise.all(Object.entries(voces).map(([k, b]) => new Promise(ok => x.decodeAudioData(b, d => { JUEGO.bufs[k] = d; ok(); }, ok))));
      try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch?.(() => { }); screen.orientation?.lock?.('landscape')?.catch?.(() => { }); } catch { } vigilia(); $('#tapa').style.display = 'none'; $('#menu').style.display = 'flex'; JUEGO.ir('regalos');
    };
  } catch (e) { console.error(e); nota('No se pudo cargar. Revisá internet y volvé a abrir el link.'); }
  let cand = null; async function vigilia() { try { cand = await navigator.wakeLock?.request('screen'); } catch { } } document.addEventListener('visibilitychange', () => { if (!document.hidden && $('#tapa').style.display === 'none') { vigilia(); JUEGO.audio(); } });
  let cierra; $('#puntos').onclick = () => { $('#menu').classList.toggle('ab'); clearTimeout(cierra); cierra = setTimeout(() => $('#menu').classList.remove('ab'), 9000); };
  $('#ops').onclick = async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.e) JUEGO.ir(b.dataset.e); else if (b.dataset.x === 'ya') JUEGO.despertarYa(); else if (b.dataset.x === 'mic') { const si = await JUEGO.microfono(); b.classList.toggle('si', si); return; } else if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); $('#menu').classList.remove('ab'); b.blur(); };
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
})();
