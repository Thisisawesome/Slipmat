// De grond beeft: bij elke stap van een titaan loopt er een golf door het land, springt alles even op en schudt je beeld mee.
'use strict';
const BEEF = {
  L: [], i: 0, T: [{ t: 0, r: 0 }, { t: 0, r: 0 }], W: [], tv: 0, ruw: 0,
  /** Een klap op de grond. g = 1 is een voetstap van een titaan, 2 een val, 3 een ontploffing van een flatgebouw. */
  sla(x, y, z, g = 1, lg = 0) { const e = U.bev.value[this.i = (this.i + 1) % 4]; this.L[this.i] = { x, y, z, g, r: 0, a: .62 * Math.sqrt(g), e }; e.set(x, z, 0, 0); if (!race) return; for (const k of TV ? [] : race.M) { if (k.kerker || k.pl || !!k.laag !== !!lg) continue; const a = k.loop || k, d = Math.hypot(a.x - x, a.z - z), hoog = Math.abs(a.y - y); if (d > 640 || hoog > 260) continue; this.W.push({ k, t: d / 170, f: klem(g * (1 - d / 640) ** 1.7 * (1 - hoog / 260), 0, 1.35), d }); } if (TV) { const c = CAM[0].c.position, d = Math.hypot(c.x - x, c.y - y, c.z - z); if (d < 520) this.tv = Math.max(this.tv, klem(g * (1 - d / 520) ** 1.3 * .9, 0, 1.1)); } },
  /** Doorlopend gerommel, zolang er in de buurt gelopen of gevochten wordt. */
  rommel(k, f) { const o = this.T[k.mens]; if (o) o.r = Math.max(o.r, f); },
  raak(w) {
    const k = w.k, o = this.T[k.mens], f = w.f; if (!o || !race.M.includes(k)) return; o.t = Math.min(1.25, Math.max(o.t, f) + f * .25); o.k = 1; if (f > .25) try { if (OPT.tril !== 0 && navigator.vibrate) navigator.vibrate(f > .8 ? [90, 25, 130, 20, 60] : f > .45 ? [60, 25, 50] : 35); } catch (e) { }
    const l = k.loop; if (l) { if (l.st === 'grond' && f > .3 && !l.zit && !l.sk && !l.vf && !(l.vast > 0)) { l.vy = 1.6 + f * 3.4; l.y += .06; l.st = 'lucht'; if (f > .85 && l.een) l.een('hit', 1.5, .5); } } else if (f > .22 && k.so === WEG && !(k.vy > 1)) { k.vy = 1.4 + f * 3; k.y += .05; k.tol = k.tol || 0; }
    /* ramen rammelen, alarmen gaan af */ if (f > .3) G.fx('ttram', f * .5, 0, .9 + Math.random() * .2); if (f > .55 && (this.al = this.al || 0) < race.nu && streek((l || k).x, (l || k).z, 20, 0) === 6) { this.al = race.nu + 9; for (let i = 0; i < 6; i++) setTimeout(() => G.fx('toeter', .16, i % 2 ? .6 : -.6, 1.12), 500 + i * 420); }
  },
  stap(dt) {
    for (const q of this.L) { if (!q || q.uit) continue; q.r += dt * 170; const a = q.a / (1 + q.r / 42) * Math.max(0, 1 - q.r / 420); q.e.set(q.x, q.z, q.r, a); if (a <= .001) { q.uit = 1; q.e.w = 0; } }
    this.W = this.W.filter(w => { if ((w.t -= dt) > 0) return true; this.raak(w); return false; }); for (const o of this.T) { o.t = Math.max(0, o.t - dt * (o.t > .5 ? 1.5 : .85)); o.r = Math.max(0, o.r - dt * .8); } this.tv = Math.max(0, this.tv - dt * 1.2);
  },
  /** Het beeld schudt: een harde stoot omhoog en daarna een dreun die uitdooft. */
  schud(c, f, t, z) { f = Math.min(1.3, f); const a = f * f, s = (q, p) => Math.sin(t * q + p + z), px = (s(31, 0) * .6 + s(47, 2) * .4) * a * .34, py = (s(39, 1) * .7 + s(58, 4) * .3) * a * .6, pz = s(35, 3) * a * .3; c.position.x += px; c.position.y += py; c.position.z += pz; c.rotateZ((s(23, 5) * .7 + s(41, 1) * .3) * a * .034); c.rotateX((s(37, 2) * .6 + s(53, 0) * .4) * a * .022); c.updateMatrixWorld(); return [px, py, pz]; },
  kam(C, k) { const o = this.T[k.mens]; if (!o || k.kerker || !race) return; const f = Math.max(o.t, o.r); if (f < .04) return; const c = C.c; this.o = this.o || []; this.o[k.mens] = this.schud(c, f, race.nu, k.mens * 9); }
};
{
  const v0 = volg; volg = function (C, k, dt, asp) { const o = BEEF.o && BEEF.o[k.mens]; if (o) { C.c.position.x -= o[0]; C.c.position.y -= o[1]; C.c.position.z -= o[2]; BEEF.o[k.mens] = null; } v0(C, k, dt, asp); if (!k.foto) BEEF.kam(C, k); };
  const s0 = SPEEL.stap; SPEEL.stap = function (dt, C) { s0.call(this, dt, C); BEEF.stap(dt); };
}
