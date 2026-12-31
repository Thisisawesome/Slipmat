// Knoppen: wat erop staat, dat doet hij. Een lege knop doet niets, en een stunt op de grond wordt een sprong met een stunt.
'use strict';
{
  const i0 = voetIcoon; voetIcoon = function (k) { const r = i0(k), l = k.loop; if (!l || k.menu || k.foto || k.pc || l.inKerker || !Array.isArray(r)) return r; if (l.st === 'delta' && r[1] === 'vlos' && l.y - hoogte(l.x, l.z, l.lg || 0) <= 26) r[1] = ''; else if (l.st === 'slift') r[3] = 'jaf'; else if (l.st === 'scherm') r[2] = ''; else if (l.sk && r[2] === 'laag') r[2] = 'ren'; if (l.rag) return ['', 'spring', '', '']; return r; };
  const v0 = voetIn; voetIn = function (d) { const P = IN[d].pads, k = race && race.M && race.M[d]; if (k && k.loop && P.length && !k.menu && !k.foto && !k.pc && !pauze) { let ic = null; try { ic = voetIcoon(k); } catch (e) { ic = null; } if (Array.isArray(ic)) for (let i = P.length - 1; i >= 0; i--) if (P[i] < 4 && ic[P[i]] === '') P.splice(i, 1); } return v0(d); };
  const s0 = Loper.prototype.stap; Loper.prototype.stap = function (dt, u, ch) { const F = this.vf; if (F && u && /^(lat|board|scoot|jet)$/.test(this.st) && !(F.wacht > 0) && !(F.val > 0)) { if (u.sla && !(F.lt > 0)) { u.sla = false; u.spring = true; F.wst = .6; } else if (F.wst > 0) { F.wst -= dt; if (F.lt > .1) { u.sla = true; F.wst = 0; } } } return s0.call(this, dt, u, ch); };
}
