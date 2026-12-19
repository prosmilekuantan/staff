// PROSmile Quotation dalam app. Skrin asal (Apps Script) dibuka di dalam bingkai, dan google.script.run ditukar kepada API app.
// Update skrin Quotation di Apps Script terus keluar di sini, tak perlu ubah fail ni.
const QB = window.QB = {NAMA: {builder: 'Sebut harga baru', list: 'Senarai', tpl: 'Template WhatsApp', set: 'Settings'}, fr: null, kotor: false, KS: 'psQbSkrin', KB: 'psQbBoot'};
QB.v = () => { const h = location.hash.slice(1); return QB.NAMA[h] ? h : 'builder'; };
QB.baca = k => { try { const z = JSON.parse(localStorage.getItem(k) || 'null'); return z && z.e === Sess.get().email ? z : null; } catch (e) { return null; } };
QB.tulis = (k, d) => { try { localStorage.setItem(k, JSON.stringify(Object.assign({e: Sess.get().email, t: Date.now()}, d))); } catch (e) {} };

/** Dipanggil oleh skrin Quotation (ganti google.script.run). boot pertama guna data terakhir supaya terus keluar, kemudian disegarkan. */
QB.panggil = async function (fn, args) {
  while (!QB.dahSiap) await new Promise(r => setTimeout(r, 15));   // tunggu semua skrip dalam bingkai siap dibaca
  if (fn === 'boot' && !QB.dahBoot) { QB.dahBoot = true; const z = QB.baca(QB.KB); if (z && Date.now() - z.t < 864e5) { setTimeout(() => QB.fr.contentWindow.__segar(), 300); return z.d; } }
  const d = await psApi('quotation', fn, args);
  if (fn === 'boot') QB.tulis(QB.KB, {d: d});
  if (fn === 'saveQuote') QB.kotor = false;
  if (fn === 'makePdf' && PS.semak) PS.semak(true);   // CS dapat tanda merah
  return d;
};
const QB_CSS = '<style>.side{display:none!important}.app{display:block!important;min-height:0!important}.main{padding:18px 20px 70px!important;max-width:1500px;margin:0 auto}html{-webkit-text-size-adjust:100%}' +
  '@media(max-width:820px){.main{padding:12px 10px 70px!important}h1{font-size:21px!important}input:not([type=checkbox]):not([type=radio]):not([type=color]),select,textarea{font-size:16px!important;max-width:100%}.btn{min-height:44px}.card{padding:12px!important;min-width:0!important}' +
  '.card:has(.chart){overflow-x:auto}.chart{min-width:1000px}.svcs{grid-template-columns:1fr!important}.pills{grid-template-columns:repeat(2,minmax(0,1fr))!important}#v-list input,#v-list .row>*{min-width:0!important}.cols{grid-template-columns:1fr!important}.mbox{width:96vw!important;padding:16px!important}.card:has(>table.t){overflow-x:auto}.totalbar{flex-direction:column;align-items:stretch!important}}</style>';
const QB_AWAL = '<script>(function(){const mk=()=>{let ok=()=>{},no=e=>console.error(e);const p=new Proxy({},{get:(t,k)=>k==="withSuccessHandler"?f=>{ok=f;return p}:k==="withFailureHandler"?f=>{no=f;return p}:k==="withUserObject"?()=>p:(...a)=>{parent.QB.panggil(k,a).then(r=>ok(r),e=>no(e instanceof Error?e:new Error(String(e))))}});return p};window.google={script:{get run(){return mk()}}}})()<\/script>';
const QB_AKHIR = '<script>window.__segar=()=>reboot().then(()=>{if(typeof B!=="undefined"&&B&&!B.items.length&&!B.pesakit&&!document.getElementById("v-builder").classList.contains("hidden"))renderB()}).catch(()=>{});window.__pergi=v=>show(v);["click","input"].forEach(k=>document.getElementById("v-builder").addEventListener(k,()=>setTimeout(()=>{try{parent.QB.kotor=B.items.length>0&&(k==="input"||parent.QB.kotor||!B.no)}catch(e){}},60)));parent.QB.siap()<\/script>';
QB.lukis = function (html) {
  const r = document.getElementById('root'), f = document.createElement('iframe'); f.title = 'Quotation'; f.id = 'qbF'; QB.dahBoot = false; QB.dahSiap = false;
  f.srcdoc = html.replace(/<base[^>]*>/i, '<base target="_blank">').replace(/<\/head>/i, () => QB_CSS + QB_AWAL + '</head>').replace(/<\/body>/i, () => QB_AKHIR + '</body>');
  r.innerHTML = ''; r.appendChild(f); QB.fr = f; QB.ukur();
};
QB.ukur = () => { if (QB.fr) QB.fr.style.height = Math.max(320, window.innerHeight - QB.fr.getBoundingClientRect().top - window.scrollY) + 'px'; };
QB.siap = () => { QB.dahSiap = true; QB.pergi(); };
QB.pergi = () => { if (QB.dahSiap && QB.v() !== QB.kini) { QB.kini = QB.v(); if (QB.kini !== 'builder' || QB.pernah) QB.fr.contentWindow.__pergi(QB.kini); QB.pernah = true; } PS.draw(); };
QB.mula = async function () {
  const r = document.getElementById('root'), z = QB.baca(QB.KS);
  if (!Sess.get().sids.quotation) { r.innerHTML = '<div class="view"><div class="card"><h3>Login semula sekali</h3><div class="muted">Quotation baru masuk dalam app. Log keluar dan login semula untuk buka. Kalau masih sama, minta Dr buka Quotation dalam Employee.</div>' + (psSebabLogin('quotation') ? '<div class="muted" style="margin-top:8px;color:#b42318">Sebab: ' + PS.esc(psSebabLogin('quotation')) + '</div>' : '') + '<button class="btn gold" onclick="PS.logout()">Log keluar</button></div></div>'; return; }
  if (z) QB.lukis(z.html);
  try {
    const d = await psApi('quotation', 'skrin', [z ? z.ver : '']);
    if (d.html) { QB.tulis(QB.KS, {ver: d.ver, html: d.html}); if (!z || !QB.kotor) { QB.kini = QB.pernah = undefined; QB.lukis(d.html); } }
  } catch (e) { if (!z) r.innerHTML = '<div class="view"><div class="empty">' + PS.esc(e.message) + '</div></div>'; }
};
window.addEventListener('hashchange', QB.pergi); window.addEventListener('resize', QB.ukur);
window.addEventListener('beforeunload', e => { if (QB.kotor) e.preventDefault(); });   // sebut harga belum disimpan: tanya dulu
LAJU.sibuk = (s0 => () => QB.kotor || s0())(LAJU.sibuk);   // jangan muat semula app masa doktor tengah buat sebut harga
/** Kunci tanpa tinggalkan skrin: kerja yang belum disimpan kekal. */
QB.tutup = function () {
  if (document.getElementById('qbK')) return;
  document.body.insertAdjacentHTML('beforeend', '<div id="qbK" style="position:fixed;inset:0;z-index:99;background:#111;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:20px"><b style="font-size:20px">App dikunci</b><span style="font-size:15px;color:#ccc">Sebut harga anda masih ada.</span><button style="min-height:50px;padding:0 26px;border:0;border-radius:12px;background:#d4af37;color:#111;font-size:16px;font-weight:700">Buka kunci</button><small style="color:#f3b4ae"></small></div>');
  const k = document.getElementById('qbK');
  k.querySelector('button').onclick = async () => { try { await Lock.unlock(); k.remove(); } catch (e) { k.querySelector('small').textContent = e.name === 'NotAllowedError' ? 'Dibatalkan. Cuba lagi.' : e.message; } };
};
