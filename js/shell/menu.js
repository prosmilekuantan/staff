// PROSmile: isi sidebar bagi setiap window (Owner / Manager / Dr / Staf).
// Nak tambah menu: tambah satu baris di sini sahaja. Format item:
//   [kunci, nama, nama pendek (phone), link, [[sub, link, 'soon'?]…], {soon, b: bilangan, red: berkelip}]
const PS = {root: document.currentScript.src.replace(/js\/shell\/menu\.js.*$/, '')};
PS.base = window.PS_DIR ? '' : PS.root;   // V64: dalam folder app (owner/, mkt/…) link kekal dalam folder supaya app asing
PS.url = u => /^(https?:|\.\.\/)/.test(u) ? u : PS.base + u;

PS.ICON = {pusatlab: 'M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.4 2h11.2a1.5 1.5 0 0 0 1.4-2L14 9V3M8 14h8', content: 'M4 5h16v14H4zM10 9l5 3-5 3z', chat: 'M4 4h16v12H8l-4 4z',latih: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6',suratsaya: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6', surat: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6', aktiviti: 'M4 6h16M4 12h16M4 18h10M19 16l2 2-2 2', arahanstaf: 'M12 2a4 4 0 0 1 4 4v3l3 4H5l3-4V6a4 4 0 0 1 4-4zM12 13v9', resit: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h4',
  utama: 'M3 11l9-7 9 7v9H3z', employee: 'M8 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c.5-4 3-6 6-6s5.5 2 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c2.3.7 3.7 2.6 4 5.5',
  updates: 'M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2 2 0 0 0 4 0', saya: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6',
  cs: 'M4 5h16v11H9l-5 4z', arahan: 'M4 12l16-8-6 16-3-6zM11 14l9-10', stock: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8', roster: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  ortho: 'M7.5 3C4.500 3 3 5.200 3.500 8.500c.4 2.500 1.600 4 2 6.500.4 2.800.9 6 2.600 6 2 0 1.400-6.500 3.900-6.500s1.900 6.500 3.900 6.500c1.700 0 2.200-3.200 2.600-6 .4-2.500 1.600-4 2-6.500C21 5.200 19.500 3 16.500 3c-1.900 0-2.800 1-4.500 1s-2.600-1-4.500-1zM3.500 9h17M7.500 7.500h2v3h-2zM14.500 7.500h2v3h-2z',
  lesen: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7', bayaran: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', cogs: 'M5 3h14v18H5zM8 7h8M8 12h2M14 12h2M8 16h2M14 16h2',
  ledger: 'M4 4h16v16H4zM12 4v16M4 9h16', marketing: 'M4 10v4l11 5V5zM15 9a3 3 0 0 1 0 6', sop: 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14',
  setting: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8 19.5a2.500 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  pending: 'M10 6h10M10 12h10M10 18h10M4.500 5v2M4.500 11v2M4.500 17v2', meeting: 'M4 5h12v9H8l-4 3zM19 8v9M8 9h5', rosak: 'M14 4a5 5 0 0 0-4 7l-6 6 3 3 6-6a5 5 0 0 0 7-4l-3 1-3-3z',
  laporan: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6', latih: 'M3 9l9-4 9 4-9 4zM7 11v5c3 2 7 2 10 0v-5', gaji: 'M4 7h16v12H4zM4 7l11-4 2 4M16 12h4v3h-4z',
  kes: 'M4 4h12v9H8l-4 3zM10 16v1h6l4 3V9h-2', denture: 'M7 3c-3 0-4 2-3.5 5 .4 2.500 1.600 4 2 6.500.4 2.800.9 6 2.600 6 2 0 1.400-6.500 3.900-6.500s1.900 6.500 3.900 6.500c1.700 0 2.200-3.200 2.600-6 .4-2.500 1.600-4 2-6.500C21 5 20 3 17 3c-2 0-3 1-5 1S9 3 7 3z', quotation: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6'
};

/** Menu untuk window w. x = keadaan user: {sid, role, me, stock, baru, balas, contoh}
 *  "akan datang" keluar dalam Window Owner sahaja. Staf, Manager dan Dr hanya nampak menu yang dah siap. */
PS.menu = function (w, x) {
  const C = APP_CONFIG, own = w === 'owner', mgr = own || w === 'manager', pusat = !!C.API.pusat && (x.contoh || !!x.sid.pusat), has = m => x.contoh || !!x.sid[m], keep = a => a.filter(Boolean);
  const nanti = n => own && [n, 'staf.html#soon/' + encodeURIComponent(n), 'soon'];
  // Phone: modul besar (CS, Quotation, Tutup Hari / Ledger, Gaji Dr) dibuka di laptop sahaja, kecuali owner. Dr masih boleh tengok payslip sendiri.
  // Pembahagian phone / laptop (jadual "Pembahagian app PROSmile", 21 Dis 2026). Phone = harian, lulus, tengok. Kerja besar = laptop / tab.
  const hp = !x.contoh && (window.matchMedia('(max-width: 899px)').matches || /Android|iPhone|iPad/.test(navigator.userAgent));
  const fon = hp && !own, L = v => hp ? false : v;
  PS.LAP = ['employee', 'cs', 'ordo', 'ortho', 'stock', 'quotation', 'kes', 'lesen', 'ledger', 'bayaran', 'cogs', 'marketing', 'rosak', 'setting', 'latih'];   // V33.6c: ikon laptop kecil = lebih sesuai buka di laptop (menu ni tak keluar di phone)   // L() = modul laptop sahaja (semua role, termasuk owner)                     // sub-menu akan datang
  const item = (k, n, r) => own && [k, n, r || n, 'staf.html#soon/' + encodeURIComponent(n), [], {soon: 1}];   // menu akan datang
  const g = (t, l) => [t, keep(l)];

  // ---------- CS + Live & review ----------
  const live = has('marketing') && ['Live & review', 'marketing.html#' + (mgr ? 'semak' : 'lapor')];
  const CS = has('cs') ? ['cs', 'CS Portal', 'CS', x.baru && pusat ? 'arahan.html#masuk' : x.quote ? 'cs.html#quote' : 'cs.html#dashboard', keep([pusat && ['Arahan Dr', 'arahan.html#masuk'], ['Daily Dashboard', 'cs.html#dashboard'], ['Leads', 'cs.html#leads'], ['FTA', 'cs.html#fta'], has('quotation') && ['Quotation', 'cs.html#quote'],
    live, pusat && ['Log patient', 'arahan.html#log'], mgr && ['Queue manager', 'cs.html#queue'], mgr && ['Settings', 'cs.html#settings']]), {b: (x.baru || 0) + (x.quote || 0), red: 1, subs: {'Arahan Dr': x.baru || 0, 'Quotation': x.quote || 0}}]
    : live && ['cs', 'Live & review', 'Live', live[1], []];

  // ---------- Modul lain ----------
  const OR = C.API.ortho && has('ortho') && ['ortho', 'Ortho', 'Ortho', 'staf.html#ortho/Braces', [['Braces', 'staf.html#ortho/Braces'], ['Aligner', 'staf.html#ortho/Aligner']]];   // V38: Apps Script Ortho sendiri; akses ikut Employee → Ortho
  const ST = has('stock') && ['stock', 'Stock', 'Stock', 'stock.html#inv', keep([['Inventory', 'stock.html#inv'], (own || x.stock.buy !== false) && ['Buying List', 'stock.html#buy'], (own || x.stock.bought) && ['Bought List', 'stock.html#bought'], (own || x.stock.rcv) && ['Receival', 'stock.html#rcv'], (own || x.stock.set) && ['Setting', 'stock.html#set']])];
  // Staf yang ada CS guna CS › Quotation sahaja (hantar & follow up). Owner, Manager dan Dr boleh buat sebut harga.
  const QU = C.API.quotation && (has('quotation') || own || w === 'dr') && !(w === 'staf' && has('cs')) && ['quotation', 'Quotation', 'Quote', 'quotation.html#builder', keep([['Sebut harga baru', 'quotation.html#builder'], ['Senarai', 'quotation.html#list'], own && ['Template WhatsApp', 'quotation.html#tpl'], own && ['Settings', 'quotation.html#set']])];
  const MN = {prestasi: 'Prestasi', planner: 'Planner', archive: 'Archive', setting: 'Setting'};
  const mk = own ? ['planner', 'prestasi'] : w === 'manager' ? ['prestasi'] : x.role.marketing === 'Marketing' && !x.contoh ? ['planner', 'prestasi'] : [];   // V45: Planner + Prestasi sahaja
  const MK = has('marketing') && mk.length > 0 && ['marketing', 'Marketing', 'Marketing', 'marketing.html#' + mk[0], mk.length > 1 ? mk.map(k => [MN[k], 'marketing.html#' + k]) : []];
  // V45: menu Content dibuang. Semua perancangan content di Marketing → Planner (grid gaya IG).
  const BY = has('bayaran') && w !== 'staf' && !(fon && w !== 'dr') &&   /* V47: staf kaunter tak lagi buat semakan Gaji Dr */ (own ? ['bayaran', 'Gaji Dr', 'Gaji Dr', 'bayaran.html#semak', keep([['Semakan harian', 'bayaran.html#semak'], ['Tutup bulan', 'bayaran.html#owner'], ['Payslip Dr', 'bayaran.html#slip'], ['Director fee', 'klinik.html#dirfee'], ['Settings', 'bayaran.html#setting|TETAPAN']])]
    : w === 'dr' ? (fon ? ['bayaran', 'Payslip Dr', 'Payslip', 'bayaran.html#slip', [['Statement & payslip', 'bayaran.html#slip']]] : ['bayaran', 'Payslip Dr', 'Payslip', 'bayaran.html#semak', [['Semakan harian', 'bayaran.html#semak'], ['Statement & payslip', 'bayaran.html#slip']]])
      : ['bayaran', 'Gaji Dr', 'Gaji Dr', 'bayaran.html#semak', []]);
  // Ledger: Kaunter = Tutup Hari + Panel · Manager = tambah Bil · Owner = semua
  const lsub = {bulan: 'Ledger bulan', hari: 'Tutup Hari', bil: 'Bil & duit keluar', panel: 'Panel', recon: 'Reconcile', resit: 'Resit Shopee', setting: 'Setting'}, lk = own ? Object.keys(lsub) : x.ld === 'Manager' || x.contoh && w === 'manager' ? ['hari', 'bil', 'panel'] : x.ld || x.contoh && w === 'staf' ? ['hari', 'panel'] : [];
  const LG = false && ['ledger', lk.length > 2 ? 'Ledger' : 'Tutup Hari', lk.length > 2 ? 'Ledger' : 'Tutup Hari', 'ledger.html#' + lk[0], lk.map(k => [lsub[k], 'ledger.html#' + k]), {b: x.ldT || 0, red: 1}];
  const CG = mgr && has('cogs') && ['cogs', 'COGS', 'COGS', 'cogs.html', []];
  const SP = (window.PS_DIR ? '../' : '') + 'sop/', SOP = ['sop', 'SOP / Tutorial', 'SOP', SP + '#p', [['Panduan app', SP + '#p'], ['SOP klinik', SP + '#s']]];

  // ---------- Harian ----------
  const UT = ['utama', 'Utama', 'Utama', 'staf.html#utama', []], UP = ['updates', 'Updates', 'Updates', 'staf.html#updates', [], {b: x.me.unread || 0}], SY = ['saya', 'Saya', 'Saya', 'staf.html#saya', pusat && w !== 'dr' ? [['Profil', 'staf.html#saya'], ['Fail saya', 'staf.html#failsaya'], ['Gaji & payslip', 'staf.html#gaji'], ['Advance & claim', 'staf.html#mohon']] : [], {b: x.slip || 0, sub: 'Gaji & payslip'}];
  const GJ = !pusat ? item('gaji', 'Gaji Staf', 'Gaji staf') : own ? ['gaji', 'Gaji Staf', 'Gaji staf', 'gaji.html#bulan', [['Gaji bulan ni', 'gaji.html#bulan'], ['Advance, OT & claim', 'gaji.html#mohon'], ['Gaji dibayar', 'gaji.html#dibayar'], ['Setting gaji', 'gaji.html#setting']], {b: x.mohon || 0, sub: 'Advance, OT & claim'}]
    : w === 'manager' && ['gaji', 'Gaji Staf', 'Gaji staf', 'gaji.html#mohon', keep([['Kelulusan advance', 'gaji.html#mohon'], (x.trfOn || x.contoh) && ['Transfer gaji', 'gaji.html#transfer']]), {b: x.trf || 0}];
  // V33.5: owner / Manager → satu menu Calendar (kalendar + roster + tugas harian) + Kelulusan cuti. Kehadiran, Pergerakan, Corak asal, Susun tugas harian disembunyi dari menu.
  const RS = l => mgr && pusat ? ['roster', 'Calendar', 'Calendar', 'staf.html#calendar', [['Calendar', 'staf.html#calendar']].concat(l || []).concat(own ? [] : [['Setting tugas harian', 'staf.html#tugasset']]), {b: x.balikB || 0, red: x.balikB > 0}] : ['roster', 'Roster', 'Roster', 'staf.html#kalendar', keep([['Kalendar klinik', 'staf.html#kalendar']].concat(l)) /* V34: staf → Kalendar, Tukar RD, Cuti / MC, Claim RL sahaja. Jadual hari → Utama. */, {b: (mgr ? x.gerakB || 0 : 0) + (x.balikB || 0), red: x.balikB > 0, sub: 'Pergerakan'}];

  // Klinik: kes Dr, lesen, meeting, kerosakan (klinik.html)
  const KS = pusat && (own || w === 'dr') && ['kes', own ? 'Dr' : 'Kes & CPD', own ? 'Dr' : 'Kes', 'klinik.html#kes', [['Perbincangan kes', 'klinik.html#kes'], ['Cuti & pengganti', 'klinik.html#cutidr'], ['CPD', 'klinik.html#cpd'], ['Scorecard', 'klinik.html#skor']], {b: (x.kesB || 0) + (x.gantiB || 0) + (own ? x.cutiDr || 0 : 0), red: x.gantiB > 0 || own && x.cutiDr > 0}];
  // V46: Gaji Dr baru (kira dari CSV Kumodent). Owner & Manager: semakan + setting. Dr: Gaji saya (approve / dispute). Phone & laptop.
  const AK = pusat && mgr && ['akaun', 'Accounting', 'Daily sale, Gaji Dr', 'akaun.html#sale', keep([['Daily sale', 'akaun.html#sale'], ['Pending terima', 'akaun.html#pending'], ['Expenses', 'akaun.html#x/inbox'], ['Gaji', 'akaun.html#gaji'], ['Gaji Dr harian', 'akaun.html#gajidr'], ['Ledger bulanan', 'akaun.html#ledger'], ['Laporan tahunan', 'akaun.html#tahun'], ['Analisa', 'akaun.html#analisa'], own && ['Setting Gaji Dr', 'akaun.html#setting']])];
  const ADM = pusat && mgr && typeof APP_CONFIG !== 'undefined' && APP_CONFIG.ADMIN && ['admin', 'Admin', 'Admin', 'admin.html', []];   // V47: buka Admin app (owner & Ruby)
  const OWN = pusat && mgr && ['resit', own ? 'Upload resit' : 'Resit & invois', 'Resit', 'staf.html#resit', []];   // V50: Ruby pun boleh upload invois   // V48: Owner snap resit (dalam Staff app, laju) → Ruby kelaskan dalam Admin
  const PLB = pusat && (mgr || x.me.lab) && ['pusatlab', 'Pusat Lab', 'Pusat Lab', 'pusat-lab.html', []];   // V138: kes, produksi, shipment, invois lab (laptop)
  const AKD = pusat && w === 'dr' && ['akaun', 'Gaji saya', 'Gaji saya', 'akaun.html#saya', []];
  const MT = own && pusat && ['meeting', 'Meeting & poll', 'Meeting', 'klinik.html#meeting', [], {b: x.undiB || 0, red: 1}];
  const CHT = pusat && ['chat', 'Chat', 'Chat', 'staf.html#chat', [], {b: x.chatT || x.chatB || 0, red: x.chatT > 0}];   // V43: Chat Dr ↔ Staf / CS. Merah = to-do belum siap
  const RK = false;   // V47: kerosakan dilapor melalui Chat (to-do)
  const LS = pusat && (own || w === 'manager' || w === 'dr') && ['lesen', 'Lesen & APC', 'Lesen', 'klinik.html#lesen', [], {b: x.lesenB || 0, red: 1}];
  if (w === 'pc') return [g('', [UT]), g('BANTUAN', [SOP])];   // akaun klinik: daftar QR sahaja. Modul guna akaun sendiri.
  if (own && !pusat) return [
    g('', [UT, item('pending', 'Pending'), item('employee', 'Employee'), UP]), g('OPERATION', [CS, OR, ST, QU, RS([]), item('meeting', 'Meeting & poll', 'Meeting'), item('rosak', 'Kerosakan', 'Rosak'), item('lesen', 'Lesen & APC', 'Lesen')]),
    g('ACCOUNTING', [GJ, BY, item('ledger', 'Ledger'), CG]), g('MARKETING', [MK]), g('LAPORAN', [item('laporan', 'Laporan')]), g('LAIN-LAIN', [SOP, item('setting', 'Setting')])];
  if (own) return [
    g('', [UT, pusat ? ['pending', 'Pending', 'Pending', 'staf.html#pending', [], {b: x.pend || 0}] : item('pending', 'Pending'), L(pusat ? ['employee', 'Employee', 'Employee', 'employee.html', [['Senarai & akses', 'employee.html'], ['Surat & T&C', 'staf.html#surat']]] : item('employee', 'Employee')), UP, CHT]),
    g('OPERATION', [L(CS), L(PLB), L(OR), L(ST), L(QU), RS([['Kelulusan cuti', 'klinik.html#kelulusan']]), pusat && ['arahanstaf', 'Arahan staf', 'Arahan staf', 'staf.html#arahanstaf', [], {}], L(KS), MT, L(RK), L(LS)]),
    g('ACCOUNTING', [OWN, ADM, AK, L(GJ), L(BY), L(LG || item('ledger', 'Ledger')), L(CG)]),
    g('MARKETING', [MK]), g('LAPORAN', [pusat ? ['laporan', 'Laporan', 'Laporan', 'klinik.html#laporan', []] : item('laporan', 'Laporan')]), g('LAIN-LAIN', [SOP, pusat && ['aktiviti', 'Log aktiviti', 'Log aktiviti', 'staf.html#aktiviti', [], {}], (pusat ? ['latih', 'Mode latihan', 'Latihan', 'staf.html#latih', []] : item('latih', 'Mode latihan', 'Latihan')), L(pusat ? ['setting', 'Setting', 'Setting', 'klinik.html#setting', [['Setting klinik', 'klinik.html#setting'], ['Kelajuan app', 'klinik.html#laju'], ['Master Reset', 'klinik.html#reset']]] : item('setting', 'Setting'))])];
  const CSf = fon ? false : CS, QUf = fon ? false : QU;
  if (w === 'dr') return [
    g('HARIAN', [UT, CHT, RS([]), UP, SY, pusat && ['suratsaya', 'Surat saya', 'Surat', 'staf.html#suratsaya', [], {}], AKD, MT]),
    g('MODUL', [KS ? ['kes', 'Cuti Dr', 'Cuti Dr', 'klinik.html#cutidr', [], KS[5]] : false, pusat && !C.API.lab && ['denture', 'Denture', 'Denture', 'klinik.html#denture', []],   // V52 · V161: kes lab (denture juga) dihantar dari app BDL Dr   // V47: kes, CPD, scorecard diketepikan
      L(LS), pusat && ['arahan', 'Arahan ke CS', 'Arahan', 'arahan.html#saya', [['Arahan baru', 'arahan.html#baru'], ['Arahan saya', 'arahan.html#saya'], ['Log patient', 'arahan.html#log']], {b: x.balas || 0, sub: 'Arahan saya'}], BY, QUf, L(has('stock') && !x.contoh && ST)]),
    g('BANTUAN', [SOP])];
  return [
    g('HARIAN', [UT, CHT, RS([['Tukar RD', 'staf.html#tukar'], ['Mohon cuti / MC', 'staf.html#cuti'], ['Claim RL', 'staf.html#rl']]), UP, SY, pusat && ['suratsaya', 'Surat saya', 'Surat', 'staf.html#suratsaya', [], {}], MT]),
    g('MODUL', [CSf, L(PLB), w === 'manager' && L(OR), LG, L(ST), w === 'manager' && QUf, w === 'manager' && OWN, ADM, AK, GJ, BY,   // V47: staf tak nampak Ortho, Quotation, Marketing
      w === 'manager' && pusat && ['arahanstaf', 'Arahan staf', 'Arahan staf', 'staf.html#arahanstaf', [], {}], L(CG), L(LS)]), g('BANTUAN', [SOP])];
};
