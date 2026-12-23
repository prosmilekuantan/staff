// PROSmile: Log aktiviti (V36) · owner sahaja. Siapa ubah apa, bila (semua fungsi yang menulis dalam Pusat).
// Penapis: hari (Hari ni / 7 hari / 30 hari), orang, cari. Rekod sahaja: batalkan sesuatu guna butang dalam modul tu.
// Data: Pusat 39_LogAktiviti.gs (aktiviti).
let AKV = null, akvF = {hari: 7, oleh: '', cari: '', mod: 'a'};
const AK_NAMA = {saveEmployee: 'Simpan employee', savePerm: 'Ubah akses', pendingPutus: 'Putus pending', putusMohon: 'Putus advance / claim', hantarMohon: 'Mohon advance / claim', batalMohon: 'Batal mohon',
  gajiUbah: 'Ubah gaji', gajiSah: 'Sahkan gaji', gajiBuka: 'Buka semula gaji', gajiBayar: 'Tanda gaji dibayar', saveGajiStaf: 'Simpan gaji staf', saveGajiSet: 'Setting gaji',
  rosterUbahHari: 'Ubah roster hari', rosterTerbitMinggu: 'Publish roster minggu', tugasHarianSimpan: 'Setting tugas harian', tugasSiap: 'Tugas siap', tugasOK: 'Tugas OK (pemeriksa)', tugasPeriksaSimpan: 'Setting pemeriksa',
  cutiIngat: 'Ingatkan owner (cuti)', eotmUndi: 'Undi EOTM', eotmUmum: 'Umum EOTM', eotmOwner: 'Dedah markah EOTM', tambahPartTimer: 'Tambah Dr part-timer',
  resitHantar: 'Simpan resit', resitProses: 'Proses resit', resitBuang: 'Buang resit', arahanStafHantar: 'Hantar arahan staf', arahanSiap: 'Arahan siap', arahanStafBuang: 'Buang arahan staf',
  saveKalendar: 'Simpan kalendar', padamKalendar: 'Padam kalendar', saveKlinikSet: 'Setting klinik', saveLedgerSet: 'Setting ledger', ledgerTutup: 'Tutup hari (ledger)', ledgerBuka: 'Buka semula hari',
  masterResetJalan: 'Master reset', tukarEmail: 'Tukar email', tambahPesakit: 'Tambah pesakit', hantar: 'Hantar arahan CS', siap: 'Arahan CS siap'};
V.aktiviti = {tab: 'aktiviti', async render() {
  if (PS.win() !== 'owner') return page(bar('Log aktiviti') + '<div class="view"><div class="card">Owner sahaja.</div></div>');
  page(bar('Log aktiviti', 'Siapa ubah apa, bila') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  await akMuat();
}};
async function akMuat() { try { if (akvF.mod === 'p') { const L = await psApi('pusat', 'logAkses', [{hari: akvF.hari, cari: akvF.cari}]); AKV = {orang: [], list: L.map(r => ({w: r.w, o: r.o, a: r.t + ' · ' + r.s, r: ''}))}; } else AKV = await psApi('pusat', 'aktiviti', [akvF]); akDraw(); } catch (e) { page(bar('Log aktiviti') + '<div class="view"><div class="card">' + esc(e.message) + '</div></div>'); } }
function akDraw() {
  page(bar('Log aktiviti', 'Siapa ubah apa, bila') + '<div class="view ak">' +
    '<div class="pills"><button class="pill' + (akvF.mod === 'a' ? ' on' : '') + '" data-km="a">Aktiviti</button><button class="pill' + (akvF.mod === 'p' ? ' on' : '') + '" data-km="p">Akses fail staf (PDPA)</button></div>' + '<div class="card"><div class="pills">' + [[1, 'Hari ni'], [7, '7 hari'], [30, '30 hari']].map(([v, n]) => '<button class="pill' + (akvF.hari === v ? ' on' : '') + '" data-kh="' + v + '">' + n + '</button>').join('') + '</div>' +
    (akvF.mod === 'p' ? '<div class="small" style="margin:4px 0">Siapa buka fail staf, surat, payslip, gambar MC dan resit staf lain, serta perubahan akses Employee.</div>' : '') + '<div class="rtf"><select class="in" id="akO"' + (akvF.mod === 'p' ? ' hidden' : '') + '><option value="">Semua orang</option>' + AKV.orang.map(o => '<option value="' + esc(o.e) + '"' + (o.e === akvF.oleh ? ' selected' : '') + '>' + esc(o.n) + '</option>').join('') + '</select>' +
    '<input class="in" id="akC" placeholder="Cari (nama, perkara)" value="' + esc(akvF.cari) + '"></div>' +
    '<div class="small">Rekod sahaja. Untuk batalkan, guna butang dalam modul tu (contoh Buka semula, Batal).</div></div>' +
    (AKV.list.length ? '<div class="card"><ul class="akl">' + AKV.list.map(r => '<li><div><b>' + esc(AK_NAMA[r.a] || r.a) + '</b> <small>· ' + esc(r.o) + '</small></div><div class="small">' + esc(r.w) + '</div>' + (r.r && r.r !== '[]' ? '<code>' + esc(r.r) + '</code>' : '') + '</li>').join('') + '</ul></div>' : '<div class="card muted">Tiada aktiviti.</div>') + '</div>');
  document.querySelectorAll('[data-kh]').forEach(b => b.onclick = () => { akvF.hari = Number(b.dataset.kh); akMuat(); });
  document.querySelectorAll('[data-km]').forEach(b => b.onclick = () => { akvF.mod = b.dataset.km; akvF.oleh = ''; akMuat(); });
  $('akO').onchange = e => { akvF.oleh = e.target.value; akMuat(); };
  $('akC').onchange = e => { akvF.cari = e.target.value.trim(); akMuat(); };
}
