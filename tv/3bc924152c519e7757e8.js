// Rustig scherm: tijdens het vrij rijden zie je vooral de wereld. Wat niets nieuws te melden heeft verdwijnt vanzelf, en de knoppen zijn doorzichtig tot je ze aanraakt.
'use strict';
OPT.rustig = OPT.rustig ?? 1;
const RUST_ = {
  W: new WeakMap(), t0: 0, R: null,
  /** Hoe lang iets in beeld blijft nadat het veranderde. */
  L: [['.goud', 4], ['.ronde', 4], ['.ramph', 7], ['#radiob', 6], ['.telb0', 0]],
  aan: () => !!(OPT.rustig && !TV && scherm === 'race' && race && race.roam && avon && avon.soort === 'vrij' && !pauze),
  stap() {
    const aan = this.aan(), nu = performance.now(); document.body.classList.toggle('rustig', aan); if (!aan) { for (const e of $$('.rv')) e.classList.remove('rv'); this.R = null; return; } if (this.R !== race) { this.R = race; this.t0 = nu; this.W = new WeakMap(); } document.body.classList.toggle('nieuwling', nu - this.t0 < 9000);
    for (const [s, d] of this.L) if (d) for (const e of s[0] === '#' ? [$(s)] : $$('#race ' + s)) { if (!e) continue; const t = s === '#radiob' ? e.textContent : e.textContent.replace(/\d+([.,]\d+)?\s*(m|km)\b/g, ''), q = this.W.get(e); if (!q || q.s !== t) this.W.set(e, { s: t, t: nu }); const weg = nu - this.W.get(e).t > d * 1000; if (e.classList.contains('rv') !== weg) e.classList.toggle('rv', weg); }
  }
};
if (!TV) {
  setInterval(() => { try { RUST_.stap(); } catch (e) { fout_(e); } }, 250);
  /* aanraken: dan is een knop weer helder */ addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('.stok,.fader,.wiel,.hoogte'); if (b) { b.classList.add('vastb'); const id = e.pointerId, los = q => { if (q.pointerId !== id) return; b.classList.remove('vastb'); removeEventListener('pointerup', los, true); removeEventListener('pointercancel', los, true); }; addEventListener('pointerup', los, true); addEventListener('pointercancel', los, true); } }, true);
  const o0 = opties; opties = function () { o0(); const d = el('div', 'optie'), g = el('div', 'keuzes'); d.append(el('span', '', 'Knoppen in beeld')); for (const [n, v] of [['Rustig', 1], ['Alles', 0]]) { const b = el('button', OPT.rustig === v ? 'aan' : '', n); b.dataset.k = 1; b.onclick = () => { OPT.rustig = v; bewaar(); opties(); G.fx('tik', .4); }; g.append(b); } d.append(g); $('#opt').append(d); };
  const s = el('style'); s.textContent = `
.rv{opacity:0!important;pointer-events:none!important;transition:opacity .6s}
body.rustig :is(.goud,.ronde,.ramph,#radiob){transition:opacity .5s}
body.rustig .vakken button[data-w=""]{display:none!important}
body.rustig :is(.stok,.fader,.wiel,.hoogte){opacity:.34;transition:opacity .25s;border-color:rgba(255,255,255,.85)!important;border-width:2px!important}
body.rustig :is(.stok,.fader,.wiel,.hoogte).vastb{opacity:.62}
body.rustig.nieuwling :is(.stok,.fader,.wiel,.hoogte){opacity:.85}
body.rustig .stuntk{opacity:.6;scale:.82;transform-origin:100% 100%}
body.rustig .half:not(.pct) .rond{opacity:.9;scale:.84;transform-origin:100% 0}
body.rustig #pz{opacity:.6;scale:.84;transform-origin:100% 0}
body.rustig .telb0{opacity:.75}
body.rustig .acties>button{opacity:.75;transition:opacity .3s}
body.rustig:not(.nieuwling) .acties>button{font-size:0!important;gap:0!important;padding:4px 7px!important}
body.rustig:not(.nieuwling) .acties>button span,body.rustig:not(.nieuwling) .acties>button::after{display:none!important;content:none!important}
body.rustig .half.voet .vakken button{background:rgba(10,12,24,.46)!important;border-color:transparent!important;box-shadow:none!important}
body.rustig .half.voet .vakken button::after{background:none!important;color:#fff!important;text-shadow:0 1px 3px #000,0 0 2px #000}
body.rustig .half.voet .vakken button:active{background:rgba(255,255,255,.75)!important}
@media(max-height:480px){#welkom{width:min(300px,42vw)!important;padding:7px 12px!important;top:44px!important}#welkom h3{font-size:16px!important;margin-bottom:3px!important}#welkom p{font-size:12.5px!important;padding:2px 0!important}}
`; document.head.append(s);
}
