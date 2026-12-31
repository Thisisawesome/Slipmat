// Rondkijken: veeg over een leeg stuk beeld (of sleep met de muis) en de camera draait mee. Overal: in de auto, te voet, op je board, in huis en op een planeet.
'use strict';
const DRAAI = {
  S: [0, 1].map(() => ({ y: 0, p: 0, dy: 0, id: null, sinds: 9, kap: 0 })), q1: new T.Quaternion(), q2: new T.Quaternion(), v: V3(), r: V3(), g: {},
  /** Loopt de camera bij deze speler vrij, dus niet vast achter een stuur? */
  vrij(k) { return !!(k.loop && !k.loop.sk && !k.pl && !k.kerker && !(IN[k.mens] && IN[k.mens].voet && IN[k.mens].voet.tank)); },
  /** Net geveegd: dan draait de camera niet meteen weer terug. */
  vast(k) { const S = this.S[k.mens]; return !!S && this.vrij(k) && (S.id !== null || S.kap); },
  leeg(e) { return !e.target.closest || !e.target.closest('button,a,input,.stok,.wiel,.fader,.hoogte,.vakken,.hmenu,.doel,.rond,#praat,#pauze,#mini,.bouwb,.kijkb'); },
  stap(dt) { for (let d = 0; d < race.M.length; d++) { const S = this.S[d], k = race.M[d]; if (S.id !== null) { S.sinds = 0; continue; } S.sinds += dt; if (this.vrij(k)) { if (S.kap && k.loop.mag > .1 && (S.kap -= dt) < 0) S.kap = 0; continue; } if (k.kerker) continue; /* achter het stuur komt hij vanzelf weer recht */ const v = Math.abs(k.v) + (k.loop ? 4 * Math.abs(k.loop.mag || 0) : 0); if (S.sinds > 1.1 && v > 1.5) { const f = Math.exp(-dt * 2.6); S.y *= f; S.p *= f; if (Math.abs(S.y) < .004) S.y = 0; } } },
  kantel(c, x, y, z, p) { if (Math.abs(p) < .003) return; const v = this.v.set(c.position.x - x, c.position.y - y, c.position.z - z), L = v.length() || 1, e = Math.asin(klem(v.y / L, -1, 1)), q = klem(e + p, .2, 1.42) - e; this.r.crossVectors(v, YAS).normalize(); this.q2.setFromAxisAngle(this.r, q); v.applyQuaternion(this.q2); c.quaternion.premultiply(this.q2); c.position.set(x + v.x, y + v.y, z + v.z); c.updateMatrixWorld(); },
  /** Zwaait de camera om de speler heen, nadat hij zijn gewone plek heeft gekregen. */
  na(C, k) {
    const S = this.S[k.mens]; if (!S || TV) return; if (S.wk !== k) { S.wk = k; S.y = S.p = S.kap = 0; } if (S.lp !== !!k.loop) { S.lp = !!k.loop; S.y = S.p = 0; } if (Math.abs(S.y) < .003 && Math.abs(S.p) < .003) return; const c = C.c, l = k.loop, px = l && !k.pl ? l.x : k.x, py = l && !k.pl ? l.y : k.y, pz = l && !k.pl ? l.z : k.z, u = k.pl ? k.bol_.u : YAS, v = this.v.set(c.position.x - px, c.position.y - py, c.position.z - pz).addScaledVector(u, -1.2), L = v.length() || 1, e = Math.asin(klem(v.dot(u) / L, -1, 1)), p = klem(e + S.p, k.so === DIEP ? -1 : -.12, 1.38) - e;
    this.q1.setFromAxisAngle(u, S.y); this.r.crossVectors(v, u).normalize(); this.q2.setFromAxisAngle(this.r, p); this.q1.multiply(this.q2); v.applyQuaternion(this.q1); c.quaternion.premultiply(this.q1); c.position.set(px + v.x + u.x * 1.2, py + v.y + u.y * 1.2, pz + v.z + u.z * 1.2);
    if (!k.pl) { const g = grond(c.position.x, c.position.z, c.position.y + 1.5, this.g, k.laag).y, lo = g + .55; let y = Math.max(c.position.y, lo); if (k.laag) y = Math.min(y, Math.max(lo, dakH(c.position.x, c.position.z) - .8)); if (k.so !== DIEP && !(l && l.onder)) y = Math.max(y, zeeN(k.laag) + .5); if (y !== c.position.y) { c.position.y = y; c.lookAt(px, py + 1.3, pz); } } c.updateMatrixWorld();
  }
};
if (!TV) {
  const wie = e => race && race.M.length > 1 && e.clientX > innerWidth / 2 ? 1 : 0;
  addEventListener('pointerdown', e => { if (scherm !== 'race' || !race || pauze || document.body.classList.contains('film') || e.button > 0 || !DRAAI.leeg(e)) return; const d = wie(e), S = DRAAI.S[d]; if (S.id !== null || !race.M[d]) return; S.id = e.pointerId; S.x = e.clientX; S.z = e.clientY; S.t = performance.now(); });
  addEventListener('pointermove', e => { for (let d = 0; d < 2; d++) { const S = DRAAI.S[d]; if (S.id !== e.pointerId) continue; const k = race && race.M[d]; if (!k || pauze || scherm !== 'race') { S.id = null; continue; } const dx = e.clientX - S.x, dy = e.clientY - S.z, f = 4.2 / Math.min(1100, innerWidth / race.M.length); S.x = e.clientX; S.z = e.clientY; if (DRAAI.vrij(k)) { const C = CAM[d]; if (C.h !== null) C.h -= dx * f; S.kap = 1.6; } else S.y = hoekV(S.y - dx * f); S.p = klem(S.p + dy * f * .7, -1.2, 1.2); } });
  const los = e => { for (const S of DRAAI.S) if (S.id === e.pointerId) S.id = null; }; addEventListener('pointerup', los); addEventListener('pointercancel', los); addEventListener('blur', () => { for (const S of DRAAI.S) S.id = null; });
  const v0 = volg; volg = function (C, k, dt, asp) { v0(C, k, dt, asp); if (k.kijk) KIJK.cam(C, k, dt, asp, race.K); else DRAAI.na(C, k); BOUW.zicht(k); };
  /* te voet op een planeet en op je board stuur je ook ten opzichte van wat je ziet */
  const b0 = Loper.prototype.stapBol; Loper.prototype.stapBol = function (dt, u) { const k = this.k, S = DRAAI.S[k.mens], C = CAM[k.mens]; if (!S || !C || !C.bf || u.tank || !S.y) return b0.call(this, dt, u); const f = C.bf; C.bf = lpd.copy(f).applyAxisAngle(k.bol_.u, S.y); b0.call(this, dt, u); C.bf = f; };
  const kc = Kerker.prototype.camera; Kerker.prototype.camera = function (C, k, dt, asp) { const S = DRAAI.S[k.mens]; if (!S || C.kid !== this) { if (S) S.y = S.p = 0; return kc.call(this, C, k, dt, asp); } const l = k.loop, tank = IN[k.mens].voet && IN[k.mens].voet.tank; if (tank && S.id === null && S.sinds > 1.1 && l.mag > .3) S.y *= Math.exp(-dt * 2.6); const h = l.h, r = k.kri; if (tank) l.h += S.y; else k.kri = (r ?? 0) + S.y / (Math.PI / 2); kc.call(this, C, k, dt, asp); DRAAI.kantel(C.c, l.x, 1, l.z, S.p); l.h = h; k.kri = r; };
}
const lpd = V3();
