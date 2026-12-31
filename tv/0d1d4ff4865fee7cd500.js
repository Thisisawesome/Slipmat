// Besturing. FLX2 (via de app of Web MIDI), toetsenbord en vingers komen allemaal uit op IN[0] en IN[1].
'use strict';
const OPT = (() => { try { return JSON.parse(localStorage.getItem('slipmat') || '{}'); } catch (e) { return {}; } })();
/* Opstartbewaking: lukte de vorige start niet, dan begint het spel in de lichte stand. */
const START = { n: 0, licht: 0 }; try { START.n = +localStorage.getItem('slipstart') || 0; if (START.n > 0 || window.AndroidApp && AndroidApp.licht && AndroidApp.licht()) localStorage.setItem('sliplicht', '1'); START.licht = +localStorage.getItem('sliplicht') || 0; localStorage.setItem('slipstart', START.n + 1); } catch (e) { }
const startGoed = () => { if (/[?&]tv/.test(location.search)) setTimeout(() => { try { localStorage.removeItem('sliplicht'); } catch (e) { } }, 1200000); try { localStorage.setItem('slipstart', '0'); } catch (e) { } if (window.AndroidApp && AndroidApp.stap) AndroidApp.stap('klaar'); }, lichtZet = v => { try { localStorage.setItem('sliplicht', v ? '1' : '0'); localStorage.setItem('slipstart', '0'); } catch (e) { } location.reload(); };
const meld = s => { START.stap = s; if (window.AndroidApp && AndroidApp.stap) AndroidApp.stap(s); };
addEventListener('error', e => { if (e.message && window.AndroidApp && AndroidApp.stap && START.stap !== 'klaar') AndroidApp.stap('fout ' + e.message.slice(0, 140)); });
const adem = () => new Promise(r => { let k = 0; const f = () => { if (!k) { k = 1; setTimeout(r, 4); } }; requestAnimationFrame(f); setTimeout(f, 120); });
const bewaar = () => { try { localStorage.setItem('slipmat', JSON.stringify(OPT)); } catch (e) { } };
OPT.plek = OPT.plek || {}; if (OPT.wereld === 4) { OPT.wereld = 5; OPT.laatst = null; } if (OPT.wereld !== 5) { OPT.wereld = 5; OPT.band = {}; OPT.ontdekt = {}; OPT.laatst = null; if (OPT.v1 > 15) OPT.v1 += 3; } if (OPT.maatv !== 5) { OPT.maatv = 5; delete OPT.gemeten; delete OPT.schaal; } OPT.tijd = OPT.tijd || 0; OPT.knuppel = OPT.knuppel ?? true; OPT.gevoel = OPT.gevoel || 2; OPT.hulp = OPT.hulp || [true, true]; OPT.stand = OPT.stand || [0, 0]; OPT.niveau = OPT.niveau ?? 1; OPT.platen = OPT.platen || 0; OPT.beker = OPT.beker || {}; OPT.samen = OPT.samen || 0; OPT.winst = OPT.winst || 0; OPT.dr = OPT.dr || {}; OPT.beeld = OPT.beeld ?? -1; OPT.muziek = OPT.muziek ?? .5; OPT.effect = OPT.effect ?? .8;
const TV = /[?&]tv/.test(location.search); OPT.namen = Array.isArray(OPT.namen) ? OPT.namen : ['', ''];
/** Een spelernaam: letters, cijfers en een paar tekens, hooguit twaalf. */
const schoonNaam = s => String(s ?? '').normalize('NFC').replace(/[^\p{L}\p{N} _.!-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12), speelNaam = d => OPT.namen[d] || 'Speler ' + (d + 1);
const SLAG = [0, 150, 95, 60];                       // tikken van het jogwheel voor een volle stuuruitslag
const IN = [0, 1].map(() => ({ hoek: 0, raak: false, tik: 0, gas: 0, stuur: 0, pads: [], schud: 0, kd: {}, bron: '', hoog: .5, stok: null, op: 0, vast: [0, 0, 0, 0], jx: 0, jy: 0 }));
let FLX = false, opKnop = () => { }, opDraai = () => { }, opStel = () => { }; const kies = [0, 0], padBank = [0, 0];
function draai(d, n) { const q = IN[d]; q.hoek = klem(q.hoek + n / SLAG[OPT.gevoel], -1, 1); q.tik = performance.now(); q.schud += Math.abs(n); q.bron = 'jog'; kies[d] += n; if (Math.abs(kies[d]) > 45) { opDraai(d, Math.sign(kies[d])); kies[d] = 0; } }
function fader(d, v) { let g = (.5 - v) * 2 * (OPT.keer ? -1 : 1); g = Math.abs(g) < .12 ? 0 : (g - Math.sign(g) * .12) / .82; IN[d].gas = klem(g, -1, 1); IN[d].bron = 'jog'; schuifTeken(d); }
/** Eén MIDI-bericht van de FLX2: 0xB0/B1 = deck 1/2, jog 0x21-0x23, tempo 0x00, pads 0x97/0x99. */
function midi(st, a, b) {
  const h = st & 0xF0, k = st & 15; if (!FLX) { FLX = true; document.body.classList.add('flx'); }
  if (h === 0xB0 && k < 2) { if (a >= 0x21 && a <= 0x23) draai(k, b - 64); else if (a === 0) fader(k, b / 127); else if (a === 0x13) { IN[k].hoog = b / 127; hoogTeken(k); } else if (a === 7 || a === 0x0B || a === 0x0F) opStel(k, a === 7 ? 0 : a === 0x0B ? 1 : 2, b / 127); return; } if (h === 0xB0 && k === 6 && (a === 0x17 || a === 0x18)) return opStel(a - 0x17, 3, b / 127);
  if (h !== 0x90 && h !== 0x80) return; const aan = h === 0x90 && b > 0; if (k === 7 || k === 9) IN[(k - 7) / 2].vast[a & 3] = aan ? 1 : 0;
  if (k < 2) { if (a === 0x36) { IN[k].raak = aan; return; } if (aan && a === 0x0B) opKnop('play', k); if (aan && a === 0x0C) opKnop('cue', k); return; }
  if ((k === 7 || k === 9) && aan) { const d = (k - 7) / 2; if (padBank[d] !== (a & 0xF8)) { padBank[d] = a & 0xF8; lampNu = {}; } IN[d].pads.push(a & 7); opKnop('pad', d, a & 7); }
}
let uitgang = null, lampNu = {}; const APP = window.AndroidApp;
function lamp(d, soort, n, aan) { const st = soort === 'pad' ? 0x97 + d * 2 : 0x90 + d, a = soort === 'pad' ? padBank[d] + n : n, s = st + ',' + a; if (lampNu[s] === aan) return; lampNu[s] = aan; try { if (APP) APP.stuur(st, a, aan ? 127 : 0); else if (uitgang) uitgang.send([st, a, aan ? 127 : 0]); } catch (e) { } }
let appT = 0; function haalMidi(nu) {
  if (!APP) return; const s = APP.haal(); if (s) for (const m of s.split(';')) { const p = m.split(','); if (p.length === 3) midi(+p[0], +p[1], +p[2]); }
  if (nu > appT) { appT = nu + 1500; toonFlx(APP.verbonden()); }
}
let flxNaam = null; function toonFlx(n) { if (n === flxNaam) return; flxNaam = n; lampNu = {}; const e = document.getElementById('flx'); if (e) { e.classList.toggle('ja', !!n); e.lastChild.textContent = n ? 'FLX2 verbonden' : 'Geen FLX2'; } document.body.classList.toggle('flx', !!n); FLX = !!n; }
if (!APP && navigator.requestMIDIAccess) (async () => navigator.requestMIDIAccess())().then(a => { const h = () => { let n = ''; uitgang = null; a.inputs.forEach(i => { if (/FLX|DDJ|AlphaTheta/i.test(i.name)) { n = i.name; i.onmidimessage = e => midi(e.data[0], e.data[1], e.data[2] || 0); } }); a.outputs.forEach(o => { if (/FLX|DDJ|AlphaTheta/i.test(o.name)) uitgang = o; }); toonFlx(n); }; h(); a.onstatechange = h; }).catch(() => { });
/* toetsenbord: speler 1 WASD + 1234, speler 2 pijltjes + 7890; met Shift schiet je naar achteren */
const TOETS = { KeyW: [0, 'g'], KeyS: [0, 'r'], KeyA: [0, 'l'], KeyD: [0, 'h'], ArrowUp: [1, 'g'], ArrowDown: [1, 'r'], ArrowLeft: [1, 'l'], ArrowRight: [1, 'h'], KeyE: [0, 'o'], KeyQ: [0, 'n'], Period: [1, 'o'], Comma: [1, 'n'] }, SCHIET = { Digit1: [0, 0], Digit2: [0, 1], Digit3: [0, 2], Digit4: [0, 3], Digit7: [1, 0], Digit8: [1, 1], Digit9: [1, 2], Digit0: [1, 3] };
let alleen = false;
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; const t = TOETS[e.code]; if (t) { const d = alleen ? 0 : t[0]; if (!e.repeat) { IN[d].kd[t[1]] = 1; if (t[1] === 'l') opDraai(d, -1); if (t[1] === 'h') opDraai(d, 1); } IN[d].bron = 'toets'; e.preventDefault(); } if (e.key === 'Shift') IN[e.code === 'ShiftRight' && !alleen ? 1 : 0].kd.shift = 1; if (e.code === 'Space' && !e.repeat && race && race.M && race.M[0] && race.M[0].loop && scherm === 'race' && !pauze) { IN[0].pads.push(1); IN[0].vast[1] = 1; e.preventDefault(); return; } const s = SCHIET[e.code]; if (s && !e.repeat) { IN[alleen ? 0 : s[0]].pads.push(s[1] + (e.shiftKey && !IN[alleen ? 0 : s[0]].voet_ ? 4 : 0)); IN[alleen ? 0 : s[0]].vast[s[1]] = 1; } if (!e.repeat && (e.code === 'Enter' || e.code === 'Space')) { if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur(); e.preventDefault(); opKnop('play', e.code === 'Enter' && !alleen ? 1 : 0); } if (e.code === 'Escape') opKnop('cue', 0); });
addEventListener('keyup', e => { const t = TOETS[e.code]; if (t) { const d = alleen ? 0 : t[0]; IN[d].kd[t[1]] = 0; } if (e.key === 'Shift') for (const q of IN) q.kd.shift = 0; if (e.code === 'Space') IN[0].vast[1] = 0; const s = SCHIET[e.code]; if (s) IN[alleen ? 0 : s[0]].vast[s[1]] = 0; }); addEventListener('blur', () => { for (const q of IN) { q.kd = {}; q.vast = [0, 0, 0, 0]; } });
/** Elk beeld: stuur veert terug zodra je het wiel loslaat. */
function leesIn(dt) {
  const nu = performance.now(); haalMidi(nu);
  for (const q of IN) { if (q.op) { q.hoog = klem(q.hoog + q.op * dt * 1.5, 0, 1); hoogTeken(IN.indexOf(q)); } if (q.kd.o || q.kd.n) { q.hoog = klem(q.hoog + (q.kd.o ? 1 : -1) * dt * 1.5, 0, 1); hoogTeken(IN.indexOf(q)); }
    if (q.stok !== null) q.hoek += klem(q.stok - q.hoek, -dt * 9, dt * 9); else if (q.bron === 'toets') { const w = (q.kd.h ? 1 : 0) - (q.kd.l ? 1 : 0); q.hoek += klem(w - q.hoek, -dt * 5, dt * 5); if (q.kd.g !== undefined || q.kd.r !== undefined) q.gas = q.kd.r ? -1 : q.kd.g ? 1 : 0; }
    else if (!q.raak && nu - q.tik > 90) q.hoek *= Math.exp(-dt * (nu - q.tik > 220 ? 7 : 3));
    if (Math.abs(q.hoek) < .015) q.hoek = 0; q.stuur = Math.sign(q.hoek) * Math.abs(q.hoek) ** 1.15; q.schud *= Math.exp(-dt * 6);
  }
}
/* vingers: een draaischijf, een schuif en vier pads per speler */
function schuifTeken(d) { const e = document.querySelector(`.tafel[data-d="${d}"] .fk`); if (e) e.style.top = (50 - IN[d].gas * 38) + '%'; }
function hoogTeken(d) { const e = document.querySelector(`.half[data-d="${d}"] .hk`); if (e) e.style.top = (90 - IN[d].hoog * 80) + '%'; }
document.querySelectorAll('.hoogte').forEach(f => { const d = +f.dataset.d, zet = e => { const r = f.getBoundingClientRect(); IN[d].hoog = klem(1 - (e.clientY - r.top - r.height * .1) / (r.height * .8), 0, 1); hoogTeken(d); }; f.onpointerdown = e => { f.setPointerCapture(e.pointerId); zet(e); }; f.onpointermove = e => { if (e.buttons) zet(e); }; });
document.querySelectorAll('.tafel').forEach(t => {
  const d = +t.dataset.d, j = t.querySelector('.wiel'), f = t.querySelector('.fader'); let h0 = 0;
  const hoek = e => { const r = j.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  j.onpointerdown = e => { j.setPointerCapture(e.pointerId); h0 = hoek(e); IN[d].raak = true; }; j.onpointermove = e => { if (!IN[d].raak) return; const h = hoek(e); let v = h - h0; if (v > Math.PI) v -= 2 * Math.PI; if (v < -Math.PI) v += 2 * Math.PI; h0 = h; draai(d, v / 6.2832 * 427); }; j.onpointerup = j.onpointercancel = () => { IN[d].raak = false; };
  const zet = e => { const r = f.getBoundingClientRect(), v = klem((e.clientY - r.top) / r.height, 0, 1); fader(d, OPT.keer ? 1 - v : v); }; f.onpointerdown = e => { f.setPointerCapture(e.pointerId); zet(e); }; f.onpointermove = e => { if (e.buttons) zet(e); };
});
/* stuurknuppel: opzij is sturen, naar boven en beneden duwen is stijgen en dalen */
document.querySelectorAll('.stok').forEach(s => {
  const d = +s.dataset.d, k = s.firstElementChild, q = IN[d]; let x0 = 0, y0 = 0; const R = () => s.clientWidth * .36;
  const zet = e => { const r = R(), x = klem((e.clientX - x0) / r, -1, 1), y = klem((e.clientY - y0) / r, -1, 1); q.stok = Math.abs(x) < .08 ? 0 : (Math.abs(x) - .08) / .92 * Math.sign(x); q.jx = x; q.jy = -y; if (q.bron === 'toets') q.bron = 'stok'; const half = s.closest('.half'), so = half.classList.contains('voet') ? 9 : half.dataset.so; q.op = so > 0 && Math.abs(y) > .42 ? -Math.sign(y) * (Math.abs(y) - .2) / .8 : 0; k.style.transform = `translate(${x * r}px,${(so > 0 ? y : 0) * r}px)`; };
  s.onpointerdown = e => { s.setPointerCapture(e.pointerId); const b = s.getBoundingClientRect(); /* pak je hem in het midden, dan is dat het nulpunt */ x0 = b.left + b.width / 2; y0 = b.top + b.height / 2; if (Math.hypot(e.clientX - x0, e.clientY - y0) < b.width * .2) { x0 = e.clientX; y0 = e.clientY; } s.classList.add('vast'); zet(e); };
  s.onpointermove = e => { if (q.stok !== null) zet(e); }; s.onpointerup = s.onpointercancel = () => { q.stok = null; q.op = 0; q.jx = q.jy = 0; k.style.transform = ''; s.classList.remove('vast'); };
});
document.querySelectorAll('.vakken').forEach(v => { const d = +v.dataset.d;[...v.children].forEach((b, i) => { let y = 0; b.onpointerdown = e => { y = e.clientY; b.setPointerCapture(e.pointerId); const h = b.closest('.half'); if (h.classList.contains('voet')) { IN[d].pads.push(i); IN[d].vast[i] = 1; b.dataset.in = 1; } }; b.onpointercancel = () => { IN[d].vast[i] = 0; delete b.dataset.in; }; b.onpointerup = e => { IN[d].vast[i] = 0; if (b.dataset.in) { delete b.dataset.in; return; } if (!b.closest('.half').classList.contains('voet')) IN[d].pads.push(e.clientY - y > 30 ? i + 4 : i); }; }); });
