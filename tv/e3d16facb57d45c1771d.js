// De indeling van het scherm: elke hoek heeft zijn eigen taak, en knoppen die maar soms nodig zijn staan samen in één rijtje. En sturen klopt altijd met wat je ziet.
'use strict';
const INDELING = {
  t: 0,
  stap(dt) { if ((this.t -= dt) > 0) return; this.t = .4; for (const h of $$('#race .half')) { let a = h.querySelector('.acties'); if (!a) { a = el('div', 'acties'); h.append(a); } for (const n of ['uitstap', 'parkb', 'super', 'boardb', 'tasb']) { const b = h.querySelector(`:scope>.${n}`); if (b) a.append(b); } } },
  /** Waar kijkt de camera echt heen? */
  kijkt(C) { const e = C.c.matrixWorld.elements, x = -e[8], z = -e[10]; return Math.hypot(x, z) < .2 ? null : Math.atan2(x, z); }
};
if (!TV) {
  const s0 = SPEEL.stap; SPEEL.stap = function (dt, C) { INDELING.stap(dt); return s0.call(this, dt, C); };
  addEventListener('load', () => INDELING.stap(9)); INDELING.stap(9);
  /* Heb je in huis of op een andere plek de camera gedraaid en loop je daarna vrij rond, dan wordt die draai gewoon de nieuwe kijkrichting. Eerst bleef hij apart staan, en liep je gespiegeld. */
  const n0 = DRAAI.na; DRAAI.na = function (C, k) { const S = this.S[k.mens]; if (S && !TV && this.vrij(k) && Math.abs(S.y) > .003) { if (C.h !== null && C.h !== undefined) C.h = hoekV(C.h + S.y); S.y = 0; } return n0.call(this, C, k); };
  /* En als vangnet: wijkt de looprichting ooit toch af van wat je ziet, dan telt wat je ziet. */
  const v0 = voetIn; voetIn = function (d) { const u = v0(d), k = race && race.M[d], C = CAM[d]; if (!u || u.tank || !k || !k.loop || k.pl || !C || C.h === null || C.h === undefined || k.menu) return u; const m = Math.hypot(u.mx, u.my); if (m < .08) return u; const h = INDELING.kijkt(C); if (h === null) return u; const df = hoekV(h - C.h); if (Math.abs(df) < .3) return u; const f = Math.atan2(-u.mx, u.my) + df; return { ...u, mx: -Math.sin(f) * m, my: Math.cos(f) * m }; };
}
