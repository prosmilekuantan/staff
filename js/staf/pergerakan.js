// PROSmile: Pergerakan (kerja luar, keluar sekejap, lunch awal, datang lewat, balik awal) dan Tukar RD.
// Staf / Dr rekod sendiri → owner atau Manager lulus. Owner / Manager rekod untuk orang lain → terus lulus.
// Data: Pusat (26_Gerak.gs). Borang gkBorang() juga dipakai dalam Kalendar klinik.
let GK = null, gkTab = 'gerak', gkF = null, gkR = null;   // gkF = borang pergerakan, gkR = borang Tukar RD
const GK_SIAP = ['Kerja luar', 'Keluar sekejap', 'Lunch awal', 'Datang lewat', 'Balik awal'];
const gkTb = (d, n) => { const p = d.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); };
const gkHari = d => ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'][new Date(d + 'T00:00:00Z').getUTCDay()];
const gkPk = d => gkHari(d) + ', ' + Number(d.slice(8)) + ' ' + BULAN[Number(d.slice(5, 7)) - 1];

V.gerak = {tab: 'roster', async render() {
  const sub = location.hash.split('/')[1];
  gkTab = sub === 'rd' ? 'rd' : sub === 'lulus' ? 'lulus' : gkTab === 'rd' || gkTab === 'lulus' ? gkTab : 'gerak';
  const [a, b] = await Promise.all([psApi('pusat', 'gerak', []), psApi('pusat', 'tukarRD', [])]); GK = a; GK.rd = b;
  if (!gkF) gkF = gkBaru(GK.ini, GK.boleh ? '' : GK.saya); gkDraw();
}};
function gkBaru(d, e) { return {tarikh: d, email: e || '', jenis: 'Kerja luar', dari: '', hingga: '', sebab: '', tin: false, tout: false, amaran: null}; }

/** Borang pergerakan. orang = senarai {email, nama} kalau owner/manager rekod untuk orang lain. */
function gkBorang(F, orang, tajuk) {
  const J = (GK && GK.jenis) || GK_SIAP, terus = orang && orang.length;
  return '<div class="card ub" id="gkB"><h3>' + esc(tajuk || 'Rekod pergerakan') + '</h3><div class="small">' + esc(gkPk(F.tarikh)) + '</div>' +
    (terus ? '<div class="lb2">SIAPA</div><select class="in" id="gkO"><option value="">Saya sendiri</option>' + orang.map(o => '<option value="' + esc(o.email) + '"' + (F.email === o.email ? ' selected' : '') + '>' + esc(o.nama) + '</option>').join('') + '</select>' : '') +
    '<div class="lb2">TARIKH</div><input class="in" type="date" id="gkT" value="' + esc(F.tarikh) + '">' +
    '<div class="lb2">JENIS</div><div class="pills">' + J.map(j => '<button class="pill' + (F.jenis === j ? ' on' : '') + '" data-gj="' + esc(j) + '">' + esc(j) + '</button>').join('') + '</div>' +
    '<div class="lb2">MASA</div><div class="jm"><label class="lb">Dari<input class="in" id="gkD" inputmode="decimal" placeholder="10.00" value="' + esc(F.dari) + '"></label><label class="lb">Hingga<input class="in" id="gkH" inputmode="decimal" placeholder="3.00" value="' + esc(F.hingga) + '"></label></div>' +
    '<div class="small">Tulis jam macam biasa: 10.00, 1.30, 3.00. Jam 1 hingga 7 dikira petang.</div>' +
    '<div class="lb2">SEBAB</div><input class="in" id="gkS" maxlength="200" placeholder="cth. Urusan lesen di MBK" value="' + esc(F.sebab) + '">' +
    '<div class="lb2">KEBENARAN</div><label class="kq"><input type="checkbox" id="gkI"' + (F.tin ? ' checked' : '') + '><span>Pergi terus dari rumah, tak perlu clock in</span></label><label class="kq"><input type="checkbox" id="gkU"' + (F.tout ? ' checked' : '') + '><span>Balik terus lepas urusan, tak perlu clock out</span></label>' +
    (F.amaran ? (F.amaran.length ? '<div class="am a">' + F.amaran.map(x => '<div>' + esc(x) + '</div>').join('') + '</div>' : '<div class="am" style="background:#e7f4ec;color:#145c33">Operasi masih cukup orang.</div>') : '') +
    '<div class="ka"><button class="btn ghost" data-gx="1">Batal</button><button class="btn gold" data-gs="1">' + (terus || (GK && GK.boleh) ? 'Simpan' : 'Hantar kepada owner') + '</button></div>' +
    '<div class="small">' + (terus ? 'Owner dan Manager rekod untuk staf: terus lulus.' : 'Owner atau Manager lulus dalam Pending.') + ' Kerja luar tak potong gaji.</div></div>';
}
/** Pasang butang borang. selesai(data) dipanggil lepas berjaya simpan; batal() bila tekan Batal. */
function gkPasang(F, lukis, selesai, batal) {
  const el = $('gkB'); if (!el) return;
  const baca = () => { F.tarikh = $('gkT').value || F.tarikh; F.dari = $('gkD').value.trim(); F.hingga = $('gkH').value.trim(); F.sebab = $('gkS').value; F.tin = $('gkI').checked; F.tout = $('gkU').checked; if ($('gkO')) F.email = $('gkO').value; };
  const semak = async () => { baca(); if (!F.dari || !F.hingga) return; try { F.amaran = (await psApi('pusat', 'gerakSemak', [F])).amaran; lukis(); } catch (e) {} };
  el.querySelectorAll('[data-gj]').forEach(b => b.onclick = () => { baca(); F.jenis = b.dataset.gj; lukis(); });
  $('gkD').onchange = semak; $('gkH').onchange = semak; $('gkT').onchange = semak; if ($('gkO')) $('gkO').onchange = semak;
  el.querySelector('[data-gx]').onclick = () => batal();
  el.querySelector('[data-gs]').onclick = async () => {
    baca(); if (!F.dari || !F.hingga) return toast('Isi masa dari dan hingga', true);
    $('busy').classList.add('on'); try { const r = await psApi('pusat', 'gerakMohon', [F]); toast('Disimpan'); selesai(r); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  };
}

function gkDraw() {
  if (location.hash.slice(1).split('/')[0] !== 'gerak') return;
  const tb = (k, l, n) => '<button class="pill' + (gkTab === k ? ' on' : '') + '" data-gt="' + k + '">' + l + (n ? ' · ' + n : '') + '</button>';
  const tunggu = GK.list.filter(x => x.st === 'Menunggu').length + GK.rd.list.filter(x => x.st === 'Menunggu').length;
  let isi = '';
  if (gkTab === 'gerak') isi = (gkF.buka ? gkBorang(gkF, GK.boleh ? GK.orang : null) : '<button class="btn gold" data-gn="1">+ Rekod pergerakan</button>') + gkSenarai(GK.list.filter(x => !GK.boleh || x.e === GK.saya || x.st !== 'Menunggu'), 'Rekod 30 hari');
  else if (gkTab === 'rd') isi = gkRD();
  else isi = gkSenarai(GK.list.filter(x => x.st === 'Menunggu'), 'Pergerakan menunggu') + gkRDSenarai(GK.rd.list.filter(x => x.st === 'Menunggu'), 'Tukar RD menunggu');
  page(bar('Pergerakan', 'Kerja luar · keluar · lewat · Tukar RD') + '<div class="view kal"><div class="pills">' + tb('gerak', 'Pergerakan') + tb('rd', 'Tukar RD') + (GK.boleh ? tb('lulus', 'Kelulusan', tunggu) : '') + '</div>' + isi + '</div>');
  const on = (s, f) => document.querySelectorAll('.view ' + s).forEach(b => b.onclick = () => f(b));
  on('[data-gt]', b => { gkTab = b.dataset.gt; gkDraw(); });
  on('[data-gn]', () => { gkF = gkBaru(GK.ini, GK.boleh ? '' : GK.saya); gkF.buka = true; gkDraw(); });
  if (gkTab === 'gerak' && gkF.buka) gkPasang(gkF, gkDraw, r => { GK = Object.assign(r, {rd: GK.rd}); gkF = gkBaru(GK.ini); gkDraw(); }, () => { gkF.buka = false; gkDraw(); });
  const buat = async (fn, a, t, rd) => { $('busy').classList.add('on'); try { const r = await psApi('pusat', fn, a); if (rd) GK.rd = r; else GK = Object.assign(r, {rd: GK.rd}); toast(t); gkDraw(); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); } };
  on('[data-gl]', b => buat('gerakPutus', [b.dataset.gl, b.dataset.ok === '1', ''], b.dataset.ok === '1' ? 'Diluluskan' : 'Ditolak'));
  on('[data-gb]', b => { if (confirm('Batalkan rekod ni?')) buat('gerakBatal', [b.dataset.gb], 'Dibatalkan'); });
  on('[data-gk]', b => buat('gerakBalik', [b.dataset.gk], 'Ditanda balik ke klinik'));
  on('[data-rl]', b => buat('tukarRDPutus', [b.dataset.rl, b.dataset.ok === '1', ''], b.dataset.ok === '1' ? 'Diluluskan. Roster dah bertukar.' : 'Ditolak', true));
  if (gkTab === 'rd') gkRDPasang(buat);
}
function gkSenarai(L, tajuk) {
  if (!L.length) return '<div class="card"><h3>' + tajuk + '</h3><div class="muted">Tiada.</div></div>';
  return '<div class="card"><h3>' + tajuk + '</h3>' + L.map(x => {
    const saya = x.e === GK.saya, depan = x.d >= GK.ini, balik = saya && x.st === 'Lulus' && !x.balik && !x.tout && x.d <= GK.ini && /Kerja luar|Keluar|Lunch/.test(x.j);
    return '<div class="gk"><b>' + esc(x.dari + '–' + x.hingga) + '<small>' + esc(Number(x.d.slice(8)) + ' ' + BULAN[Number(x.d.slice(5, 7)) - 1].slice(0, 3)) + '</small></b><div><span style="font-weight:700">' + esc(x.n) + '</span> · ' + esc(x.j) +
      '<small>' + esc([x.sebab, x.tin ? 'tanpa clock in' : '', x.tout ? 'tanpa clock out' : '', x.gaji, x.balik ? 'dah balik ' + String(x.balik).slice(11, 16) : ''].filter(Boolean).join(' · ')) + '</small>' +
      (GK.boleh && x.st === 'Menunggu' ? '<div class="ka" style="margin-top:6px"><button class="btn ghost" data-gl="' + esc(x.id) + '" data-ok="0">Tolak</button><button class="btn gold" data-gl="' + esc(x.id) + '" data-ok="1">Lulus</button></div>' : '') +
      (balik ? '<button class="btn" style="margin-top:6px" data-gk="' + esc(x.id) + '">Saya dah balik ke klinik</button>' : '') +
      ((saya || GK.boleh) && depan && (x.st === 'Menunggu' || x.st === 'Lulus') ? '<button class="lnk" style="margin-top:4px" data-gb="' + esc(x.id) + '">Batal</button>' : '') +
      '</div><span class="st ' + esc(x.st) + '">' + esc(x.st) + '</span></div>';
  }).join('') + '</div>';
}
function gkRDSenarai(L, tajuk) {
  if (!L.length) return '<div class="card"><h3>' + tajuk + '</h3><div class="muted">Tiada.</div></div>';
  return '<div class="card"><h3>' + tajuk + '</h3>' + L.map(x => '<div class="gk"><b>' + esc(x.n) + '</b><div>RD ' + esc(gkPk(x.dari)) + ' → ' + esc(gkPk(x.ke)) + '<small>' + (x.skop === 'tetap' ? 'Setiap minggu' : 'Minggu ni sahaja') + (x.sebab ? ' · ' + esc(x.sebab) : '') + '</small>' +
    (GK.boleh && x.st === 'Menunggu' ? '<div class="ka" style="margin-top:6px"><button class="btn ghost" data-rl="' + esc(x.id) + '" data-ok="0">Tolak</button><button class="btn gold" data-rl="' + esc(x.id) + '" data-ok="1">Lulus</button></div>' : '') +
    '</div><span class="st ' + esc(x.st) + '">' + esc(x.st) + '</span></div>').join('') + '</div>';
}
function gkRD() {
  gkR = gkR || {dari: '', ke: '', skop: 'minggu', sebab: ''};
  return '<div class="card ub"><h3>Mohon Tukar RD</h3><div class="small">Contoh: RD Isnin, tapi nak kerja Isnin dan RD Rabu pula.</div>' +
    '<div class="lb2">RD ASAL (HARI NAK KERJA)</div><input class="in" type="date" id="rdA" min="' + esc(GK.ini) + '" value="' + esc(gkR.dari) + '">' +
    '<div class="lb2">RD BARU</div><input class="in" type="date" id="rdB" min="' + esc(GK.ini) + '" value="' + esc(gkR.ke) + '"><div class="small">Mesti dalam minggu yang sama.</div>' +
    '<div class="lb2">UNTUK</div><div class="op"><button data-rs="minggu" class="' + (gkR.skop === 'minggu' ? 'on' : '') + '"><b>Minggu ni sahaja</b><small>Minggu lain kekal macam biasa.</small></button><button data-rs="tetap" class="' + (gkR.skop === 'tetap' ? 'on' : '') + '"><b>Setiap minggu mulai tarikh ni</b><small>Corak RD anda bertukar terus.</small></button></div>' +
    '<div class="lb2">SEBAB</div><input class="in" id="rdS" maxlength="200" value="' + esc(gkR.sebab) + '">' +
    '<button class="btn gold" data-rh="1" style="margin-top:10px">Hantar kepada owner / Manager</button></div>' + gkRDSenarai(GK.rd.list, 'Permohonan Tukar RD');
}
function gkRDPasang(buat) {
  const baca = () => { gkR.dari = $('rdA').value; gkR.ke = $('rdB').value; gkR.sebab = $('rdS').value; };
  document.querySelectorAll('[data-rs]').forEach(b => b.onclick = () => { baca(); gkR.skop = b.dataset.rs; gkDraw(); });
  const h = document.querySelector('[data-rh]'); if (h) h.onclick = async () => { baca(); if (!gkR.dari || !gkR.ke) return toast('Pilih dua-dua tarikh', true); await buat('tukarRDMohon', [gkR], 'Dihantar. Keputusan keluar dalam Updates.', true); gkR = null; gkDraw(); };
}
