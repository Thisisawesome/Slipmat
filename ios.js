'use strict';
/* iPhone en iPad: als app op het beginscherm, ruimte voor de camera-inkeping, en een tip om te installeren */
{
  const los = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const st = document.createElement('style'); st.textContent = `body>section{left:env(safe-area-inset-left);right:env(safe-area-inset-right)}
.iosdraai,.iostip{position:fixed;z-index:9999;font:800 18px/1.35 Smal,Nunito,sans-serif;color:#fff}
.iosdraai{inset:0;display:none;place-content:center;justify-items:center;gap:18px;text-align:center;padding:32px;background:#0a0c18;font-size:22px}
@media (orientation:portrait) and (max-width:600px){.iosdraai{display:grid}}
.iosdraai svg{width:96px}
.iostip{left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100% - 32px));display:flex;align-items:center;gap:14px;padding:12px 12px 12px 18px;border-radius:16px;background:#1c5fd0;font-size:16px}
.iostip p{margin:0;flex:1}.iostip button{min-height:44px;padding:8px 16px;font-size:16px}
body:not([data-s=titel]):not([data-s=naam]) .iostip{display:none}`; document.head.append(st);
  const d = document.createElement('div'); d.className = 'iosdraai'; d.innerHTML = '<svg viewBox="0 0 64 64" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="20" width="52" height="28" rx="5"/><path d="M22 10C30 4 44 6 50 13M50 5V13H42"/></svg><div>Draai je telefoon een kwartslag</div>'; document.body.append(d);
  let gezien = 0; try { gezien = localStorage.getItem('iostip'); } catch (e) { }
  if (ios && !los && !gezien) { const t = document.createElement('div'); t.className = 'iostip'; t.innerHTML = '<p>Zet het spel op je beginscherm: tik in Safari op Deel en kies Zet op beginscherm. Dan speel je schermvullend en blijft alles bewaard.</p><button>Oké</button>'; t.querySelector('button').onclick = () => { t.remove(); try { localStorage.setItem('iostip', '1'); } catch (e) { } }; document.body.append(t); }
  /* niet inzoomen of scrollen tijdens het spelen */ for (const e of ['gesturestart', 'gesturechange']) addEventListener(e, x => x.preventDefault(), { passive: false });
  document.addEventListener('visibilitychange', () => { if (!G.c) return; if (document.hidden) G.c.suspend().catch(() => { }); else G.c.resume().catch(() => { }); });
  if (navigator.wakeLock) { const w = () => { if (!document.hidden) navigator.wakeLock.request('screen').catch(() => { }); }; addEventListener('pointerup', w, { once: true }); document.addEventListener('visibilitychange', w); }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  if ('serviceWorker' in navigator && location.protocol === 'https:' || /^(127\.|localhost)/.test(location.hostname)) navigator.serviceWorker && navigator.serviceWorker.register('sw.js').catch(() => { });
}
