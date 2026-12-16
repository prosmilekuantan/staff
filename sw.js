// PROSmile Staf: simpan fail app supaya buka laju. Tukar versi setiap kali fail app dikemas kini.
const V = 'staf-v23';
const FILES = ['./', 'index.html', 'cs.html', 'manifest.json', 'icon-192.png', 'css/app.css',
  'js/config.js', 'js/api.js', 'js/lock.js', 'js/home.js', 'js/cs-bridge.js', 'cs/style.css', 'cs/core.js',
  'cs/dashboard.js', 'cs/leads.js', 'cs/fta.js', 'cs/reminder.js', 'cs/queue.js', 'cs/settings.js', 'cs/start.js',
  'stock.html', 'js/stock-bridge.js', 'stock/style.css', 'stock/app.js', 'stock/inventory.js', 'stock/buying.js', 'stock/setting.js', 'stock/boot.js',
  'staf.html', 'qr.html', 'css/staf.css', 'js/qrgen.js', 'js/staf/core.js', 'js/staf/utama.js', 'js/staf/scan.js', 'js/staf/lewat.js',
  'js/staf/susun.js', 'js/staf/todo.js', 'js/staf/updates.js', 'js/staf/rosak.js', 'js/staf/serah.js', 'js/staf/saya.js',
  'js/staf/roster.js', 'js/staf/cuti.js', 'js/staf/kalendar.js', 'js/staf/utama-mgr.js', 'js/staf/hadir.js',
  'css/shell.css', 'js/shell/menu.js', 'js/shell/user.js', 'js/shell/draw.js', 'js/shell/noti.js', 'js/shell/modul.js',
  'css/pusat.css', 'js/pusat.js', 'arahan.html', 'js/arahan/senarai.js', 'js/arahan/butir.js', 'js/arahan/baru.js', 'js/arahan/log.js',
  'employee.html', 'js/employee/asas.js', 'js/employee/senarai.js', 'js/employee/panel.js',
  'bayaran.html', 'bayaran/style.css', 'bayaran/core.js', 'bayaran/kaunter.js', 'bayaran/doktor.js', 'bayaran/owner.js', 'bayaran/setting.js',
  'cogs.html', 'cogs/style.css', 'cogs/kira.js', 'cogs/events.js', 'cogs/sync.js', 'cogs/sambung.js',
  'marketing.html', 'marketing/style.css', 'marketing/core.js', 'marketing/live.js', 'marketing/review.js',
  'marketing/semak.js', 'marketing/ringkasan.js', 'marketing/setting.js', 'marketing/prestasi.js', 'marketing/planner.js', 'marketing/video.js',
  'marketing/archive.js', 'marketing/meeting.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))));
// Sentiasa cuba internet dulu (dapat versi terbaru); tiada line → guna simpanan.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
