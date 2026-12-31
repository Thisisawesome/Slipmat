// Botsen met wat je ziet: van elk groot herkenningspunt is de echte vorm gemeten, laag voor laag. Geen onzichtbare muren meer in een poort, niet meer dwars door een pilaar, en op podia, steigers en trappen kun je gewoon staan.
'use strict';
const BMAAT = {
  M: null, F: null, G: 24, n: 0,
  laad() { return this.p_ = this.p_ || fetch('w/bots.bin').then(r => r.arrayBuffer()).then(b => {
    const D = new DataView(b), n = D.getUint32(0, true), nv = D.getUint32(4, true), M = new Map(), F = new Map(); for (let i = 0; i < n; i++) { const o = 8 + i * 8, x = D.getUint16(o, true) / 5, z = D.getUint16(o + 2, true) / 5, y0 = D.getInt16(o + 4, true) / 20, q = D.getUint8(o + 6), hg = q > 127, r = hg ? (q & 127) / 4 : q / 10, k = Math.floor(x / this.G) * 4096 + Math.floor(z / this.G); let L = M.get(k); if (!L) M.set(k, L = []); L.push({ x, z, r, y0, y1: y0 + D.getUint8(o + 7) / (hg ? 4 : 8), lg: 0 }); }
    const s = 8 + n * 8; for (let i = 0; i < nv; i++) { const o = s + i * 6, a = D.getUint16(o, true), c = D.getUint16(o + 2, true), k = Math.floor(a / 30) * 4096 + Math.floor(c / 30); let L = F.get(k); if (!L) F.set(k, L = new Float32Array(900).fill(-999)); L[c % 30 * 30 + a % 30] = D.getInt16(o + 4, true) / 40; } this.M = M; this.F = F; this.n = n; this.schoon(); }).catch(e => console.warn('bots', e)); },
  /** De oude ronde palen bij herkenningspunten vervallen zodra de gemeten vormen er zijn. */
  schoon() { if (!this.M || !W.vast) return; const L = W.vast.filter(v => !v.paal); W.vast.length = 0; for (const v of L) W.vast.push(v); W.vast.bt_ = 1; },
  bij(x, y, z, r, uit) { const M = this.M, G = this.G, a = Math.floor((x - r - 3) / G), b = Math.floor((x + r + 3) / G), c = Math.floor((z - r - 3) / G), d = Math.floor((z + r + 3) / G); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const L = M.get(i * 4096 + j); if (L) for (const v of L) if (v.y1 > y - 9 && v.y0 < y + 11 && Math.abs(v.x - x) < r + v.r && Math.abs(v.z - z) < r + v.r) uit.push(v); } },
  /** Hoogte van een vloer hier, of -999. */
  vloer(x, z) { const F = this.F; if (!F || x < 0 || z < 0) return -999; const a = Math.floor(x / .8), c = Math.floor(z / .8), L = F.get(Math.floor(a / 30) * 4096 + Math.floor(c / 30)); return L ? L[c % 30 * 30 + a % 30] : -999; }
};
{
  MOOI.paal = function (x, z, r, y0, y1) { if (!BMAAT.M) this.W.vast.push({ x, z, r, y0, y1, lg: 0, paal: 1 }); };
  const b0 = W.buren; W.buren = function (x, y, z, lg, r, uit) { if (BMAAT.M && !this.vast.bt_) BMAAT.schoon(); b0.call(this, x, y, z, lg, r, uit); if (!lg && BMAAT.M) BMAAT.bij(x, y, z, r, uit); return uit; };
  const g0 = grond; grond = function (x, z, y, o, lg = 0) { g0(x, z, y, o, lg); if (!lg && !o.weg && BMAAT.F) { const f = BMAAT.vloer(x, z); if (f > o.y && y > f - .8 && f > -900) { o.y = f; o.eiland = 1; } } return o; }; BMAAT.laad();
}
