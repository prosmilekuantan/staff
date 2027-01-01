// Employee: panel butiran seorang (akses + maklumat) dan borang tambah employee.
function pnlHtml() {
  if (EM.buka === '+') return baruHtml();
  const id = EM.buka, e = EM.emp[id], k = kunci(e), E = esc(id);
  const kepala = '<div class="ph"><button class="btl" data-do="tutup" aria-label="Tutup">' + (sempit() ? '‹' : '✕') + '</button><span class="av">' + esc(e.nama.replace(/^Dr /, '')[0] || '?') + '</span><div><b>' + esc(e.nama) + '</b><small>' + esc(id) + '</small></div>' + (EM.asal[e.email] && e.win !== 'dr' ? '<a class="btn ghost sm" href="staf.html#failsaya/' + encodeURIComponent(e.email) + '">📁 Fail</a> <a class="btn ghost sm" href="staf.html#surat/' + encodeURIComponent(e.email) + '">📄 Surat</a>' : '') + '</div>';
  if (k) return kepala + '<div class="card"><div class="muted" style="font-size:14px">Owner ada akses penuh dalam semua modul. Akaun ni dikunci supaya tak tertutup secara tak sengaja.</div></div>';
  const tab = '<div class="seg2">' + [['A', 'Akses'], ['M', 'Maklumat']].map(t => '<button class="' + (EM.tab === t[0] ? 'on' : '') + '" data-do="tab|' + t[0] + '">' + t[1] + '</button>').join('') + '</div>';
  return kepala + barSimpan() + tab + (EM.tab === 'A' ? aksesHtml(e, E) : maklumatHtml(e, E));
}
function aksesHtml(e, E) {
  const win = '<div class="card"><b>Window</b><div class="pills">' + ['staf', 'manager', 'dr'].map(w => '<button class="pill dk' + (e.win === w ? ' on' : '') + '" data-do="win|' + E + '|' + w + '">' + WIN[w][0] + '</button>').join('') + '</div><div class="small">' + {staf: 'Clock in, tugas harian, roster, cuti.', manager: 'Macam staf, tambah Kehadiran dan semakan modul.', dr: 'Clock in sahaja, tiada tugas harian. Boleh hantar arahan ke CS.'}[e.win] + '</div></div>';
  const mods = MD.filter(m => m.k !== 'cogs' || e.win === 'manager').filter(m => ['marketing', 'ledger'].indexOf(m.k) < 0 || e.win !== 'dr').map(m => {
    const a = e.mod[m.k], op = EM.mod === m.k, nama = m.k === 'bayaran' && e.win === 'dr' ? 'Gaji saya' : m.n;
    return '<div class="card md' + (op ? ' op' : '') + '"><div class="row"><button class="mh" data-do="mod|' + m.k + '" aria-expanded="' + op + '">' + PS.svg('M6 9l6 6 6-6', 18) + '<span><b>' + nama + '</b><small>' + esc(a.on ? ringkasMod(e, m.k) : 'Tutup. Tak keluar dalam sidebar dia') + '</small></span></button>' + sw(a.on, 'suis|' + E + '|' + m.k, nama, !e.aktif) + '</div>' +
      (op ? '<div class="mb">' + (!a.on ? '<div class="muted">Buka suis dulu untuk pilih perincian.</div>' : m.k === 'stock' ? stockHtml(a, E) : roleHtml(m, a, e, E)) + '</div>' : '') + '</div>';
  }).join('');
  const lain = EM.susun.filter(x => x !== e.email && !kunci(EM.asal[x]) && EM.asal[x].win === e.win);
  const trf = e.win !== 'manager' ? '' : '<div class="card"><div class="pr" style="border:0;padding:0"><span><b>Transfer gaji staf</b><small>Nampak jumlah bersih sahaja. Tutup bila owner nak transfer sendiri.</small></span>' + sw(e.trf, 'trf|' + E, 'Transfer gaji staf', !e.aktif) + '</div></div>';
  return win + mods + trf + '<div class="card"><label class="lb">Salin akses dari<select class="in" id="pnS"><option value="">Pilih employee</option>' + lain.map(x => '<option value="' + esc(x) + '">' + esc(EM.asal[x].nama) + '</option>').join('') + '</select></label><button class="btn mrh" data-do="habis|' + E + '">Tutup semua modul</button></div>';
}
function roleHtml(m, a, e, E) {
  const R = Object.keys(m.r).filter(r => m.k !== 'bayaran' || (r === 'DOKTOR') === (e.win === 'dr')), pilih = m.r[a.role];
  return (R.length > 1 ? '<div class="pills">' + R.map(r => '<button class="pill dk' + (a.role === r ? ' on' : '') + '" data-do="role|' + E + '|' + m.k + '|' + r + '">' + m.r[r][0] + '</button>').join('') + '</div>' : '') +
    (pilih ? '<ul class="bl">' + pilih[1].map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<div class="muted">Pilih peranan.</div>') +
    (m.k === 'bayaran' && a.role === 'DOKTOR' ? '<label class="lb">Nama dalam kiraan gaji<select class="in" id="pnD"><option value="">Pilih doktor</option>' + EM.meta.doktor.map(d => '<option' + (d === a.doktor ? ' selected' : '') + '>' + esc(d) + '</option>').join('') + '</select></label>' : '');
}
function stockHtml(a, E) {
  return '<div class="lb">Seksyen yang dia nampak</div><div class="pills">' + EM.meta.lokasi.map(l => '<button class="pill dk' + (a.lokasi.indexOf(l) >= 0 ? ' on' : '') + '" data-do="lok|' + E + '|' + l + '">' + l + '</button>').join('') + '</div>' +
    '<div class="pr"><span>Tambah kod rak baru</span>' + sw(a.rak, 'rak|' + E, 'Tambah kod rak baru') + '</div>' +
    '<div class="sm2"><b>Untuk semua staf Stock</b><small>Suis di bawah dikongsi. Tukar di sini, berubah untuk semua orang.</small></div>' + EM.meta.perms.map(p => '<div class="pr"><span>' + esc(p.n) + '</span>' + sw(p.on, 'perm|' + p.k, p.n + ' untuk semua staf Stock') + '</div>').join('');
}
function maklumatHtml(e, E) {
  const o = (l, v) => l.map(x => '<option value="' + x + '"' + (x === v ? ' selected' : '') + '>' + (x || 'Tiada') + '</option>').join(''), log = EM.meta.log.filter(x => x.s === e.nama);
  const em = !EM.meta.bolehEmail || !EM.asal[e.email] ? '' : '<form class="card" id="emF" style="gap:10px"><label class="lb">Email login<input class="in" id="emB" type="email" autocomplete="off" autocapitalize="none" spellcheck="false" value="' + E + '"></label><div class="small">Taip Gmail baru, kemudian tekan Tukar. Semua modul bertukar sekali. Rekod lama dia kekal.</div><button class="btn">Tukar email</button></form>';
  return em + '<div class="card"><label class="lb">Bahagian<select class="in" id="pnB">' + o(['', 'Kaunter', 'Surgery', 'Lab'], e.bahagian) + '</select></label><label class="lb">Status<select class="in" id="pnT">' + o(['', 'Probation', 'Tetap'], e.status) + '</select></label></div>' +
    '<div class="card"><div class="pr" style="border:0;padding:0"><span><b>Akaun aktif</b><small>Tutup bila staf berhenti. Dia terus tak boleh login. Rekod lama kekal.</small></span>' + sw(e.aktif, 'akaun|' + E, 'Akaun aktif') + '</div></div>' +
    (log.length ? '<div class="card"><b>Perubahan akses</b>' + log.map(x => '<div class="lg"><small>' + esc(bila(x.w)) + '</small><span>' + esc(x.t) + '</span></div>').join('') + '</div>' : '');
}
function baruHtml() {
  return '<div class="ph"><button class="btl" data-do="tutup" aria-label="Tutup">' + (sempit() ? '‹' : '✕') + '</button><div><b>Employee baru</b><small>Guna Gmail yang dia login dalam phone</small></div></div><form class="card" id="nwF" style="gap:12px">' +
    '<label class="lb">Nama panggilan<input class="in" id="nwN" maxlength="40" autocomplete="off"></label><label class="lb">Gmail<input class="in" id="nwE" type="email" autocomplete="off"></label>' +
    '<label class="lb">Window<select class="in" id="nwW"><option value="staf">Staf</option><option value="dr">Dr</option><option value="manager">Manager</option></select></label>' +
    '<label class="lb">Bahagian<select class="in" id="nwB"><option value="">Tiada</option><option>Kaunter</option><option>Surgery</option><option>Lab</option></select></label><button class="btn gold">Seterusnya: pilih akses</button></form>';
}
function pnlPasang() {
  const e = EM.emp[EM.buka], ch = (id, fn) => { if ($(id)) $(id).onchange = () => { fn($(id).value); emLukis(); }; };
  ch('pnD', v => { e.mod.bayaran.doktor = v; }); ch('pnB', v => { e.bahagian = v; }); ch('pnT', v => { e.status = v; });
  ch('pnS', v => { if (!v) return; const dr = e.mod.bayaran.doktor; e.mod = klon(EM.asal[v].mod); if (e.win === 'dr') e.mod.bayaran.doktor = dr; toast('Akses disalin. Semak, lepas tu Simpan.'); });
  if ($('emF')) $('emF').onsubmit = x => { x.preventDefault(); tukarEmail(EM.buka, $('emB').value.trim().toLowerCase()); };
  if ($('nwF')) $('nwF').onsubmit = x => {
    x.preventDefault(); const em = $('nwE').value.trim().toLowerCase(), n = $('nwN').value.trim(), w = $('nwW').value;
    if (!n) return toast('Isi nama panggilan', true);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return toast('Email tak betul', true);
    if (EM.emp[em]) return toast('Email ni dah ada', true);
    const mod = {}; MD.forEach(m => { mod[m.k] = {on: false, role: '', lokasi: [], rak: false, doktor: ''}; });
    EM.emp[em] = {email: em, nama: n, win: w, bahagian: w === 'dr' ? '' : $('nwB').value, status: '', aktif: true, mod: mod};
    if (w === 'dr') { const g = biasa(EM.emp[em], 'bayaran'); if (g.doktor) Object.assign(mod.bayaran, g, {on: true}); }   // Dr baru: kiraan gaji guna Accounting › Setting › Senarai Dr, tak perlu senarai lama
    DO.buka(em, '');
  };
}
