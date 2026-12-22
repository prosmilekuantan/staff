// Employee: senarai. Laptop = jadual dengan suis setiap modul. Phone = senarai nama.
const sw = (on, act, n, off) => '<button class="sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on + '" aria-label="' + esc(n) + '"' + (off ? ' disabled' : ' data-do="' + esc(act) + '"') + '><i></i></button>';
const lencana = w => '<span class="wn ' + WIN[w][1] + '">' + WIN[w][0] + '</span>';
function ringkasMod(e, k) {
  const a = e.mod[k]; if (kunci(e)) return 'Penuh'; if (!a.on) return 'Tutup';
  return k === 'stock' ? (a.lokasi.length === 3 ? 'Semua seksyen' : a.lokasi.join(', ') || 'Pilih seksyen') : ((modOf(k).r || {})[a.role] || [a.role || 'Pilih'])[0];
}
function barSimpan() {
  const b = beza(); if (!b.length) return '';
  return '<div class="smp"><div><b>' + b.length + ' perubahan belum disimpan</b><small>' + esc(b.slice(0, 2).map(x => x.t).join(' · ')) + (b.length > 2 ? ' · dan ' + (b.length - 2) + ' lagi' : '') + '</small></div><button class="btn" data-do="batal">Batal</button><button class="btn gold" data-do="simpan">Simpan</button></div>';
}
function emLukis() {
  const y = window.scrollY, f = EM.tapis, q = EM.q.toLowerCase(), semua = EM.susun.concat(Object.keys(EM.emp).filter(x => EM.susun.indexOf(x) < 0));
  const l = semua.map(id => EM.emp[id]).filter(e => e && (f === 'Semua' || (f === 'Doktor' ? e.win === 'dr' : e.bahagian === f)) && (!q || (e.nama + ' ' + e.email).toLowerCase().indexOf(q) >= 0));
  const s = sempit(), kepala = '<div class="row" style="flex-wrap:wrap;gap:10px"><div style="flex:1 1 240px"><h1 class="h1">Employee</h1><div class="sb">Satu suis untuk semua modul.</div></div><button class="btn ghost" style="width:auto" data-do="parttimer" title="Dr locum / probation: nama sahaja, tiada email, tiada app">+ Dr part-timer (tanpa app)</button><button class="btn" style="width:auto" data-do="tambah">+ Tambah employee</button></div>';
  const tapis = '<div class="pills">' + ['Semua', 'Kaunter', 'Surgery', 'Lab', 'Doktor'].map(x => '<button class="pill dk' + (f === x ? ' on' : '') + '" data-do="tapis|' + x + '">' + x + '</button>').join('') + '<input class="in cr" id="emQ" placeholder="Cari nama atau email" aria-label="Cari employee" value="' + esc(EM.q) + '"></div>';
  const orang = e => '<span class="av">' + esc(e.nama.replace(/^Dr /, '')[0] || '?') + '</span><span class="nm"><b>' + esc(e.nama) + (e.aktif ? '' : ' (tutup)') + '</b><small>' + esc(e.email) + '</small></span>';
  const isi = s ? '<div class="hsl em">' + l.map(e => '<button data-do="buka|' + esc(e.email) + '">' + orang(e) + lencana(e.win) + '<small class="rm">' + esc(kunci(e) ? 'Akses penuh' : MD.filter(m => e.mod[m.k].on).map(m => m.n).join(', ') || 'Tiada modul dibuka') + '</small></button>').join('') + '</div>'
    : '<div class="card tb"><table><thead><tr><th>Employee</th><th>Window</th>' + MD.map(m => '<th>' + m.n + '</th>').join('') + '</tr></thead><tbody>' + l.map(e => '<tr class="' + (e.email === EM.buka ? 'on' : '') + (e.aktif ? '' : ' tt') + '"><td><button class="or" data-do="buka|' + esc(e.email) + '">' + orang(e) + '</button></td><td>' + lencana(e.win) + '</td>' +
      MD.map(m => '<td>' + sw(kunci(e) || e.mod[m.k].on, 'suis|' + e.email + '|' + m.k, e.nama + ' ' + m.n, kunci(e) || !e.aktif) + '<button class="rk" data-do="buka|' + esc(e.email) + '|' + m.k + '">' + esc(ringkasMod(e, m.k)) + '</button></td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  const log = EM.meta.log.length ? '<details class="card"><summary><b>Log perubahan akses</b></summary>' + EM.meta.log.map(x => '<div class="lg"><small>' + esc(bila(x.w)) + '</small><span><b>' + esc(x.s) + '</b> ' + esc(x.t) + ' <small>oleh ' + esc(x.o) + '</small></span></div>').join('') + '</details>' : '';
  const buka = EM.buka === '+' || EM.emp[EM.buka];
  page((s && buka ? '' : '<div class="view lb2">' + (buka ? '' : barSimpan()) + kepala + tapis + (l.length ? isi : '<div class="empty">Tiada nama tu.</div>') + log + '</div>') + (buka ? '<aside class="pnl" id="pnl" aria-label="Butiran employee">' + pnlHtml() + '</aside>' : ''));
  document.body.classList.toggle('adaPnl', !!buka);
  window.scrollTo(0, y);
  if ($('emQ')) $('emQ').oninput = () => { EM.q = $('emQ').value; emLukis(); const i = $('emQ'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
  pnlPasang();
}
/** Semua butang: data-do="fungsi|arg|arg" */
const DO = {
  batal: batal, simpan: simpan, tapis: x => { EM.tapis = x; emLukis(); }, suis: suis, win: tukarWin,
  buka: (id, m) => { EM.buka = id; EM.mod = m || ''; EM.tab = 'A'; history.pushState(null, '', '#' + encodeURIComponent(id)); emLukis(); if ($('pnl')) $('pnl').scrollTop = 0; },
  tutup: () => { EM.buka = ''; history.pushState(null, '', '#'); emLukis(); },
  tambah: () => { EM.buka = '+'; emLukis(); $('nwN').focus(); },
  parttimer: async () => {   // V34: nama sahaja. Keluar dalam Calendar dan jadual website. Tiada login / app.
    const n = (prompt('Nama Dr part-timer (contoh: Aiman). Tiada email diperlukan, dia tak guna app.') || '').trim(); if (!n) return;
    $('busy').classList.add('on'); try { await psApi('pusat', 'tambahPartTimer', [{nama: n, win: 'dr'}]); emTerima(await psApi('pusat', 'listEmployee', [])); toast('Dr ' + n.replace(/^dr\.?\s*/i, '') + ' ditambah. Pilih dalam Calendar → Ubah.'); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  },
  mod: k => { EM.mod = EM.mod === k ? '' : k; emLukis(); }, tab: t => { EM.tab = t; emLukis(); },
  role: (id, k, r) => { EM.emp[id].mod[k].role = r; emLukis(); },
  lok: (id, l) => { const a = EM.emp[id].mod.stock; a.lokasi = EM.meta.lokasi.filter(x => (a.lokasi.indexOf(x) >= 0) !== (x === l)); emLukis(); },
  rak: id => { const a = EM.emp[id].mod.stock; a.rak = !a.rak; emLukis(); },
  trf: id => { EM.emp[id].trf = !EM.emp[id].trf; emLukis(); },
  akaun: id => { EM.emp[id].aktif = !EM.emp[id].aktif; emLukis(); },
  habis: id => { MD.forEach(m => { EM.emp[id].mod[m.k].on = false; }); emLukis(); },
  perm: async k => {
    const p = EM.meta.perms.find(x => x.k === k);
    if (beza().length) return toast('Simpan atau batal perubahan lain dulu', true);
    if (!confirm((p.on ? 'Tutup' : 'Buka') + ' "' + p.n + '" untuk SEMUA staf Stock?')) return;
    try { const r = await api('savePerm', k, !p.on); EM.meta.perms = r.perms; EM.meta.log = r.log; emLukis(); toast('Disimpan untuk semua staf Stock'); } catch (e) {}
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; const p = b.dataset.do.split('|'); DO[p[0]](...p.slice(1)); });
window.addEventListener('resize', () => { if (EM.meta && sempit() !== EM.kecil) { EM.kecil = sempit(); emLukis(); } }); EM.kecil = sempit();
