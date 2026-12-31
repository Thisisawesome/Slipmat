// De feestdagen: welke dag is het, en wat hoort daarbij. Alles gaat op de datum van het toestel.
'use strict';
const FEEST = {
  nu: () => window.DATUM ? new Date(new Date(window.DATUM).getTime() + performance.now()) : new Date(),
  /** Eerste paasdag van een jaar (regel van Gauss en Butcher). */
  pasen(j) { const a = j % 19, b = j / 100 | 0, c = j % 100, d = b >> 2, e = b % 4, g = (8 * b + 13) / 25 | 0, h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = (a + 11 * h + 19 * l) / 433 | 0, n = (h + l - 7 * m + 90) / 25 | 0; return new Date(j, n - 1, (h + l - 7 * m + 33 * n + 19) % 32); },
  D: {
    /** Oud en nieuw: heel 31 december en heel 1 januari. */
    oud: (d, m) => m === 12 && d === 31 || m === 1 && d === 1,
    kerst: (d, m) => m === 12 && d >= 6 || m === 1 && d <= 6,
    elfen: (d, m) => m === 12 && d >= 18 && d <= 27,
    pasen: (d, m, D) => { const p = FEEST.pasen(D.getFullYear()), n = Math.round((new Date(D.getFullYear(), m - 1, d) - p) / 864e5); return n >= -7 && n <= 1; }
  },
  is(s) { const t = performance.now(); if (!this.C || t > this.ct) { this.ct = t + 4000; const D = this.nu(), d = D.getDate(), m = D.getMonth() + 1; this.C = {}; for (const k in this.D) this.C[k] = this.D[k](d, m, D); } return this.C[s]; },
  /** Seconden tot het nieuwe jaar; onder nul als het al begonnen is. Alleen rond middernacht. */
  aftel() { const D = this.nu(), m = D.getMonth(), d = D.getDate(); if (m === 11 && d === 31) return (new Date(D.getFullYear() + 1, 0, 1) - D) / 1000; if (m === 0 && d === 1) return (new Date(D.getFullYear(), 0, 1) - D) / 1000; return 1e9; }
};
