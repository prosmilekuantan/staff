// PROSmile phone (≤820px): tajuk page, pills submenu, dan akaun (tekan gambar profil: tukar window, Portal Lab, log keluar).
PS.lagi = false;   // pills "Lagi" dibuka?
PS.PENDEK = {'Arahan Dr': 'Arahan', 'Daily Dashboard': 'Daily', 'Queue manager': 'Queue', 'Sebut harga baru': 'Baru', 'Template WhatsApp': 'Template', 'Jadual minggu': 'Jadual', 'Kalendar klinik': 'Kalendar', 'Susun tugas harian': 'Susun tugas', 'Tukar RD': 'Tukar RD', 'Mohon cuti / MC': 'Cuti / MC',
  'Gaji bulan ni': 'Bulan ni', 'Advance, OT & claim': 'Advance & OT', 'Gaji dibayar': 'Dibayar', 'Setting gaji': 'Setting', 'Semakan harian': 'Semakan', 'Payslip Dr': 'Payslip', 'Gaji & payslip': 'Payslip', 'Advance & claim': 'Claim', 'Statement & payslip': 'Payslip', 'Senarai & akses': 'Senarai'};
PS.phone = function (i, sub, u) {
  const E = PS.esc, hd = document.getElementById('psHd'), pl = document.getElementById('psPl'), o = i && i[5] || {}, S = i ? i[4] : [];
  hd.innerHTML = '<div><b>' + E(i ? i[1] : 'PROSmile') + '</b><small>' + E(u.win) + '</small></div><button aria-label="Akaun saya" id="psAva">' + (u.gambar ? '<img src="' + E(u.gambar) + '" alt="" referrerpolicy="no-referrer">' : '<span>' + E((u.nama.replace(/^Dr /, '') || '?')[0]) + '</span>') + '</button>';
  document.getElementById('psAva').onclick = () => PS.akaun(u);
  pl.innerHTML = S.length < 2 ? '' : S.map(z => '<a href="' + E(PS.url(z[1])) + '"' + (z[0] === sub ? ' class="on" aria-current="page"' : '') + '><span>' + E(PS.PENDEK[z[0]] || z[0]) + (PS.bil(o, z[0]) > 0 ? '<i class="ps-b' + (o.red ? ' red' : '') + '">' + PS.bil(o, z[0]) + '</i>' : '') + (z[2] ? '<small>nanti</small>' : '') + '</span></a>').join('') + '<button type="button"><span>' + (PS.lagi ? 'Tutup' : 'Lagi') + '</span></button>';
  const b = pl.querySelector('button'); if (!b) return;
  b.onclick = () => { PS.lagi = !PS.lagi; PS.draw(); };
  // Muat satu baris sahaja; selebihnya dalam "Lagi". Pill yang sedang dibuka sentiasa nampak.
  const L = [...pl.querySelectorAll('a')], baris = () => b.offsetTop > L[0].offsetTop || L.some(a => !a.hidden && a.offsetTop > L[0].offsetTop);
  b.hidden = true; if (PS.lagi) { b.hidden = !baris(); return; } if (!L[0].offsetHeight || !baris()) return;
  b.hidden = false; for (let n = L.length - 1; n > 0 && baris(); n--) if (!L[n].classList.contains('on') && !L[n].querySelector('.ps-b')) L[n].hidden = true;
  if (baris() && !L[0].classList.contains('on') && !L[0].querySelector('.ps-b')) L[0].hidden = true;
};
window.addEventListener('resize', () => { clearTimeout(PS.rz); PS.rz = setTimeout(() => { if (PS.lebar !== innerWidth) { PS.lebar = innerWidth; PS.draw(); } }, 200); });
PS.akaun = function (u) {
  const k = document.getElementById('psAk'), E = PS.esc;
  k.innerHTML = '<div class="ps-ak"><button type="button" class="dim" aria-label="Tutup"></button><div role="dialog" aria-label="Akaun"><b>' + E(u.nama) + '</b><small>' + E(u.tajuk) + '</small><div class="ps-w2">' + u.aksi + '</div></div></div>';
  k.querySelector('.dim').onclick = () => { k.innerHTML = ''; };
};

// ================= V51: Layout baru (bottom menu 5 tab) untuk Staff app & Dr app =================
// Preview: owner sahaja (Profil → "Layout baru"). Bila APP_CONFIG.V2 = true, semua staf & Dr guna layout ni.
// Owner & Manager window kekal sidebar (Owner app & Admin app berasingan nanti).
PS.v2 = function () {
  const w = PS.win(); if (w !== 'staf' && w !== 'dr' && w !== 'owner' && w !== 'manager') return false;   // V53: Owner app · V62: PROSmile Admin (manager)
  let p = ''; try { p = localStorage.getItem('psV2') || ''; } catch (e) {}
  return p === '1' || (p !== '0' && typeof APP_CONFIG !== 'undefined' && APP_CONFIG.V2 === true);
};
PS.labPg = () => PS.page === 'klinik' && /^#lab(?!prod)/.test(location.hash);   // V54: window Lab Dr
PS.TAB = function (w, x) {
  const has = m => x.contoh || !!x.sid[m];
  if (w === 'dr' && PS.labPg()) return [   // V54: Lab · kronologi kes
    ['hantar', 'Hantar', 'M12 19V5M5 12l7-7 7 7', [['Hantar', 'klinik.html#lab']]],
    ['status', 'Status', 'M12 8v4l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', [['Status', 'klinik.html#labstatus']]],
    ['terima', 'Diterima', 'M3 7l9 5 9-5M3 7v10l9 5 9-5V7l-9-5z', [['Diterima', 'klinik.html#labterima']]],
    ['bil', 'Billing', 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h4', [['Billing', 'klinik.html#labbil']]],
    ['lagi', 'Lagi', 'M5 12h.01M12 12h.01M19 12h.01', [['Lagi', 'klinik.html#lablagi']]]];
  if (w === 'manager' && PS.akHp && PS.akHp()) return [   // V91: phone Ruby — Accounting ringkasan sahaja; kerja penuh di laptop
    ['sales', 'Accounting', 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6', [['Ringkasan', 'staf.html#akaunr']]],
    ['resit', 'Resit', 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h4', [['Resit', 'staf.html#resit'], ['Petty cash', 'staf.html#petty']]],
    ['supplier', 'Supplier', 'M3 7h11v10H3zM14 10h4l3 3v4h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', [['Hutang', 'staf.html#hutang']]],
    ['lagi', 'Lagi', 'M5 12h.01M12 12h.01M19 12h.01', [['Semua menu', 'staf.html#lagi']]]];
  if (w === 'manager') return [   // V62: PROSmile Admin (Ruby) · ikut mockup Admin: Sales · Resit · Gaji · Supplier · Lagi
    ['sales', 'Sales', 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6', [['Daily sale', 'akaun.html#sale'], ['Pending terima', 'akaun.html#pending'], ['Ledger bulanan', 'akaun.html#ledger'], ['Laporan tahunan', 'akaun.html#tahun'], ['Analisa', 'akaun.html#analisa'], ['Kalendar', 'akaun.html#kalendar']]],   // V94: ikut mockup Accounting
    ['resit', 'Expenses', 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h4', [['Resit masuk', 'akaun.html#x/inbox'], ['Claim', 'akaun.html#x/claim'], ['Shopee', 'akaun.html#x/shopee'], ['Petty cash', 'akaun.html#x/petty']]],
    ['gaji', 'Gaji', 'M3 7h18v12H3zM16 13h2M3 7l3-4h12l3 4', [['Gaji', 'akaun.html#gaji'], ['Gaji Dr harian', 'akaun.html#gajidr'], ['Gaji staf', 'gaji.html#bulan']]],
    ['supplier', 'Supplier', 'M3 7h11v10H3zM14 10h4l3 3v4h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', [['Supplier', 'akaun.html#x/supp'], ['Lab', 'akaun.html#x/lab'], ['Hutang', 'staf.html#hutang']]],
    ['lagi', 'Lagi', 'M5 12h.01M12 12h.01M19 12h.01', [['Semua menu', 'staf.html#lagi'], ['Pusat Lab', 'pusat-lab.html']]]];
  if (w === 'owner') return [   // V53: Owner app · Utama (kelulusan) · Resit · Planner · Laporan · Lagi
    ['utama', 'Utama', 'M3 11l9-7 9 7v9H3z', [['Hari ini', 'staf.html#utama'], ['Pending', 'staf.html#pending']]],
    ['resit', 'Resit', 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h4', [['Resit', 'staf.html#resit'], ['Invoice maker', 'staf.html#invoice'], ['Petty cash', 'staf.html#petty']]],
    ['planner', 'Planner', 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', [['Planner', 'staf.html#planner'], ['Calendar', 'staf.html#calendar']]],
    ['laporan', 'Laporan', 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6', (PS.akHp && PS.akHp() ? [['Laporan', 'klinik.html#laporan'], ['Accounting', 'staf.html#akaunr']] : [['Laporan', 'klinik.html#laporan'], ['Daily sale', 'akaun.html#sale'], ['Expenses', 'akaun.html#x/inbox'], ['Gaji', 'akaun.html#gaji'], ['Laporan tahunan', 'akaun.html#tahun'], ['Analisa', 'akaun.html#analisa']])],
    ['lagi', 'Lagi', 'M5 12h.01M12 12h.01M19 12h.01', [['Semua menu', 'staf.html#lagi'], ['Pusat Lab', 'pusat-lab.html'], ['Dokumen syarikat', 'staf.html#dokumen']]]];
  if (w === 'dr') return [
    ['hari', 'Hari ini', 'M12 8v4l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', [['Hari ini', 'staf.html#utama'], ['Pending', 'staf.html#pending']]],
    ['cuti', 'Cuti', 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', [['Cuti & pengganti', 'klinik.html#cutidr'], ['Roster', 'staf.html#roster']]],
    ['kes', 'Kes', 'M8 3v4a4 4 0 0 0 8 0V3M12 11v4a4 4 0 0 0 8 0v-1M20 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', (APP_CONFIG.API.lab ? [] : [['Denture', 'klinik.html#denture']]).concat([['Bincang kes', 'klinik.html#kes'], ['Arahan ke CS', 'arahan.html#saya']])],
    ['gaji', 'Gaji Dr', 'M3 7h18v12H3zM16 13h2M3 7l3-4h12l3 4', [['Gaji saya', 'akaun.html#saya'], ['Braces (BB)', 'akaun.html#bb']].concat(has('bayaran') ? [['Payslip', 'bayaran.html#slip']] : [])],
    ['saya', 'Saya', 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', [['Profil', 'staf.html#saya'], ['Surat saya', 'staf.html#suratsaya'], ['Lesen & APC', 'klinik.html#lesen']]]];
  // V101: app staf ringan — 4 menu: Hari ni · Chat · Cuti · Saya (Kalendar ke Admin, Stock dalam Saya)
  if (w === 'staf') return [
    ['hari', 'Hari ni', 'M12 8v4l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', [['Hari ni', 'staf.html#rhari']]],
    ['chat', 'Chat', 'M4 4h16v12H8l-4 4z', [['Chat', 'staf.html#rchat'], ['Chat penuh', 'staf.html#chat']]],
    ['cuti', 'Cuti', 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', [['Cuti', 'staf.html#rcuti'], ['Mohon cuti / MC', 'staf.html#cuti'], ['Claim RL', 'staf.html#rl']]],
    ['saya', 'Saya', 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', [['Saya', 'staf.html#rsaya'], ['Payslip', 'staf.html#gaji'], ['Advance & claim', 'staf.html#mohon'], ['Fail saya', 'staf.html#failsaya'], ['Surat saya', 'staf.html#suratsaya'], ['Profil', 'staf.html#saya']]]];
  const st = has('stock') ? ['stock', 'Stock', 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8', [['Inventory', 'stock.html#inv']].concat(x.stock && x.stock.buy !== false ? [['Buying List', 'stock.html#buy']] : [], x.stock && x.stock.rcv ? [['Receival', 'stock.html#rcv']] : [])]
    : ['chat', 'Chat', 'M4 4h16v12H8l-4 4z', [['Chat', 'staf.html#chat']]];
  return [
    ['hari', 'Hari ini', 'M12 8v4l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', [['Hari ini', 'staf.html#utama'], ['Pending', 'staf.html#pending']].concat(/kaunter|counter|cs/i.test(x.me.bahagian || '') ? [['Denture', 'klinik.html#denture']] : []).concat(/lab/i.test(x.me.bahagian || '') ? [['Kes lab', 'lab.html']] : [])],
    ['cuti', 'Cuti', 'M3 5h18v16H3zM3 10h18M8 3v4M16 3v4', [['Mohon cuti / MC', 'staf.html#cuti'], ['Tukar RD', 'staf.html#tukar'], ['Claim RL', 'staf.html#rl'], ['Roster', 'staf.html#roster']]],
    st,
    ['gaji', 'Gaji', 'M3 7h18v12H3zM16 13h2M3 7l3-4h12l3 4', [['Gaji & payslip', 'staf.html#gaji'], ['Advance & claim', 'staf.html#mohon']]],
    ['saya', 'Saya', 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', [['Profil', 'staf.html#saya'], ['Fail saya', 'staf.html#failsaya'], ['Surat saya', 'staf.html#suratsaya']]]];
};
/** Tab & sub yang sedang dibuka: padan dengan nama page + #laluan */
PS.tabKini = function (T, w) {
  const here = (location.pathname.split('/').pop() || 'staf.html') + (location.hash.split('/')[0] || '');
  const sama = u => here === u || (u.indexOf('#') < 0 && here.indexOf(u) === 0);
  for (const t of T) for (const z of t[3]) if (sama(z[1])) return [t, z[0]];
  const pg = here.split('#')[0];
  for (const t of T) for (const z of t[3]) if (z[1].split('#')[0] === pg && pg !== 'staf.html') return [t, ''];
  if (w === 'owner' && here !== 'staf.html') return [T[T.length - 1], ''];   // page lain (Employee, Setting…) dibuka dari Lagi
  return [T[0], here === 'staf.html' || here === 'staf.html#utama' ? 'Hari ini' : ''];
};
// V181: pusat guna nama dan menu sendiri, bukan nama app orang yang buka.
PS.PUSAT = {
  cs: x => ['Pusat CS', [['Daily Dashboard', 'cs.html#dashboard'], ['Leads', 'cs.html#leads'], ['FTA', 'cs.html#fta']].concat(x.sid.quotation ? [['Quotation', 'cs.html#quote']] : [], /owner|manager/i.test(x.role.cs || '') ? [['Queue manager', 'cs.html#queue'], ['Settings', 'cs.html#settings']] : [])],
  stock: x => ['Pusat Stok', [['Inventory', 'stock.html#inv']].concat(x.stock.buy || PS.real() === 'owner' ? [['Buying List', 'stock.html#buy']] : [], x.stock.bought || PS.real() === 'owner' ? [['Bought List', 'stock.html#bought']] : [], x.stock.rcv || PS.real() === 'owner' ? [['Receival', 'stock.html#rcv']] : [], x.stock.set || PS.real() === 'owner' ? [['Setting', 'stock.html#set']] : [])]
};
PS.bawah = function (x, u) {
  const E = PS.esc, w = /^(admin|akaun)$/.test(window.PS_DIR || '') ? 'manager' : PS.win(), T = PS.TAB(w, x), k = PS.tabKini(T, w), t = k[0], pusat = window.PS_DIR === 'pekerja' ? ['Employee', []] : PS.PUSAT[PS.page] && PS.PUSAT[PS.page](x),
    sendiri = pusat && (PS.real() === 'owner' && !window.PS_DIR || /^(pcs|pstok|pekerja)$/.test(window.PS_DIR || ''));   // owner buka pusat terus dari senarai app: tiada menu bawah app Owner
  document.body.classList.add('v2');
  let nav = document.getElementById('psBot');
  if (!nav) { document.body.insertAdjacentHTML('beforeend', '<nav id="psBot" class="ps-bot" aria-label="Menu utama"></nav>'); nav = document.getElementById('psBot'); }
  nav.hidden = sendiri; document.body.classList.toggle('v2p', !!sendiri);
  nav.innerHTML = T.map(z => '<a href="' + E(PS.url(z[3][0][1])) + '"' + (z === t ? ' class="on" aria-current="page"' : '') + '><span>' + PS.svg(z[2], 20) + '</span>' + E(z[1]) + (PS.lencana && PS.lencana[z[0]] ? '<i class="rg-lc">' + PS.lencana[z[0]] + '</i>' : '') + '</a>').join('');
  // Kepala: tengah = PROSmile Staff / Dr · kanan = Peti masuk, SOP, profil
  const inbox = (x.me.unread || 0) + (x.chatB || 0) + (x.chatT || 0), cs = x.contoh || !!x.sid.marketing && w === 'staf' && /cs|kaunter/i.test(x.me.bahagian || '');
  document.getElementById('psHd').innerHTML = '<div class="v2t"><small>PROSMILE</small><b>' + (pusat ? pusat[0] : {admin: 'Pusat Admin', akaun: 'Pusat Accounting'}[window.PS_DIR] || (w === 'dr' ? (PS.labPg() ? 'Lab' : 'Dr') : w === 'owner' ? 'Owner' : w === 'manager' ? 'Admin' : 'Staff')) + '</b></div><div class="v2b">' +
    (PS.real() === 'manager' && !window.PS_DIR ? '<button type="button" class="v2i gold v2sw" id="psMgrSw" aria-label="Tukar window">⇄ ' + (w === 'manager' ? 'Staff' : 'Admin') + '</button>' : '') +
    (/^bdl/.test(window.PS_DIR || '') ? '<a href="lab.html" class="v2i gold v2sw" aria-label="Balik ke Lab">‹ Lab</a>' : '') +   // V161: butang ⇄ Lab dibuang. Dalam app BDL sahaja: balik ke Lab dari Chat / Stock
    (cs ? '<a href="' + E(PS.base + 'marketing.html#lapor') + '" class="v2i gold" aria-label="Live &amp; review">' + PS.svg('M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 7a7 7 0 0 0 0 10M17 7a7 7 0 0 1 0 10', 18) + '</a>' : '') +
    '<button type="button" class="v2i" id="psIn" aria-label="Peti masuk">' + PS.svg('M21 12a8 8 0 0 1-12 7l-5 1 1-4a8 8 0 1 1 16-4z', 18) + (inbox ? '<i>' + inbox + '</i>' : '') + '</button>' +
    '<a href="' + E(PS.root + 'sop/#p') + '" class="v2i sop" aria-label="SOP">SOP</a>' +
    '<button type="button" id="psAva" aria-label="Akaun saya">' + (u.gambar ? '<img src="' + E(u.gambar) + '" alt="" referrerpolicy="no-referrer">' : '<span>' + E((u.nama.replace(/^Dr /, '') || '?')[0]) + '</span>') + '</button></div>';
  const mg = document.getElementById('psMgrSw'); if (mg) mg.onclick = () => PS.setWin(w === 'manager' ? 'staf' : 'manager');   // V62
  document.getElementById('psAva').onclick = () => PS.akaun(u);
  document.getElementById('psIn').onclick = () => {
    const kk = document.getElementById('psAk');
    kk.innerHTML = '<div class="ps-ak"><button type="button" class="dim" aria-label="Tutup"></button><div role="dialog" aria-label="Peti masuk"><b>Peti masuk</b><div class="ps-w2">' +
      '<a class="v2r" href="' + E(PS.base + 'staf.html#chat') + '">Chat' + ((x.chatB || x.chatT) ? '<i>' + ((x.chatB || 0) + (x.chatT || 0)) + '</i>' : '') + '</a>' +
      '<a class="v2r" href="' + E(PS.base + 'staf.html#updates') + '">Updates' + (x.me.unread ? '<i>' + x.me.unread + '</i>' : '') + '</a></div></div></div>';
    kk.querySelector('.dim').onclick = () => { kk.innerHTML = ''; };
    kk.querySelectorAll('a').forEach(a => a.onclick = () => { kk.innerHTML = ''; });
  };
  // Pills: sub-menu tab yang dibuka
  const pl = document.getElementById('psPl');
  // V202: Pusat CS dan Pusat Stok: menu sendiri di kiri (melintang) atau di atas (tegak), sama macam Pusat Lab
  const sisi = pusat && /^(pcs|pstok)$/.test(window.PS_DIR || '') && PS.tablet(); document.body.classList.toggle('ak-lp', sisi || (document.body.classList.contains('ak-lp') && !pusat)); let sd = document.getElementById('akSide');
  if (sisi) {
    if (!sd) { document.body.insertAdjacentHTML('afterbegin', '<aside id="akSide" class="ak-side"></aside>'); sd = document.getElementById('akSide'); }
    sd.innerHTML = '<div class="ak-lg"><small>PROSMILE KLINIK</small><b>' + E(pusat[0]) + '</b></div><nav style="margin-top:14px">' + pusat[1].map((z, n) => '<a class="ak-m' + (z[0] === PS.at()[1] ? ' on' : '') + '" href="' + E(PS.url(z[1])) + '"><span>' + (n + 1) + '</span><b>' + E(z[0]) + '</b></a>').join('') + (PS.real() === 'owner' ? '<a class="ak-m" href="buang.html#' + PS.page + '"><span>×</span><b>Buang data</b></a>' : '') + '</nav>';
  } else if (sd && pusat) sd.remove();
  const P = pusat ? pusat[1] : t[3], kini = pusat ? PS.at()[1] : k[1];
  pl.innerHTML = P.length < 2 ? '' : P.map(z => '<a href="' + E(PS.url(z[1])) + '"' + (z[0] === kini ? ' class="on" aria-current="page"' : '') + '><span>' + E(z[0]) + '</span></a>').join('');
};
(function () {
  const s = document.createElement('style');
  s.textContent = 'body.ps.v2{padding-left:0;padding-bottom:78px}body.v2 .ps-side{display:none!important}' +
    'body.v2 .ps-top{display:flex;position:sticky;top:0;z-index:36;background:#111;border:0;min-height:58px;padding:6px 10px 6px 14px}body.v2 .ps-top>#psCrumb{display:none}body.v2 .ps-top::after{color:#d4af37;position:absolute;left:14px;bottom:4px;font-size:10px}' +
    'body.v2 .ps-hd{display:flex!important;flex:1;align-items:center;gap:8px;color:#fff}body.v2 .v2t{flex:1;text-align:left}body.v2 .v2t small{display:block;font-size:10.5px;color:#d4af37;font-weight:800;letter-spacing:.12em}body.v2 .v2t b{display:block;font-size:18px;font-weight:900;color:#fff}' +
    'body.v2 .v2b{display:flex;gap:6px;align-items:center;justify-content:flex-end}body.v2 .v2i{position:relative;width:38px;height:38px;border-radius:11px;border:1px solid #444;background:#1c1c1c;color:#d4af37;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:10px;font-weight:900;cursor:pointer;padding:0}' +
    'body.v2 .v2i svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}body.v2 .v2i.v2sw{width:auto;padding:0 9px;font-size:11px}body.v2 .v2i.gold{background:#d4af37;color:#111;border-color:#d4af37}body.v2 .v2i i{position:absolute;top:-5px;right:-5px;min-width:17px;height:17px;border-radius:99px;background:#dc2626;color:#fff;font-size:10px;font-style:normal;font-weight:900;line-height:17px;text-align:center;padding:0 3px}' +
    'body.v2 #psAva{width:40px;height:40px;border:0;background:none;padding:0;cursor:pointer}body.v2 #psAva>*{width:36px;height:36px;border-radius:99px;border:2px solid #d4af37;display:flex;align-items:center;justify-content:center;background:#d4af37;color:#111;font-weight:900;object-fit:cover}' +
    'body.v2 .ps-pl:not(:empty){display:flex;flex-wrap:nowrap;overflow-x:auto;gap:6px;background:#fff;border-bottom:1px solid #e4e4e7;padding:8px 12px;position:sticky;top:58px;z-index:35;scrollbar-width:none}body.v2 .ps-pl a{flex:none;text-decoration:none}body.v2 .ps-pl span{display:block;border:1px solid #d4d4d8;border-radius:99px;padding:7px 13px;font-size:13px;font-weight:800;color:#111;background:#fff;white-space:nowrap}body.v2 .ps-pl a.on span{background:#111;color:#fff;border-color:#111}' +
    '.ps-bot{display:none}body.ps.v2.v2p{padding-bottom:0}body.v2 .ps-bot[hidden]{display:none!important}body.v2 .ps-bot{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);position:fixed;left:0;right:0;bottom:0;z-index:45;background:#fff;border-top:1px solid #e5e5e5;padding:6px 4px calc(10px + env(safe-area-inset-bottom));font-family:Inter,system-ui,sans-serif}' +
    'body.v2 .ps-bot a{display:flex;flex-direction:column;align-items:center;gap:3px;text-decoration:none;color:#6b6b6b;font-size:11px;font-weight:800;padding:4px 0;-webkit-tap-highlight-color:transparent}body.v2 .ps-bot a span{width:52px;height:30px;border-radius:99px;display:flex;align-items:center;justify-content:center}' +
    'body.v2 .ps-bot svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}body.v2 .ps-bot a.on{color:#111}body.v2 .ps-bot a.on span{background:#111;color:#d4af37}' +
    'body.v2 .v2r{display:flex;justify-content:space-between;align-items:center;min-height:48px;padding:0 4px;border-top:1px solid #eee;text-decoration:none;color:#111;font-weight:800}body.v2 .v2r i{font-style:normal;background:#dc2626;color:#fff;border-radius:99px;padding:1px 8px;font-size:12px}' +
    '@media print{.ps-bot{display:none!important}}';
  document.head.appendChild(s);
})();

// V91: Accounting penuh hanya di laptop. Phone (owner & Ruby) = Ringkasan sahaja (staf.html#akaunr).
// V202: tablet (tegak atau melintang) = macam laptop. Phone yang tekan butang Laptop dalam apps.html (psLebar) pun sama.
PS.tablet = () => Math.min(screen.width, screen.height) >= 600 && innerWidth >= 600;   // innerWidth: bingkai phone dalam apps.html kekal versi phone
PS.lebarPaksa = () => { try { return !!sessionStorage.getItem('psLebar'); } catch (e) { return false; } };
PS.akHp = () => ['owner', 'manager'].indexOf(PS.win()) >= 0 && !PS.lebar1();
PS.lebar1 = () => PS.tablet() || (innerWidth >= 900 && (PS.lebarPaksa() || !/Android|iPhone|iPod/.test(navigator.userAgent)));
PS.kadLaptop = nama => '<div class="view" data-sempit><div class="card bt"><h2>' + nama + ': buka di laptop</h2><div>Upload CSV, tutup hari dan semakan penuh dibuat di laptop.</div><div>Di phone, tengok status sahaja.</div>' +
  '<a class="btn gold" style="display:block;text-align:center;margin-top:10px" href="' + (typeof PS.url === 'function' ? PS.url('staf.html#akaunr') : 'staf.html#akaunr') + '">Buka Ringkasan accounting</a></div></div>';
