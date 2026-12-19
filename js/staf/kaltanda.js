// PROSmile: Kalendar klinik › + Tanda tarikh (owner dan Manager). Klinik tutup, cuti umum (PH), cuti sekolah (SH), CDO, event.
// PH dan SH tak bermaksud klinik tutup. TUTUP hanya untuk "Klinik tutup".
const KCOL = {'Klinik tutup': '#2b2b2b', 'Cuti umum wajib': '#6b6b6b', 'Cuti umum': '#6b6b6b', Perayaan: '#6b6b6b', 'Cuti sekolah': '#3f4fb5', CDO: '#c79a12', Mesyuarat: '#1d6b8f', Event: '#3a55b4', 'Hari jadi': '#8a3ea8'};
const KJENIS = ['Klinik tutup', 'Cuti umum', 'Cuti sekolah', 'CDO', 'Event', 'Mesyuarat', 'Perayaan'];
function klKumpul(l) {   // hari berturut-turut dengan jenis + tajuk sama → satu acara
  const o = []; l.forEach(e => { const x = o.find(z => z.j === e.j && z.t === e.t && klTb(z.b, 1) >= e.d); if (x) x.b = e.d > x.b ? e.d : x.b; else o.push({j: e.j, t: e.t, a: e.d, b: e.d}); }); return o;
}
const klJulat = x => x.a === x.b ? klHari(x.a) + ', ' + klPk(x.a) : klPk(x.a) + ' hingga ' + klPk(x.b) + ' · ' + (Math.round((new Date(x.b) - new Date(x.a)) / 864e5) + 1) + ' hari';
function klAkanDatang() {
  const dp = klKumpul(KL.depan || []); KL._dp = dp;
  return '<div class="card"><h3>Tarikh ditanda (4 bulan akan datang)</h3>' + (dp.length ? dp.slice(0, 14).map((x, i) => '<button data-ke="' + i + '" class="ke"><i style="background:' + (KCOL[x.j] || '#555') + '"></i><span><b>' + esc(x.t) + '</b><small>' + klJulat(x) + (x.t === x.j ? '' : ' · ' + esc(x.j)) + '</small></span><u>Ubah</u></button>').join('') : '<div class="muted">Tiada.</div>') + '</div>';
}
function klTekan(d) {
  if (!klB.mula || klB.penuh || d < klB.mula) { klB.mula = d; klB.tamat = d; klB.penuh = false; } else { klB.tamat = d; klB.penuh = true; }   // tekan pertama = mula, kedua = tamat
  klDraw();
}
function klBorang() {
  const J = KJENIS.indexOf(klB.jenis) < 0 ? KJENIS.concat([klB.jenis]) : KJENIS;
  return '<div class="card kf ub"><h3>' + (klB.lama ? 'Ubah tarikh' : 'Tanda tarikh') + '</h3><div class="pills">' + J.map(j => '<button class="pill' + (klB.jenis === j ? ' on' : '') + '" data-kj="' + j + '">' + j + '</button>').join('') + '</div>' +
    '<label class="lb">Nama<input class="in" id="kfT" maxlength="60" placeholder="' + esc({'Klinik tutup': 'cth. Cuti Raya', CDO: 'cth. CDO Sungai Lembing', Mesyuarat: 'cth. Meeting bulanan', 'Cuti umum': 'cth. Hari Keputeraan Sultan Pahang'}[klB.jenis] || klB.jenis) + '" value="' + esc(klB.tajuk) + '"></label>' +
    '<div class="jm"><label class="lb">Mula<input class="in" type="date" id="kfM" value="' + esc(klB.mula) + '"></label><label class="lb">Tamat<input class="in" type="date" id="kfA" value="' + esc(klB.tamat) + '"></label></div><div class="small">Boleh juga tekan terus pada kalendar: tarikh mula, kemudian tarikh tamat.</div>' +
    (klB.jenis === 'Klinik tutup' ? '<div class="am a">Semua orang jadi Tutup pada tarikh ni. Follow up CS pun langkau hari tu.</div>' : klB.jenis === 'Cuti umum' ? '<div class="am a">Klinik tetap buka. Staf ikut corak biasa jadi RD pada PH, kecuali anda susun dalam Ubah jadual staf.</div>' : '') +
    '<label class="kq"><input type="checkbox" id="kfK"' + (klB.kabar ? ' checked' : '') + '><span>Beritahu semua orang dalam Updates</span></label>' +
    '<div class="ka">' + (klB.lama ? '<button class="btn mrh" data-kp="1">Padam</button>' : '') + '<button class="btn ghost" data-kb="1">Batal</button><button class="btn gold" data-ks="1">Simpan</button></div></div>';
}
function klPasang(on) {
  on('[data-kn]', () => { klMod = ''; klB = {jenis: 'Klinik tutup', tajuk: '', mula: klSel, tamat: klSel, lama: null, kabar: true, penuh: true}; klMod = ''; klDraw(); window.scrollTo(0, 0); });
  on('[data-ke]', b => { const x = KL._dp[Number(b.dataset.ke)]; klB = {jenis: x.j, tajuk: x.t === x.j ? '' : x.t, mula: x.a, tamat: x.b, lama: {jenis: x.j, tajuk: x.t, mula: x.a, tamat: x.b}, kabar: false, penuh: true}; klDraw(); window.scrollTo(0, 0); });
  if (!klB) return;
  on('[data-kb]', () => { klB = null; klDraw(); });
  on('[data-kj]', b => { klB.jenis = b.dataset.kj; if (!klB.lama) klB.kabar = ['Klinik tutup', 'CDO', 'Mesyuarat'].indexOf(klB.jenis) >= 0; klDraw(); });
  $('kfT').oninput = e => { klB.tajuk = e.target.value; }; $('kfK').onchange = e => { klB.kabar = e.target.checked; };
  $('kfM').onchange = e => { klB.mula = e.target.value; if (!klB.tamat || klB.tamat < klB.mula) klB.tamat = klB.mula; klDraw(); }; $('kfA').onchange = e => { klB.tamat = e.target.value; klDraw(); };
  const hantar = async (fn, a, t) => { $('busy').classList.add('on'); try { const ym = (await psApi('pusat', fn, a)).ym; klSel = klB.mula; klB = null; RB = KL = await psApi('pusat', 'rosterBulan', [ym]); RH = null; klDraw(); klMuatHari(); toast(t); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); } };
  on('[data-ks]', () => { if (!klB.mula) return toast('Pilih tarikh', true); hantar('saveKalendar', [{jenis: klB.jenis, tajuk: klB.tajuk.trim(), mula: klB.mula, tamat: klB.tamat}, klB.lama, klB.kabar], 'Disimpan. Semua orang nampak.'); });
  on('[data-kp]', () => { if (confirm('Padam ' + klB.lama.tajuk + ' dari kalendar?')) hantar('padamKalendar', [klB.lama], 'Dipadam'); });
}
