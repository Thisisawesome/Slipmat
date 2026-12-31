// Recht op de weg: elke auto meet de grond onder zijn vier wielen en ligt daar plat op, op hellingen, bruggen, bermen en schansen.
'use strict';
const rcg = {}, rce = new T.Euler(0, 0, 0, 'YXZ');
const RECHT = {
  /** Hoogte, helling vooruit en helling opzij onder een auto. L en B zijn de halve wielbasis en spoorbreedte. */
  meet(x, y, z, h, lg, L, B, uit) {
    const s = Math.sin(h), c = Math.cos(h), m = (u, v) => { const g = grond(x + s * u + c * v, z + c * u - s * v, y + 1, rcg, lg || 0).y; return g; }; const g0 = m(0, 0); let a = m(L, B), b = m(L, -B), d = m(-L, B), e = m(-L, -B); /* een wiel over de rand van een brug of eiland hangt gewoon mee */ const ok = q => Math.abs(q - g0) < L * .95 + .25; if (!ok(a)) a = ok(b) ? b : 2 * g0 - (ok(e) ? e : g0); if (!ok(b)) b = ok(a) ? a : 2 * g0 - (ok(d) ? d : g0); if (!ok(d)) d = ok(e) ? e : 2 * g0 - b; if (!ok(e)) e = ok(d) ? d : 2 * g0 - a;
    const v = (a + b) / 2, k = (d + e) / 2; uit.p = Math.atan2(v - k, 2 * L); uit.r = Math.atan2((a + d) / 2 - (b + e) / 2, 2 * B); uit.y = (v + k) / 2; uit.g = g0; /* bol: niet door de bult zakken */ if (uit.y < g0) uit.y = Math.min(g0, uit.y + .25); return uit;
  },
  /** Zet een los voertuig plat op de grond. o bewaart de rustige stand. */
  op(g, o, dt, x, y, z, h, lg, L = 1.6, B = .85) { const q = o.rc_ = o.rc_ || { p: 0, r: 0, d: 0, n: 1 }, m = this.meet(x, y, z, h, lg, L, B, this.m_ = this.m_ || {}), vast = Math.abs(m.g - y) < 1.2, f = q.n ? 1 : Math.min(1, dt * 14); q.n = 0; q.p += ((vast ? m.p : 0) - q.p) * f; q.r += ((vast ? m.r : 0) - q.r) * f; q.d += ((vast ? klem(m.y - m.g, -.4, .4) : 0) - q.d) * f; g.position.set(x, y + q.d, z); g.quaternion.setFromEuler(rce.set(-q.p, h, q.r, 'YXZ')); }
};
{
  /* de racewagens, ook die van tegenstanders, verkeer en medespelers */
  const t0 = Kart.prototype.teken; Kart.prototype.teken = function (dt, t) {
    t0.call(this, dt, t); const a = this.a; if (!a || !a.g.visible || this.pl || this.kerker) return; if (this.loop) { const o = this.auto; if (o && !o.pl && !(o.so > 0)) { if (o.rcx !== o.x || o.rcz !== o.z || !((o.rct = (o.rct || 0) + 1) % 40)) { o.rcx = o.x; o.rcz = o.z; if (o.rc_) o.rc_.n = 1; RECHT.op(a.g, o, dt, o.x, o.y, o.z, o.h, o.lg ?? this.laag, 1.6, .95); } else if (o.rc_) { a.g.position.y = o.y + o.rc_.d; a.g.quaternion.setFromEuler(rce.set(-o.rc_.p, o.h, o.rc_.r, 'YXZ')); } } if (this.a.kan) { this.a.kan.rotation.x = this.a.kan.rotation.z = 0; this.a.kan.position.y = 0; } return; }
    /* op de startplek staan ze ook gewoon met de wielen op de grond */ if (this.so === WEG && race.t < 0 && !race.roam) { const y = grond(this.x, this.z, this.y + 1, rcg, this.laag).y; if (Math.abs(y - this.y) < 1.5) { this.y = this.gr = y; a.g.position.y = y; } } const q = this.rc_ = this.rc_ || { p: 0, r: 0, d: 0, n: 1 }; if (this.so !== WEG) { q.n = 0; q.p = -a.kan.rotation.x; q.r = a.kan.rotation.z; q.d = 0; return; }
    const cam = CAM[0].c.position; let na = 1e9; for (const m of race.M) na = Math.min(na, Math.abs(m.x - this.x) + Math.abs(m.z - this.z)); if (!race.M.length || race.oor) na = Math.min(na, Math.hypot(cam.x - this.x, cam.z - this.z)); if (na > 260) return; const hg = this.y - this.gr, m = RECHT.meet(this.x, this.y, this.z, a.g.rotation.y, this.laag, 1.6, .95, RECHT.m_ = RECHT.m_ || {}); /* in de lucht zweeft hij uit naar de stand waarin hij landt */ const los = hg > .3, dol = this.dol > 0, f = q.n ? 1 : Math.min(1, dt * (los ? hg > 2 ? 1.6 : 6 : 16)); q.n = 0; const wp = los && hg > 2 ? klem((this.vy || 0) * .012, -.2, .16) + m.p * .4 : m.p; q.p += (klem(wp, -1.05, 1.05) - q.p) * f; q.r += (klem(m.r, -.75, .75) - q.r) * f; q.d += ((los ? 0 : klem(m.y - m.g, -.45, .45)) - q.d) * f; const vf = klem((this.v || 0) / VMAX, 0, 1.2); void dol; a.kan.rotation.set(-q.p, 0, q.r - this.st * vf * .035); a.kan.position.y += q.d / (a.g.scale.y || 1);
  };
  /* hulpdiensten, politie op straat en alles wat over een route rijdt */
  const w0 = HULP.wagenTeken; HULP.wagenTeken = function (o, dt, s) { w0.call(this, o, dt, s); if (o.rol || o.kip || o.dy || !o.g.visible || o.vo && o.vo.so && o.vo.so !== WEG) { if (o.rc_) o.rc_.n = 1; return; } const c = CAM[0].c.position; if (race.M.length && !race.M.some(k => Math.abs(k.x - o.x) + Math.abs(k.z - o.z) < 260) && Math.hypot(c.x - o.x, c.z - o.z) > 260) return; RECHT.op(o.g, o, dt, o.x, o.y, o.z, o.h, o.lg, Math.max(1.1, (o.hz || 2) * .66), Math.max(.6, (o.hx || 1) * .8)); };
  /* de politie achter jou aan */
  const p0 = POL.stap; POL.stap = function (dt) { p0.call(this, dt); for (const o of this.W) if (o.s === 'wagen' && !(o.vo && o.vo.so && o.vo.so !== WEG)) RECHT.op(o.g, o, dt, o.x, o.y, o.z, o.h, 0, 1.9, .9); };
  /* de reportagewagen */
  for (const P of [typeof PLOEG !== 'undefined' ? PLOEG : null]) if (P && P.rijBus) { const b0 = P.rijBus; P.rijBus = function (dt, S, k, ik) { const r = b0.call(this, dt, S, k, ik); if (this.bus.visible && this.bq && k) RECHT.op(this.bus, this.bq, dt, this.bq.x, this.bq.y, this.bq.z, this.bq.h, k.laag || 0, 1.8, .9); return r; }; }
}
