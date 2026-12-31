// De tv heeft weinig geheugen. Alles wat al op de videochip staat, houden we niet ook nog eens in het gewone geheugen, en grote stukken wereld pakken we kleiner in.
'use strict';
const ZUIN = {
  t: 0, vrij: 0, klein: 0, terug: 0, gezien: new WeakMap(), n: 0,
  /** Een buffer loslaten zodra hij op de videochip staat. Vraagt de code er later toch om, dan halen we hem daar vanzelf weer op. */
  los(a) {
    if (!a || a.zu_ || !a.array || a.array.byteLength < 6000 || a.usage !== T.StaticDrawUsage) return; a.zu_ = 1; const Z = this;
    const weg = function () {
      const D = a.array, gl = R3.getContext(), ix = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), idx = a.zuI_, B = idx ? ix : gl.getParameter(gl.ARRAY_BUFFER_BINDING); if (!B || !D) return; const K = D.constructor, n = D.length; Z.vrij += D.byteLength;
      Object.defineProperty(a, 'array', { configurable: true, enumerable: true, set(v) { Object.defineProperty(a, 'array', { configurable: true, enumerable: true, writable: true, value: v }); }, get() { const q = new K(n); try { gl.bindBuffer(gl.COPY_READ_BUFFER, B); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, q); gl.bindBuffer(gl.COPY_READ_BUFFER, null); } catch (e) { fout_(e); } Z.vrij -= q.byteLength; Z.terug++; a.array = q; return q; } });
    }; a.onUpload(weg);
  },
  /** Kleur, richting, gloed en wind van een groot stuk wereld in 16 in plaats van 32 bytes per punt. */
  pak(g) {
    const A = g.attributes, k = Object.keys(A).sort().join(); if (k !== 'color,gl,normal,position,vh' || g.morphAttributes.position) return false; for (const n of ['color', 'gl', 'normal', 'vh']) if (A[n].isInterleavedBufferAttribute || !(A[n].array instanceof Float32Array)) return false; const n = A.position.count; if (n < 1500 || A.color.itemSize !== 3) return false;
    const c = A.color.array, l = A.gl.array, v = A.vh.array, r = A.normal.array, U = new Uint16Array(n * 6), N = new Int8Array(n * 4), f = x => x <= 0 ? 0 : x >= 1 ? 65535 : x * 65535 + .5 | 0; for (let i = 0, a = 0, b = 0; i < n; i++, a += 6, b += 4) { const j = i * 3; U[a] = f(c[j]); U[a + 1] = f(c[j + 1]); U[a + 2] = f(c[j + 2]); U[a + 3] = f(l[i]); U[a + 4] = f(v[i]); N[b] = Math.round(r[j] * 127); N[b + 1] = Math.round(r[j + 1] * 127); N[b + 2] = Math.round(r[j + 2] * 127); }
    const I = new T.InterleavedBuffer(U, 6), J = new T.InterleavedBuffer(N, 4); g.dispose(); g.setAttribute('color', new T.InterleavedBufferAttribute(I, 3, 0, true)); g.setAttribute('gl', new T.InterleavedBufferAttribute(I, 1, 3, true)); g.setAttribute('vh', new T.InterleavedBufferAttribute(I, 1, 4, true)); g.setAttribute('normal', new T.InterleavedBufferAttribute(J, 3, 0, true)); this.klein += n * 16; return true;
  },
  /** Af en toe door de wereld, een paar stukken per keer. Pas na tien tellen, zodat iets dat nog gebouwd wordt met rust blijft. */
  stap(dt) {
    if (!TV || !W || !W.sc || (this.t -= dt) > 0) return; this.t = .25; const nu = performance.now(), C = W.sc.children; let werk = 0;
    for (let i = 0; i < 160 && C.length; i++) { this.n = (this.n + 1) % C.length; const m = C[this.n]; if (!m || !m.geometry || m.isPoints || m.isSkinnedMesh || m.zuK_) continue; const g = m.geometry, t = this.gezien.get(g); if (t < 0) continue; const deelt = g.index && g.index.hv_ !== 1 || Object.values(g.attributes).some(a => (a.isInterleavedBufferAttribute ? 0 : a.hv_ !== 1)); const leeg = g.index && !g.index.array.length || Object.values(g.attributes).some(a => !a.isInterleavedBufferAttribute && a.array.length < a.count * a.itemSize); if (deelt || leeg) { this.dl = (this.dl || 0) + 1; continue; } if (t === undefined) { this.gezien.set(g, nu); continue; } if (t < 0 || nu - t < (scherm === 'race' ? 1e4 : 1500)) continue; this.gezien.set(g, -1); if (g.attributes.position && g.attributes.position.version > 1) continue; try { const groot = !m.isInstancedMesh && !m.userData.deel && this.pak(g); if (groot) werk += g.attributes.position.count; else if (!(m.isInstancedMesh && m.userData.lg !== undefined)) continue; else g.dispose(); if (!g.boundingSphere) g.computeBoundingSphere(); const D = g.dispose; g.dispose = function () { for (const n in g.attributes) { const a = g.attributes[n]; void (a.isInterleavedBufferAttribute ? a.data : a).array; } if (g.index) void g.index.array; g.dispose = D; D.call(g); }; for (const n in g.attributes) { const a = g.attributes[n]; this.los(a.isInterleavedBufferAttribute ? a.data : a); } if (g.index) { g.index.zuI_ = 1; this.los(g.index); } } catch (e) { fout_(e); } if (werk > 40000) break; }
  }
};
/* tellen in hoeveel vormen een buffer zit: gedeelde buffers laten we met rust */
if (TV) { const P = T.BufferGeometry.prototype, a0 = P.setAttribute, i0 = P.setIndex; P.setAttribute = function (n, a) { if (a && this.attributes[n] !== a) a.hv_ = (a.hv_ || 0) + 1; return a0.call(this, n, a); }; P.setIndex = function (a) { const r = i0.call(this, a); if (this.index) this.index.hv_ = (this.index.hv_ || 0) + 1; return r; }; }
if (TV) setInterval(() => { try { ZUIN.stap(.25); } catch (e) { fout_(e); } }, 250);
