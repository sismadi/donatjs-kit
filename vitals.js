/**
 * Core Web Vitals: LCP, INP, CLS
 * Bagian 1 = algoritma murni (bisa diuji di Node)
 * Bagian 2 = pengumpul data di browser
 */

// ================= 1. ALGORITMA MURNI =================

const THRESHOLDS = {
  LCP: [2500, 4000], // ms
  INP: [200, 500],   // ms
  CLS: [0.1, 0.25],  // tanpa satuan
};

function rate(name, value) {
  const [good, poor] = THRESHOLDS[name];
  if (value <= good) return 'good';
  return value <= poor ? 'needs-improvement' : 'poor';
}

/**
 * CLS: "session window" dengan skor terbesar.
 * Sebuah window berlanjut jika jeda dari shift terakhir < 1 detik
 * DAN rentang dari shift pertama < 5 detik.
 * Waktu O(1) per entri, memori O(1).
 */
class CLSCalculator {
  sum = 0;
  first = 0;
  last = 0;
  max = 0;

  add({ value, startTime, hadRecentInput }) {
    if (hadRecentInput) return this.max; // shift akibat input diabaikan

    const sameWindow =
      this.sum > 0 &&
      startTime - this.last < 1000 &&
      startTime - this.first < 5000;

    if (sameWindow) {
      this.sum += value;
    } else {
      this.sum = value;
      this.first = startTime;
    }
    this.last = startTime;
    this.max = Math.max(this.max, this.sum);
    return this.max;
  }
}

/**
 * INP: latensi interaksi terburuk, dengan 1 outlier dibuang
 * untuk setiap 50 interaksi (mendekati persentil ke-98).
 * Cukup simpan 10 interaksi terlama: memori O(1).
 */
class INPCalculator {
  static MAX = 10;
  longest = [];          // [{id, latency}] urut menurun
  byId = new Map();
  minId = Infinity;
  maxId = 0;

  add({ interactionId, duration }) {
    if (!interactionId) return; // bukan interaksi (mis. mouseover)

    this.minId = Math.min(this.minId, interactionId);
    this.maxId = Math.max(this.maxId, interactionId);

    // Satu interaksi = banyak event (pointerdown, pointerup, click).
    // Latensinya = durasi event terlama.
    const found = this.byId.get(interactionId);
    if (found) {
      found.latency = Math.max(found.latency, duration);
    } else {
      const shortest = this.longest[this.longest.length - 1];
      const full = this.longest.length >= INPCalculator.MAX;
      if (full && duration <= shortest.latency) return;

      const item = { id: interactionId, latency: duration };
      this.longest.push(item);
      this.byId.set(interactionId, item);
    }

    this.longest.sort((a, b) => b.latency - a.latency);
    while (this.longest.length > INPCalculator.MAX) {
      this.byId.delete(this.longest.pop().id);
    }
  }

  // Chrome menaikkan interactionId sebesar 7, jadi jumlahnya bisa
  // diperkirakan jika performance.interactionCount tidak tersedia.
  estimateCount() {
    return this.maxId ? (this.maxId - this.minId) / 7 + 1 : 0;
  }

  value(count = this.estimateCount()) {
    if (!this.longest.length) return undefined;
    const index = Math.min(this.longest.length - 1, Math.floor(count / 50));
    return this.longest[index].latency;
  }
}

/**
 * LCP: kandidat elemen terbesar TERAKHIR sebelum finalisasi
 * (input pengguna atau halaman disembunyikan).
 */
class LCPCalculator {
  result = undefined;
  done = false;

  add({ startTime }, { activationStart = 0, firstHidden = Infinity } = {}) {
    if (this.done || startTime >= firstHidden) return;
    // Dikurangi activationStart untuk halaman yang di-prerender
    this.result = Math.max(startTime - activationStart, 0);
  }

  finalize() {
    this.done = true;
  }
}

/** Agregasi data lapangan: nilai persentil ke-75 (nearest-rank). */
function percentile75(samples) {
  if (!samples.length) return undefined;
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.ceil(0.75 * sorted.length) - 1];
}

// ================= 2. PENGUMPUL DI BROWSER =================

function startWebVitals(report) {
  const cls = new CLSCalculator();
  const inp = new INPCalculator();
  const lcp = new LCPCalculator();
  const observers = [];

  const nav = performance.getEntriesByType('navigation')[0];
  let firstHidden =
    document.visibilityState === 'hidden' && !document.prerendering
      ? 0
      : Infinity;

  function observe(type, handler, options = {}) {
    if (!PerformanceObserver.supportedEntryTypes.includes(type)) return false;
    const process = (entries) => entries.forEach(handler);
    const po = new PerformanceObserver((list) => process(list.getEntries()));
    po.observe({ type, buffered: true, ...options });
    observers.push({ po, process });
    return true;
  }

  const hasCLS = observe('layout-shift', (e) => cls.add(e));

  observe('event', (e) => inp.add(e), { durationThreshold: 40 });
  // Menjamin halaman dengan interaksi cepat tetap punya nilai INP
  observe('first-input', (e) => inp.add(e));

  observe('largest-contentful-paint', (e) =>
    lcp.add(e, { activationStart: nav?.activationStart, firstHidden })
  );

  // Proses entri yang masih antre sebelum membaca hasil
  const flush = () =>
    observers.forEach(({ po, process }) => process(po.takeRecords()));

  const finalizeLCP = (event) => {
    if (!event.isTrusted) return;
    flush();
    lcp.finalize();
  };
  addEventListener('keydown', finalizeLCP, true);
  addEventListener('click', finalizeLCP, true);

  const sent = {};
  function send(name, value) {
    if (value === undefined || sent[name] === value) return;
    sent[name] = value;
    report({ name, value, rating: rate(name, value) });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden') return;
    firstHidden = Math.min(firstHidden, performance.now());
    flush();
    lcp.finalize();
    send('LCP', lcp.result);
    send('INP', inp.value(performance.interactionCount));
    if (hasCLS) send('CLS', cls.max);
  });

  // Nilai sementara, untuk panel
  return () => {
    flush();
    return {
      LCP: lcp.result,
      INP: inp.value(performance.interactionCount),
      CLS: hasCLS ? cls.max : undefined,
    };
  };
}

// ================= PEMAKAIAN DI DONATJS KIT =================
// #vitals atau localStorage vitals=1 : tampilkan panel (jangan pakai ?query, dipakai router)
// appInfo.vitalsUrl      : (opsional) alamat penerima data lapangan

(() => {
  const url = typeof appInfo !== 'undefined' ? appInfo.vitalsUrl : '';
  let saved = false;
  try {
    saved = localStorage.getItem('vitals') === '1';
  } catch {}
  const show = saved || location.hash === '#vitals';

  const read = startWebVitals((metric) => {
    if (url) {
      navigator.sendBeacon(
        url,
        JSON.stringify({ ...metric, page: location.pathname + location.search })
      );
    }
  });

  console.info('vitals.js v4 aktif, panel:', show);
  if (!show) return;

  // Warna mengikuti variabel tema kit (style.css), dengan cadangan
  const css = document.createElement('style');
  css.textContent = `
    .wv-box{position:fixed;right:16px;bottom:calc(88px + env(safe-area-inset-bottom,0px));
      z-index:9999;min-width:140px;padding:8px 12px;pointer-events:none;
      font-family:inherit;font-size:12px;line-height:1.7;
      background:var(--gInput,#fff);color:var(--pDarkColor,#064789);
      border:1px solid var(--pBorder,#dde7ef);border-top:3px solid var(--pColor,#427aa1);
      border-radius:12px;box-shadow:0 6px 20px var(--pShadow,rgba(6,71,137,.25))}
    .wv-row{display:flex;justify-content:space-between;gap:16px}
    .wv-row b{font-variant-numeric:tabular-nums}
    .wv-good b{color:var(--aksi-add,#2e7d32)}
    .wv-needs-improvement b{color:#a16207}
    .wv-poor b{color:var(--aksi-delete,#d9534f)}
  `;
  document.documentElement.appendChild(css);

  const box = document.createElement('div');
  box.className = 'wv-box';
  document.documentElement.appendChild(box);

  setInterval(() => {
    // Pindah ke <body> begitu siap, agar font dan tema ikut diwarisi
    const host = document.body || document.documentElement;
    if (box.parentNode !== host) host.appendChild(box);

    box.replaceChildren(
      ...Object.entries(read()).map(([name, value]) => {
        const row = document.createElement('div');
        const label = document.createElement('span');
        const number = document.createElement('b');
        row.className = 'wv-row';
        label.textContent = name;
        number.textContent = '-';
        if (value !== undefined) {
          number.textContent =
            name === 'CLS' ? value.toFixed(3) : Math.round(value) + ' ms';
          row.classList.add('wv-' + rate(name, value));
        }
        row.append(label, number);
        return row;
      })
    );
  }, 1000);
})();
