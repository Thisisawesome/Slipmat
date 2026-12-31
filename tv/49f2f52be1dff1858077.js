// Voorbeeld op de tv: de trailer en de Nieuwjaarsshow bekijken zonder dat er iemand speelt en zonder dat de klok klopt.
'use strict';
const VOORB = {
  aan: 0, eigen: 0, v: null, u: null,
  L: [['trailer', 'De trailer', 'Twee minuten'], ['nj', 'De hele Nieuwjaarsshow', 'Achtentwintig minuten', -1200], ['par', 'Alleen de parade', 'Vijf minuten', -1120], ['vw', 'Aftellen en vuurwerk', 'Zes minuten', -60]],
  menu() {
    if (!TV || this.m) return; const m = this.m = el('div'); m.id = 'vbmenu'; m.append(el('p', '', 'Voorbeeld bekijken'));
    for (const q of this.L) { const b = el('button'); b.dataset.k = 1; b.append(el('b', '', q[1]), el('span', '', q[2])); b.onclick = () => this.start(q); if (q[0] === 'trailer') { b.hidden = true; fetch('film/trailer.json').then(r => r.json()).then(j => { b.hidden = !j.n; }).catch(() => { }); } m.append(b); }
    ($('#netbegin') || $('#net .vel')).append(m);
  },
  async start(q) {
    if (this.aan) return; if (q[0] === 'trailer') return this.trailer(); this.aan = 1; this.eind = q[0] === 'par' ? -790 : q[0] === 'vw' ? 300 : 479; this.label('Voorbeeld. Druk op Terug om te stoppen');
    window.SHOWNEP = ['nj', q[3]]; SHOW.nepT = 0; SHOW.gezapt = undefined;
    if (!(race && race.roam && scherm === 'race')) { this.eigen = 1; const p = { x: PLEIN.X + 30, y: PLT.D, z: PLEIN.Z + 178, h: Math.PI, lg: 0 }, R = RACERS.slice(0, 1).map((r, i) => ({ nid: 0, mens: 1, nm: r.naam, ri: i, dr: OPT.dr[i] || {} })); try { await startAvontuur('vrij', p, { t: 'avontuur', soort: 'vrij', n: 0, st: p, R, sl: 990001 }); } catch (e) { fout_(e); return this.uit(); } if (!this.aan) return this.uit(); SHOWNEP[1] = q[3]; SHOW.nepT = 0; }
  },
  async trailer() {
    this.aan = 2; const d = this.d = el('div'); d.id = 'vbfilm'; const v = this.v = el('video'); v.playsInline = true; v.onended = () => this.uit(); v.onerror = () => { if (this.aan === 2) { this.uit(); this.melding('De trailer kan niet worden afgespeeld'); } }; const t = el('p', '', 'De trailer wordt klaargezet'); d.append(v, t); document.body.append(d);
    try { if (!this.u) { const n = (await (await fetch('film/trailer.json')).json()).n, B = []; for (let i = 0; i < n; i++) { const r = await fetch(`film/trailer${i}.bin`); if (!r.ok) throw Error('mist'); B.push(await r.blob()); } this.u = URL.createObjectURL(new Blob(B, { type: 'video/mp4' })); } if (this.aan !== 2) return; MIC.leeg(); if (G.c) G.c.suspend(); v.src = this.u; await v.play(); t.remove(); } catch (e) { fout_(e); if (this.aan === 2) { this.uit(); this.melding('De trailer is er nog niet. Start de tv-app opnieuw'); } }
  },
  melding(t) { const e = $('#netmeld'); if (e) { e.textContent = t; e.hidden = false; } },
  label(t) { let e = $('#vblabel'); if (!e) { e = el('div'); e.id = 'vblabel'; document.body.append(e); } e.textContent = t; e.hidden = !t; clearTimeout(this.lt); if (t) this.lt = setTimeout(() => { e.hidden = true; }, 9000); },
  uit() {
    if (!this.aan) return; const w = this.aan; this.aan = 0; this.label(''); if (w === 2) { if (this.v) { this.v.pause(); this.v.removeAttribute('src'); this.v.load(); } if (this.d) this.d.remove(); this.v = this.d = null; if (G.c) G.c.resume(); if (this.zien) this.zien(); return; }
    delete window.SHOWNEP; SHOW.gezapt = null; if (OMR.z) OMR.zap(0); if (this.eigen) { this.eigen = 0; zetNr++; weg(); TVR.begin(); }
  },
  tik() { if (this.aan === 1 && window.SHOWNEP && scherm === 'race' && SHOW.N && SHOW.N.t > this.eind) this.uit(); }
};
if (TV) {
  /* in het voorbeeld is het altijd de komende jaarwisseling */ { const m0 = SHOW.maakNu; SHOW.maakNu = function () { const r = m0.apply(this, arguments); if (r && VOORB.aan) { const D = FEEST.nu(); r.jaar = D.getFullYear() + (D.getMonth() > 5 ? 1 : 0); } return r; }; }
  { const w = { v: NET.aan }; Object.defineProperty(NET, 'aan', { configurable: true, get: () => VOORB.aan ? 1 : w.v, set: x => { w.v = x; } }); }
  { const s0 = NET.stop; NET.stop = function (t) { if (VOORB.aan) { if (!t) VOORB.uit(); return; } return s0.call(this, t); }; }
  { const t0 = NET.toon; NET.toon = function () { const r = t0.apply(this, arguments); VOORB.menu(); return r; }; }
  { const m0 = WER.tvMee; WER.tvMee = function () { if (VOORB.aan) return; return m0.call(this); }; }
  addEventListener('keydown', e => { if (VOORB.aan && /^(Escape|Backspace|GoBack|BrowserBack)$/.test(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); VOORB.uit(); } else if (VOORB.aan === 2) { e.preventDefault(); e.stopImmediatePropagation(); if (VOORB.v && /^(Enter| |MediaPlayPause)$/.test(e.key)) VOORB.v.paused ? VOORB.v.play() : VOORB.v.pause(); } }, true);
  setInterval(() => VOORB.tik(), 500);
  const s = el('style'); s.textContent = '#vbmenu{position:fixed;right:6vw;top:16.5vh;width:min(34vw,560px);display:grid;gap:1.3vh}#vbmenu button[hidden]{display:none}#vbmenu p{margin:0;font-size:1.6vw}#vbmenu button{display:grid;gap:.5vh;justify-items:start;text-align:left;padding:1.7vh 1.4vw;background:#1c2350;color:#fff;border:0;border-left:.5vw solid #ffd60a}#vbmenu button.focus{background:#ff5a2e}#vbmenu b{font:italic 900 2vw/1.1 Smal,Nunito,sans-serif}#vbmenu span{font:700 1.15vw/1.2 Nunito,sans-serif;opacity:.85}#vbfilm{position:fixed;inset:0;z-index:90;background:#000;display:grid;place-items:center;color:#fff}#vbfilm video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}#vblabel{position:fixed;left:50%;bottom:5vh;transform:translateX(-50%);z-index:80;background:rgba(10,12,24,.85);color:#fff;padding:1vh 1.4vw;border-radius:8px;font:800 1.5vw/1.2 Nunito,sans-serif}#vblabel[hidden]{display:none}'; document.head.append(s);
}
