// PROSmile Staf: simpan fail app supaya buka laju. Tukar versi setiap kali fail app dikemas kini.
const V = 'staf-v203';
const FILES = ['./', 'index.html', 'cs.html', 'icon-192.png', 'css/app.css',
  'js/config.js', 'js/api.js', 'js/laju.js', 'js/lock.js', 'js/home.js', 'js/pasang.js', 'js/cs-bridge.js', 'cs/style.css', 'cs/core.js',
  'cs/dashboard.js', 'cs/leads.js', 'cs/fta.js', 'cs/reminder.js', 'cs/queue.js', 'cs/settings.js', 'cs/start.js',
  'stock.html', 'js/stock-bridge.js', 'stock/style.css', 'stock/app.js', 'stock/seller.js', 'stock/inventory.js', 'stock/buying.js', 'stock/bought.js', 'stock/terima.js', 'stock/aset.js', 'stock/kira.js', 'stock/setting.js', 'stock/boot.js',
  'staf.html', 'qr.html', 'css/staf.css', 'js/qrgen.js', 'js/staf/core.js', 'js/staf/utama.js', 'js/staf/utama2.js', 'js/staf/scan.js', 'js/staf/lewat.js',
  'js/staf/susun.js', 'js/staf/todo.js', 'js/staf/updates.js', 'js/staf/rosak.js', 'js/staf/serah.js', 'js/staf/saya.js',
  'js/staf/roster.js', 'js/staf/cuti.js', 'js/staf/kalendar.js', 'js/staf/kaltanda.js', 'js/staf/kalubah.js', 'js/staf/minggu.js', 'js/staf/calendar.js', 'js/staf/resit.js', 'js/staf/invoice-v.js', 'js/staf/beli.js', 'js/staf/petty.js', 'js/staf/akaunr.js', 'js/staf/arahanstaf.js', 'js/staf/aktiviti.js', 'js/staf/surat.js', 'js/staf/suratsaya.js', 'js/staf/ortho.js', 'js/staf/failsaya.js', 'js/staf/pergerakan.js', 'js/staf/susunroster.js', 'css/roster.css', 'css/ringan.css', 'js/staf/ringan.js', 'adm.html', 'css/adm.css', 'js/adm/asas.js', 'js/adm/hari.js', 'js/adm/senarai.js', 'js/adm/kalendar.js', 'js/adm/staf.js', 'js/adm/setting.js', 'js/adm/dokumen.js', 'js/dokumen.js', 'js/staf/dokumen.js', 'js/staf/utama-mgr.js', 'js/staf/hadir.js',
  'css/shell.css', 'js/shell/menu.js', 'js/shell/user.js', 'js/shell/draw.js', 'js/shell/noti.js', 'js/shell/modul.js',
  'css/pusat.css', 'js/pusat.js', 'arahan.html', 'js/arahan/senarai.js', 'js/arahan/butir.js', 'js/arahan/baru.js', 'js/arahan/log.js',
  'employee.html', 'js/employee/asas.js', 'js/employee/senarai.js', 'js/employee/panel.js',
  'quotation.html', 'js/quotation/skrin.js', 'js/cs-quote.js', 'css/cs-quote.css', 'css/kalendar.css', 'js/giliran.js', 'js/shell/phone.js', 'js/cs-simpan.js', 'js/cs-phone.js', 'css/cs-phone.css', 'js/staf/pending-data.js', 'js/staf/pending.js', 'css/pending.css',
  'klinik.html', 'css/klinik.css', 'js/klinik/asas.js', 'js/klinik/reset.js', 'js/klinik/laju.js', 'js/vendor/jsQR.js', 'js/klinik/kes.js', 'js/klinik/lesen.js', 'js/klinik/cutidr.js', 'js/klinik/skor.js', 'js/klinik/meeting.js', 'js/klinik/urus.js', 'js/klinik/laporan.js',
  'ledger.html', 'css/ledger.css', 'js/ledger/asas.js', 'js/ledger/csv.js', 'js/ledger/pdf.js', 'js/ledger/hari.js', 'js/ledger/panel.js', 'js/ledger/bil.js', 'js/ledger/bulan.js', 'js/ledger/recon.js', 'js/ledger/resit.js', 'js/ledger/setting.js',
  'akaun.html', 'css/akaun.css', 'css/sisi.css', 'js/akaun/asas.js', 'js/akaun/csv.js', 'js/akaun/swipey.js', 'js/akaun/gajidr.js', 'js/akaun/saya.js', 'js/akaun/setting.js', 'js/akaun/braces.js', 'js/akaun/pv.js', 'js/akaun/sale.js', 'js/akaun/laporan.js', 'js/akaun/expenses.js', 'js/akaun/gaji.js', 'js/akaun/ledger.js', 'js/akaun/kalendar.js',
  'gaji.html', 'css/gaji.css', 'js/gaji/rm.js', 'js/gaji/asas.js', 'js/gaji/bulan.js', 'js/gaji/mohon.js', 'js/gaji/transfer.js', 'js/gaji/setting.js', 'js/staf/gaji.js',
  'bayaran.html', 'bayaran/style.css', 'bayaran/core.js', 'bayaran/kaunter.js', 'bayaran/doktor.js', 'bayaran/owner.js', 'bayaran/setting.js',
  'cogs.html', 'cogs/style.css', 'cogs/kira.js', 'cogs/events.js', 'cogs/sync.js', 'cogs/sambung.js',
  'marketing.html', 'marketing/style.css', 'marketing/core.js', 'marketing/live.js', 'marketing/review.js',
  'marketing/semak.js', 'marketing/ringkasan.js', 'marketing/setting.js', 'marketing/prestasi.js', 'marketing/planner.js', 'marketing/video.js',
  'marketing/archive.js', 'marketing/meeting.js', 'marketing/shoot.js', 'marketing/langkah.js', 'marketing/simpan.js', 'marketing/bdw.js', 'marketing/naik.js', 'marketing/kitar.js', 'marketing/google.js', 'marketing/app.js', 'js/staf/owner.js',
  'buang.html', 'css/buang.css', 'js/buang.js', 'app.html', 'css/app-tetap.css', 'js/app-info.js', 'js/app-tetap.js', 'lab.html', 'manifest-lab.json', 'icon-lab-192.png', 'js/lab/dc.js', 'js/lab/dr.js', 'js/lab/staf.js', 'js/lab/owner.js', 'js/lab/visit.js', 'js/lab/foto.js', 'js/lab/planview.js', 'js/lab/ipr.js', 'js/lab/ipr-carta.png', 'js/lab/live.js', 'denture.html', 'css/denture.css', 'js/denture/kutip.js', 'planner.html', 'manifest-planner.json', 'icon-planner-192.png', 'js/lab/planner.js', 'invoice.html', 'js/lab/invoice.js', 'js/lab/inv-live.js', 'tetapan.html', 'pusat-lab.html', 'css/pusatlab.css', 'js/lab/api-lab.js', 'js/lab/aligner.js', 'js/lab/model.js', 'js/lab/inv-satu.js', 'js/lab/inv-app.js', 'js/pusatlab/asas.js', 'js/pusatlab/kes.js', 'js/pusatlab/stl.js', 'js/pusatlab/stlsemak.js', 'js/pusatlab/plan.js', 'js/pusatlab/tetapan.js', 'js/pusatlab/label.js', 'js/lab/label-lukis.js', 'js/pusatlab/klien.js', 'js/pusatlab/invois.js', 'js/akaun/lab.js', 'mgr.html', 'manifest-mgr.json', 'icon-mgr-192.png'];
const ADA = new Set(FILES.map(f => new URL(f, self.registration ? self.registration.scope : location.href).href));
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== 'kongsi' && x !== 'kongsi-seo').map(x => caches.delete(x)))).then(() => self.clients.claim())));
// Fail app (senarai di atas): terus dari simpanan, laju. Versi baru masuk bila V di atas bertukar, jadi upload sw.js sekali setiap kali ada update.
// Fail lain (SOP, gambar): internet dulu; tiada line → guna simpanan.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  // V48: Share → PROSmile (resit dari WhatsApp / Gmail / gallery). Simpan fail, buka Upload resit.
  if (e.request.method === 'POST' && u.pathname.endsWith('/kongsi-resit')) return e.respondWith((async () => {
    try { const f = await e.request.formData(), c = await caches.open('kongsi'), L = f.getAll('resit').filter(x => x && x.size);
      await Promise.all(L.map((x, i) => c.put('./kongsi/' + Date.now() + '-' + i, new Response(x, {headers: {'content-type': x.type || 'application/octet-stream', 'x-nama': encodeURIComponent(x.name || 'resit')}})))); } catch (x) {}
    return Response.redirect(new URL('staf.html?kongsi=1#resit', self.registration.scope).href, 303);
  })());
  // V143: Share → PROSmile Marketing (PDF report agency dari email). Simpan sementara, buka Prestasi › Google. Fail dibuang lepas Simpan / Batal.
  if (e.request.method === 'POST' && u.pathname.endsWith('/kongsi-seo')) return e.respondWith((async () => {
    try { const f = await e.request.formData(); await caches.delete('kongsi-seo'); const c = await caches.open('kongsi-seo'), L = f.getAll('seo').filter(x => x && x.size);
      await Promise.all(L.map((x, i) => c.put('./kongsi-seo/' + Date.now() + '-' + i, new Response(x, {headers: {'content-type': 'application/pdf', 'x-nama': encodeURIComponent(x.name || 'report.pdf')}})))); } catch (x) {}
    return Response.redirect(new URL('mkt/marketing.html?app=mk&kongsi=1#prestasi', self.registration.scope).href, 303);
  })());
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const net = () => fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok && r.status === 200) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; });
  if (ADA.has(u.origin + u.pathname)) e.respondWith(caches.open(V).then(c => c.match(u.origin + u.pathname)).then(r => r || net()));
  else e.respondWith(net().catch(() => caches.match(e.request)));
});

// ---------- Push notification (enjin: Pusat Lab › Noti.gs). a = app, k = jenis ----------
const NOTI_APP = {staf: ['PROSmile Staf', 'icon-192.png', 'staf.html'], dr: ['PROSmile Dr', 'icon-dr-192.png', 'dr/dr.html?app=1'], owner: ['PROSmile Owner', 'icon-owner-192.png', 'owner/owner.html?app=1'], admin: ['Pusat Admin', 'icon-mgr-192.png', 'admin/mgr.html?app=1'],
  bdl: ['Pusat Lab', 'icon-lab-192.png', 'bdl/lab.html?app=1'], bdldr: ['BDL Dr', 'icon-bdldr-192.png', 'bdldr/lab.html?app=1&tab=status'], plan: ['BDL Planner', 'icon-planner-192.png', 'plan/planner.html?app=1']};
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch (x) {} const a = NOTI_APP[m.a] || NOTI_APP.staf, u = p => new URL(p, self.registration.scope).href;
  e.waitUntil(self.registration.showNotification(m.t || a[0], {body: (m.b ? m.b + '\n' : '') + a[0], icon: u(a[1]), tag: (m.a || 'staf') + '-' + (m.k || '') + '-' + (m.b || ''), data: {u: u(a[2])}}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const u = e.notification.data.u, asas = u.replace(/[^/]*$/, '');
  e.waitUntil(self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(L => { const c = L.find(x => x.url.replace(/[?#].*$/, '').replace(/[^/]*$/, '') === asas); return c ? c.focus().then(w => w && w.navigate ? w.navigate(u) : null).catch(() => self.clients.openWindow(u)) : self.clients.openWindow(u); }));
});
