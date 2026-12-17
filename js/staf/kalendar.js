// PROSmile: Kalendar klinik. Baris 1 = pergerakan staf & Dr (auto dari roster dan cuti). Baris 2 = klinik & event (ditanda owner).
// Data: Pusat (12_Kalendar.gs). Semua orang nampak kalendar yang sama; owner sahaja boleh tanda.
let KL = null, klSel = '', klB = null;   // klB = borang {jenis, tajuk, mula, tamat, lama, kabar, giliran}
const KCOL = {'Klinik tutup': '#111111', 'Cuti umum wajib': '#b42318', 'Cuti umum': '#b42318', Perayaan: '#b42318', 'Cuti sekolah': '#3f4fb5', CDO: '#c79a12', Mesyuarat: '#1d6b8f', Event: '#0e7a55', 'Hari jadi': '#8a3ea8'};
const KJENIS = ['Klinik tutup', 'CDO', 'Mesyuarat', 'Event', 'Perayaan', 'Cuti umum', 'Cuti sekolah'], klTb = (d, n) => { const p = d.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); };
const klHari = d => ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'][new Date(d + 'T00:00:00Z').getUTCDay()], klPk = d => Number(d.slice(8)) + ' ' + BULAN[Number(d.slice(5, 7)) - 1].slice(0, 3);
V.kalendar = {async render(ym) {
  const m = ym || (KL && KL.ym) || HOME.date.slice(0, 7), P = Sess.get().sids.pusat;
  if (P) KL = await psApi('pusat', 'kalendar', [m]);
  else { const r = await api('getKalendar', m); KL = {ym: r.ym, ev: r.ev, depan: r.ev, gerak: {}, hari: HOME.date, boleh: false}; const q = m.split('-').map(Number); KL.mula = klTb(m + '-01', -((new Date(Date.UTC(q[0], q[1] - 1, 1)).getUTCDay() + 6) % 7)); KL.tamat = klTb(KL.mula, 41); }
  if (klSel.slice(0, 7) !== KL.ym) klSel = KL.hari.slice(0, 7) === KL.ym ? KL.hari : KL.ym + '-01';
  klDraw();
}};
{ const s0 = LAJU.segar; LAJU.segar = (m, a, d) => { if (m === 'pusat' && a === 'kalendar') { if (location.hash.slice(1) === 'kalendar' && !klB && KL && d.ym === KL.ym) { KL = d; klDraw(); } } else if (s0) s0(m, a, d); }; }
function klMove(n) { const p = KL.ym.split('-').map(Number); V.kalendar.render(new Date(Date.UTC(p[0], p[1] - 1 + n, 1)).toISOString().slice(0, 7)); }
/** Hari berturut-turut dengan jenis + tajuk sama → satu acara. */
function klKumpul(l) {
  const o = []; l.forEach(e => { const x = o.find(z => z.j === e.j && z.t === e.t && klTb(z.b, 1) >= e.d); if (x) x.b = e.d > x.b ? e.d : x.b; else o.push({j: e.j, t: e.t, a: e.d, b: e.d}); }); return o;
}
const klJulat = x => x.a === x.b ? klHari(x.a) + ', ' + klPk(x.a) : klPk(x.a) + ' hingga ' + klPk(x.b) + ' · ' + (Math.round((new Date(x.b) - new Date(x.a)) / 864e5) + 1) + ' hari';
function klDraw() {
  if (location.hash.slice(1).split('/')[0] !== 'kalendar') return;
  const y = KL.ym.slice(0, 4), mo = Number(KL.ym.slice(5)), C = [];
  for (let d = KL.mula, i = 0; i < 42; i++, d = klTb(d, 1)) {
    if (i === 35 && d.slice(0, 7) !== KL.ym) break;
    const ev = KL.ev.filter(e => e.d === d).sort((a, b) => (b.j === 'Klinik tutup') - (a.j === 'Klinik tutup')), tu = ev.find(e => e.j === 'Klinik tutup'), g = KL.gerak[d] || {}, ct = g.cuti || [], luar = d.slice(0, 7) !== KL.ym, pilih = klB && klB.mula && d >= klB.mula && d <= (klB.tamat || klB.mula);
    C.push('<button class="kd' + (luar ? ' lr' : '') + (tu ? ' tu' : '') + (d === KL.hari ? ' ini' : '') + (d === klSel && !klB ? ' on' : '') + (pilih ? ' pl' : '') + '" data-kd="' + d + '" aria-label="' + klHari(d) + ' ' + klPk(d) + (ev.length ? ', ' + esc(ev.map(e => e.t).join(', ')) : '') + (ct.length ? ', ' + ct.length + ' orang cuti' : '') + '"><b>' + Number(d.slice(8)) + '</b>' +
      '<span class="k1">' + (ct.length ? '<i>' + ct.length + '<u> cuti</u></i>' + ct.slice(0, 2).map(x => '<em>' + esc(x.n + ' · ' + x.j) + '</em>').join('') + (ct.length > 2 ? '<em>+' + (ct.length - 2) + ' lagi</em>' : '') : '') + '</span>' +
      '<span class="k2">' + ev.slice(0, 3).map(e => '<i style="--c:' + (KCOL[e.j] || '#555') + '"><u>' + esc(e.t) + '</u></i>').join('') + '</span></button>');
  }
  const dp = klKumpul(KL.depan), g = KL.gerak[klSel] || {}, se = KL.ev.filter(e => e.d === klSel).sort((a, b) => (b.j === 'Klinik tutup') - (a.j === 'Klinik tutup')), brs = (t, l) => l && l.length ? '<div class="kb"><small>' + t + '</small><div>' + l.join('') + '</div></div>' : '', nm = (x, c) => '<span class="kn' + (c || '') + '">' + esc(x) + '</span>';
  page(bar('Kalendar klinik') + '<div class="view kal">' + (KL.boleh ? klBorang() : '') +
    '<div class="kw"><div class="card kc"><div class="kh"><button data-km="-1" aria-label="Bulan sebelum">‹</button><b>' + BULAN[mo - 1] + ' ' + y + '</b>' + (KL.hari.slice(0, 7) !== KL.ym ? '<button class="kt" data-ki="1">Hari ni</button>' : '') + '<button data-km="1" aria-label="Bulan seterusnya">›</button></div>' +
    '<div class="kg kg0">' + ['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'].map(h => '<span>' + h + '</span>').join('') + '</div><div class="kg">' + C.join('') + '</div>' +
    '<div class="kl"><span><i style="background:#f6dfa8"></i>Orang cuti</span><span><i style="background:#111"></i>Klinik tutup</span><span><i style="background:#b42318"></i>Cuti umum, perayaan</span><span><i style="background:#3f4fb5"></i>Cuti sekolah</span><span><i style="background:#c79a12"></i>CDO</span></div></div>' +
    '<div class="ks"><div class="card"><h3>' + klHari(klSel) + ', ' + esc(tarikh(klSel)) + '</h3>' + (se.length || g.cuti || g.kerja ? brs('Klinik', se.map(e => '<span class="kn" style="border-left:5px solid ' + (KCOL[e.j] || '#555') + '">' + esc(e.t === e.j ? e.t : e.t + ' · ' + e.j) + '</span>')) + brs('Dr bertugas', (g.dr || []).map(x => nm(x.n))) + brs('Cuti', (g.cuti || []).map(x => nm(x.n + ' · ' + x.j, ' ct'))) + brs('Kerja', (g.kerja || []).map(x => nm(x.n + (x.j ? ' · ' + x.j : '')))) + brs('Off', (g.off || []).map(x => nm(x, ' of'))) : '<div class="muted">Tiada apa-apa ditanda. Roster hari ni belum disusun.</div>') + '</div>' +
    '<div class="card"><h3>Akan datang</h3>' + (dp.length ? dp.slice(0, 12).map((x, i) => '<' + (KL.boleh ? 'button data-ke="' + i + '"' : 'div') + ' class="ke"><i style="background:' + (KCOL[x.j] || '#555') + '"></i><span><b>' + esc(x.t) + '</b><small>' + klJulat(x) + (x.t === x.j ? '' : ' · ' + esc(x.j)) + '</small></span>' + (KL.boleh ? '<u>Ubah</u></button>' : '</div>')).join('') : '<div class="muted">Tiada dalam 4 bulan akan datang.</div>') + '</div></div></div></div>');
  const on = (s, f) => document.querySelectorAll('.kal ' + s).forEach(b => b.onclick = () => f(b));
  on('[data-km]', b => klMove(Number(b.dataset.km))); on('[data-ki]', () => { klSel = KL.hari; V.kalendar.render(KL.hari.slice(0, 7)); }); on('[data-kd]', b => klTekan(b.dataset.kd));
  on('[data-ke]', b => { const x = dp[Number(b.dataset.ke)]; klB = {jenis: x.j, tajuk: x.t === x.j ? '' : x.t, mula: x.a, tamat: x.b, lama: {jenis: x.j, tajuk: x.t, mula: x.a, tamat: x.b}, kabar: false, penuh: true}; klDraw(); window.scrollTo(0, 0); });
  if (KL.boleh) klPasang(on);
}
function klTekan(d) {
  if (!klB) { klSel = d; if (d.slice(0, 7) !== KL.ym) return V.kalendar.render(d.slice(0, 7)); return klDraw(); }
  if (!klB.mula || klB.penuh || d < klB.mula) { klB.mula = d; klB.tamat = d; klB.penuh = false; } else { klB.tamat = d; klB.penuh = true; }   // tekan pertama = mula, kedua = tamat
  klDraw();
}
function klBorang() {
  if (!klB) return '<button class="btn gold kz" data-kn="1">+ Tanda tarikh</button>';
  const J = KJENIS.indexOf(klB.jenis) < 0 ? KJENIS.concat([klB.jenis]) : KJENIS;
  return '<div class="card kf"><h3>' + (klB.lama ? 'Ubah tarikh' : 'Tanda tarikh') + '</h3><div class="pills">' + J.map(j => '<button class="pill dk' + (klB.jenis === j ? ' on' : '') + '" data-kj="' + j + '">' + j + '</button>').join('') + '</div>' +
    '<label class="lb">Nama<input class="in" id="kfT" maxlength="60" placeholder="' + esc({'Klinik tutup': 'cth. Cuti Raya', CDO: 'cth. CDO Sungai Lembing', Mesyuarat: 'cth. Meeting bulanan'}[klB.jenis] || klB.jenis) + '" value="' + esc(klB.tajuk) + '"></label>' +
    '<div class="kr"><label class="lb">Mula<input class="in" type="date" id="kfM" value="' + esc(klB.mula) + '"></label><label class="lb">Tamat<input class="in" type="date" id="kfA" value="' + esc(klB.tamat) + '"></label></div><div class="small">Boleh juga tekan terus pada kalendar: tarikh mula, kemudian tarikh tamat.</div>' +
    (klB.jenis === 'Klinik tutup' ? '<div class="kx">Roster semua orang jadi Tutup pada tarikh ni. Follow up CS pun langkau hari tu.</div>' : '') +
    '<label class="kq"><input type="checkbox" id="kfK"' + (klB.kabar ? ' checked' : '') + '> Beritahu semua orang dalam Updates</label>' +
    '<div class="ka">' + (klB.lama ? '<button class="btn mrh" data-kp="1">Padam</button>' : '') + '<button class="btn ghost" data-kb="1">Batal</button><button class="btn gold" data-ks="1">Simpan</button></div></div>';
}
function klPasang(on) {
  on('[data-kn]', () => { klB = {jenis: 'Klinik tutup', tajuk: '', mula: klSel >= KL.hari ? klSel : '', tamat: klSel >= KL.hari ? klSel : '', lama: null, kabar: true, penuh: true}; klDraw(); }); on('[data-kb]', () => { klB = null; klDraw(); });
  on('[data-kj]', b => { klB.jenis = b.dataset.kj; if (!klB.lama) klB.kabar = ['Klinik tutup', 'CDO', 'Mesyuarat'].indexOf(klB.jenis) >= 0; klDraw(); });
  if (!klB) return;
  $('kfT').oninput = e => { klB.tajuk = e.target.value; }; $('kfK').onchange = e => { klB.kabar = e.target.checked; };
  $('kfM').onchange = e => { klB.mula = e.target.value; if (!klB.tamat || klB.tamat < klB.mula) klB.tamat = klB.mula; klDraw(); }; $('kfA').onchange = e => { klB.tamat = e.target.value; klDraw(); };
  const hantar = async (fn, a, t) => { $('busy').classList.add('on'); try { KL = await psApi('pusat', fn, a); klSel = klB.mula; klB = null; klDraw(); toast(t); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); } };
  on('[data-ks]', () => { if (!klB.mula) return toast('Pilih tarikh', true); hantar('saveKalendar', [{jenis: klB.jenis, tajuk: klB.tajuk.trim(), mula: klB.mula, tamat: klB.tamat}, klB.lama, klB.kabar], 'Disimpan. Semua orang nampak.'); });
  on('[data-kp]', () => { if (confirm('Padam ' + (klB.lama.tajuk) + ' dari kalendar?')) hantar('padamKalendar', [klB.lama], 'Dipadam'); });
}
