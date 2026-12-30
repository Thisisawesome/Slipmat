// Slipmat TV: zuinig met geheugen en rekenwerk. Alleen in de tv-app.
'use strict';
const SLANK = { t: 0, vast: 0 };
if (LICHT) {
  /* Eén materiaal dat door verschillende soorten modellen gedeeld wordt, moest bij elk model opnieuw uitgezocht worden: tientallen keren per beeld.
     Nu krijgt elke soort zijn eigen ingang. Alle instellingen lopen gewoon door naar het echte materiaal. */
  const soort = o => { const c = o.geometry && o.geometry.attributes.color; return (o.isInstancedMesh ? 1 : 0) | (o.instanceColor ? 2 : 0) | (o.isSkinnedMesh ? 4 : 0) | (c && c.itemSize === 4 ? 8 : 0) | (o.morphTargetInfluences ? 16 : 0); }, R = new WeakMap(); let n = 0;
  const ingang = (m, s) => { if (!m || !m.isMaterial || m.basis_) return m; let V = R.get(m); if (!V) { R.set(m, V = { eerste: s, L: {} }); return m; } if (V.eerste === s) return m; let v = V.L[s]; if (!v) { v = Object.create(m); Object.defineProperty(v, 'id', { value: m.id + (++n % 900) / 1000 + .0001 }); v._listeners = {}; v.basis_ = m; m.addEventListener('dispose', () => v.dispatchEvent({ type: 'dispose' })); V.L[s] = v; SLANK.vast++; } return v; };
  const voor = THREE.Object3D.prototype.onBeforeRender; void voor; THREE.Object3D.prototype.onBeforeRender = function () { if (this.zu_ === this.material || !this.material) return; const s = soort(this), m = this.material; this.material = Array.isArray(m) ? m.map(q => ingang(q, s)) : ingang(m, s); this.zu_ = this.material; };
  /* doorzichtige dingen met twee kanten werden dubbel getekend en elke keer opnieuw uitgezocht */
  const P = THREE.Material.prototype; Object.defineProperty(P, 'forceSinglePass', { get() { return true; }, set() { }, configurable: true });
  /** Randen, vangrails en bermen van de weg zie je op afstand toch niet: die tekenen we alleen dichtbij. */
  SLANK.stap = (dt, c) => { if ((SLANK.t -= dt) > 0) return; SLANK.t = .3; for (const [k, b] of W.blok) { const o = b.o[b.o.length - 1]; if (!o || o.material !== W.rm && o.material.basis_ !== W.rm) continue; const s = o.geometry.boundingSphere; o.visible = Math.hypot(s.center.x - c.x, (s.center.y - c.y) * .7, s.center.z - c.z) < 140 + s.radius; } };
}
/** Een doek dat maar één keer naar de videochip gaat, hoeft daarna niet in het geheugen te blijven. */
const doekVrij = t => { if (LICHT) t.onUpdate = () => { t.onUpdate = null; const c = t.image; if (c && c.getContext) { t.source.data = { width: c.width, height: c.height }; c.width = c.height = 1; } }; return t; };
