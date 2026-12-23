// PROSmile: Kalendar klinik (V33.1). Setiap hari: 3 jalur C (Counter), S (Surgery), L (Lab) ikut roster sebenar.
// Hijau cukup · kuning kurang · merah tak cukup · kelabu lab tutup. PH / SH dari kalendar rasmi Pahang. TUTUP hanya bila owner tanda.
// Tekan tarikh → butiran hari: pergerakan, Counter, Surgery (S1/S2 kiri, Dr dan staf kanan), Lab, amaran ikut jam.
// Owner / Manager: + Rekod pergerakan, Ubah jadual staf hari ni (kalubah.js), + Tanda tarikh (kaltanda.js).
// Data: Pusat 25_Roster.gs (rosterBulan, rosterHari) dan 12_Kalendar.gs (kalendar).
let klDariMg = '';   // tarikh butiran hari yang dibuka dari roster minggu
let KL = null, RB = null, RH = null, klSel = '', klB = null, klMod = '', klG = null, klPk2 = null;   // klPk2 = pilih bulan/tahun {y, tahun}
const klTb = (d, n) => { const p = d.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); };
const klHari = d => ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu'][new Date(d + 'T00:00:00Z').getUTCDay()], klPk = d => Number(d.slice(8)) + ' ' + BULAN[Number(d.slice(5, 7)) - 1].slice(0, 3);
const KST = {g: 'sg', a: 'sa', r: 'sr', x: 'sx'};
V.kalendar = {tab: 'roster', async render(ym) {
  const kb = sessionStorage.getItem('psKlButir'), m = ym || (kb ? kb.slice(0, 7) : '') || (KL && KL.ym) || HOME.date.slice(0, 7);   // psKlButir = dari roster minggu → buka butiran hari tu
  if (!Sess.get().sids.pusat) return page(bar('Kalendar klinik') + '<div class="view"><div class="card">Sambungan ke server Pusat belum ada.<br>Log keluar dan log masuk semula (phone atau laptop).' + (typeof psSebabLogin === 'function' && psSebabLogin('pusat') ? '<div class="small" style="margin-top:8px;color:#b42318">Sebab: ' + esc(psSebabLogin('pusat')) + '</div>' : '') + '</div></div>');
  RB = KL = await psApi('pusat', 'rosterBulan', [m]);
  if (klSel.slice(0, 7) !== KL.ym) klSel = RB.ini.slice(0, 7) === KL.ym ? RB.ini : KL.ym + '-01';
  if (kb && kb.slice(0, 7) === KL.ym) klSel = kb;
  sessionStorage.removeItem('psKlButir'); klDariMg = kb || '';
  klDraw(); klMuatHari(); klPanas(KL.ym);
}};
/** Ambil bulan sebelum dan selepas di belakang tabir, supaya tekan ‹ › keluar terus. */
function klPanas(ym) { setTimeout(() => [-1, 1].forEach(n => { const p = ym.split('-').map(Number); LAJU.ambil('pusat', 'rosterBulan', [new Date(Date.UTC(p[0], p[1] - 1 + n, 1)).toISOString().slice(0, 7)], 6e5).catch(() => {}); }), 400); }
{ const s0 = LAJU.segar; LAJU.segar = (m, a, d) => {
  const di = location.hash.slice(1).split('/')[0] === 'kalendar' && !klMod && !klB;
  if (m === 'pusat' && a === 'kalendar') { if (di && KL && d.ym === KL.ym) { KL = d; klDraw(); } }
  else if (m === 'pusat' && a === 'rosterBulan') { if (di && RB && d.ym === RB.ym) { RB = d; klDraw(); } }
  else if (m === 'pusat' && a === 'rosterHari') { if (di && d.d === klSel) { RH = d; klDraw(); } }
  else if (s0) s0(m, a, d); }; }
async function klMuatHari() { const d = klSel; try { const r = await psApi('pusat', 'rosterHari', [d]); if (d === klSel) { RH = r; klDraw(); } } catch (e) { toast(e.message, true); } }
function klMove(n) { const p = KL.ym.split('-').map(Number); klMod = ''; V.kalendar.render(new Date(Date.UTC(p[0], p[1] - 1 + n, 1)).toISOString().slice(0, 10).slice(0, 7)); }

function klSel1(d) {
  if (klB) return klTekan(d);   // borang tanda tarikh sedang dibuka
  if (RB && RB.boleh && !klMod && klDariMg !== d) return go('calendar/' + d);   // V33.4: owner / Manager → roster minggu (minggu.js). Tarikh dari butang 'Pergerakan / tanda tarikh' kekal di sini.
  klSel = d; klMod = ''; RH = RH && RH.d === d ? RH : null;
  if (d.slice(0, 7) !== KL.ym) return V.kalendar.render(d.slice(0, 7));
  klDraw(); klMuatHari();
}
function klSel0() { return RB ? RB.hari.find(h => h.d === klSel) : null; }

function klBulan() {
  const y = KL.ym.slice(0, 4), mo = Number(KL.ym.slice(5)), C = [];
  for (let i = 0; i < 42; i++) {
    const h = RB.hari[i], d = h.d; if (i === 35 && d.slice(0, 7) !== KL.ym) break;
    const luar = d.slice(0, 7) !== KL.ym, pilih = klB && klB.mula && d >= klB.mula && d <= (klB.tamat || klB.mula);
    const tg = h.tutup ? '<span class="tp">TUTUP</span>' : (h.ph ? '<span class="ph">PH</span>' : '') + (h.sh ? '<span class="sh">SH</span>' : '');
    const draf = !luar && !h.tutup && d >= RB.ini && (!RB.terbitHingga || d > RB.terbitHingga) ? '<span class="df">DRAF</span>' : '';
    const br = h.tutup || luar ? '' : ['C', 'S', 'L'].map(k => '<div><u>' + k + '</u><i class="' + KST[h.st[k]] + '"></i></div>').join('');
    C.push('<button class="kd' + (luar ? ' lr' : '') + (h.m && !h.tutup ? ' mlm' : '') + (RB.boleh && h.fl && !luar && d >= RB.ini ? ' kfl' : '') + (h.tutup ? ' tu' : '') + (d === RB.ini ? ' ini' : '') + (d === klSel && !klB ? ' on' : '') + (pilih ? ' pl' : '') + '" data-kd="' + d + '" aria-label="' + klHari(d) + ' ' + klPk(d) + (h.tutup ? ', klinik tutup' : '') + (h.am ? ', ' + h.am + ' amaran' : '') + '">' +
      '<span class="kn1"><b>' + Number(d.slice(8)) + '</b><i>' + (h.ev ? '⚑' : '') + (!luar && !h.tutup && RB.terbitHingga && d <= RB.terbitHingga ? '<em class="ktb">✓</em>' : '') + '</i></span><span class="ktg">' + tg + draf + '</span><span class="kbr">' + br + '</span></button>');
  }
  if (klPk2) return klPilihHtml(Number(y), mo);
  return '<div class="card kc"><div class="kh"><button data-km="-1" aria-label="Bulan sebelum">‹</button><b><button class="kpt" data-kpk="1" aria-label="Pilih bulan dan tahun">' + BULAN[mo - 1] + ' ' + y + ' ▾</button></b>' + (RB.ini.slice(0, 7) !== KL.ym ? '<button class="kt" data-ki="1">Hari ni</button>' : '') + '<button data-km="1" aria-label="Bulan seterusnya">›</button></div>' +
    '<div class="kg kg0">' + ['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'].map(h => '<span>' + h + '</span>').join('') + '</div><div class="kg">' + C.join('') + '</div>' +
    '<div class="kl2">' + (RB.boleh ? '<div><span class="kmlm"></span>buka malam · <b style="color:#1f8a4c">✓</b> roster dah terbit · <span class="kfl0"></span>tak cukup orang · tekan tarikh = roster minggu</div>' : '') + '<div><b>C</b> Counter · <b>S</b> Surgery · <b>L</b> Lab</div><div>Hijau cukup orang · Kuning kurang · Merah tak cukup · Kelabu lab tutup</div>' +
    '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span class="ktg"><span class="ph">PH</span></span>cuti umum<span class="ktg"><span class="sh">SH</span></span>cuti sekolah<span style="color:#3a55b4">⚑ event</span><span><span style="display:inline-block;width:10px;height:10px;background:#2b2b2b;border-radius:2px;vertical-align:-1px"></span> klinik tutup</span><span class="ktg"><span class="df">DRAF</span></span>roster belum terbit</div></div></div>';
}

/** Butiran satu hari. */
function klButir() {
  const x = RH, h = klSel0() || {st: {}};
  const drafN = x && x.draf && klSel >= RB.ini ? '<div class="am a" style="margin-top:8px">Roster minggu ni belum terbit. Boleh berubah.</div>' : '';
  const kepala = '<div class="khd"><h3>' + klHari(klSel) + ', ' + esc(tarikh(klSel)) + '</h3><div class="tg">' + (x && x.tutup ? '<span class="tp">Klinik tutup</span>' : '') + (x && x.ph ? '<span>PH · ' + esc(x.phNama || 'cuti umum') + '</span>' : '') + (x && x.sh ? '<span class="sh">SH · cuti sekolah</span>' : '') + (x ? x.ev.map(e => '<span class="ev">⚑ ' + esc(e) + '</span>').join('') : '') + '</div></div>' + drafN;
  if (!x) return '<div class="card">' + kepala + '<div class="muted" style="margin-top:8px">Memuat roster…</div></div>';
  const orang = x.org, kerja = t => orang.filter(o => o.st === 'Kerja' && o.win !== 'dr' && (t === 'S' ? /^S/.test(o.t) : o.t === t));
  const warna = o => o.st !== 'Kerja' ? (o.st === 'Cuti' ? '#c9372c' : '#bdbdbd') : o.gerak.length ? '#f2b705' : '#1f8a4c';
  const baris = (o, lain) => '<' + (x.boleh ? 'button data-ku="' + esc(o.e) + '"' : 'div') + ' class="or' + (o.saya ? ' me' : '') + '"><i style="background:' + warna(o) + '"></i><span><b>' + esc(o.n) + '</b><small>' +
    esc(o.st === 'Kerja' ? o.masa : o.st === 'Cuti' ? o.jenis || 'Cuti' : o.st === 'Tutup' ? 'Klinik tutup' : 'RD') + (o.gerak.length ? ' · ' + o.gerak.map(g => g.j.toLowerCase() + ' ' + g.masa).join(', ') : '') + (lain || '') + '</small>' + (o.cover ? '<em>' + esc(o.cover) + '</em>' : '') + '</span>' + (x.boleh ? '<small>Ubah ›</small>' : '') + '</' + (x.boleh ? 'button' : 'div') + '>';
  const am = x.amaran.length ? '<div class="am ' + (['C', 'S', 'L'].some(k => x.st[k] === 'r') ? 'r' : 'a') + '">' + x.amaran.map(a => '<div>' + esc(a) + '</div>').join('') + '</div>' : '';
  const K = x.kira, chip = (k, t) => '<span class="' + ({g: 'g', a: 'a', r: 'r', x: 'x'}[x.st[k]] || 'g') + '">' + t + '</span>';
  const ringkas = x.tutup ? '' : '<div class="kp">' + chip('C', 'Counter ' + K.C.pagi + ' pagi · ' + K.C.petang + ' petang') + chip('S', 'Surgery ' + K.S.staf + ' staf / ' + K.S.dr + ' Dr') + chip('L', K.L.tutup ? 'Lab tutup' : 'Lab ' + K.L.n + '/' + K.L.min) + '</div>';
  const gerak = x.gerak.length ? '<div class="card"><div class="sx2"><b>PERGERAKAN HARI NI</b></div>' + x.gerak.map(g => '<div class="gk"><b>' + esc(g.masa) + '</b><div><span style="font-weight:700">' + esc(g.n) + '</span> · ' + esc(g.j) + '<small>' + esc([g.sebab, g.tin ? 'pergi terus, tanpa clock in' : '', g.tout ? 'balik terus, tanpa clock out' : ''].filter(Boolean).join(' · ')) + '</small></div><span class="st ' + esc(g.st) + '">' + esc(g.st) + '</span></div>').join('') + '</div>' : '';
  const C = kerja('C'), M = orang.filter(o => o.st === 'Kerja' && o.t === 'M'), L = kerja('L'), tak = orang.filter(o => o.st !== 'Kerja' && o.st !== 'Tutup');
  const surg = x.surg.map(s => '<div class="sr2' + (s.tiadaDr ? ' td' : '') + '"><div class="sk"><b>' + esc(s.k) + '</b><small>' + esc(s.masa || '') + '</small></div><div class="sp">' +
    (s.dr.length ? s.dr.map(n => '<span class="dn">' + esc(n) + '</span>').join('') : '<span class="kosong">Tiada Dr</span>') +
    (s.staf.length ? s.staf.map(n => '<span class="sn">' + esc(n) + '</span>').join('') : s.dr.length ? '<span class="kosong">Tiada staf</span>' : '') + (s.nota ? '<small>' + esc(s.nota) + '</small>' : '') + '</div></div>').join('');
  const butang = x.boleh ? '<div class="card kbt"><div class="sx2"><b>OWNER / MANAGER</b></div><button class="btn gold" data-kg="1">+ Rekod pergerakan</button><button class="btn" data-kub="1">Ubah jadual staf hari ni</button><button class="btn ghost" data-kn="1">+ Tanda tarikh (tutup, PH, event)</button></div>'
    : x.tutup ? '' : '<div class="card kbt"><button class="btn" data-kg="1">+ Rekod pergerakan saya</button><button class="btn ghost" onclick="go(\'cuti\')">Mohon cuti / MC</button></div>';
  if (x.tutup) return '<div class="card">' + kepala + '<div class="muted" style="margin-top:8px">Klinik tutup. Semua orang tak bekerja.</div></div>' + butang;
  return '<div class="card">' + kepala + (am || ringkas ? '<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">' + am + ringkas + '</div>' : '') + '</div>' + gerak +
    '<div class="card"><div class="sx2"><b>COUNTER</b><small>Pagi ' + K.C.pagi + ' · Petang ' + K.C.petang + '</small></div>' + (C.length ? C.map(o => baris(o)).join('') : '<div class="muted">Tiada staf counter.</div>') + M.map(o => baris(o, ' · Manager')).join('') + '</div>' +
    '<div class="card"><div class="sx2"><b>SURGERY</b><small>' + K.S.dr + ' Dr · ' + K.S.staf + ' staf</small></div>' + (surg || '<div class="muted">Tiada Dr bertugas.</div>') + '<div class="small" style="margin-top:6px">Kiri: surgery dan masa. Kanan: Dr (biru) dan staf (hijau). 1 Dr perlu 1 staf.</div>' + (x.boleh ? kerja('S').map(o => baris(o, ' · ' + o.tn)).join('') + orang.filter(o => o.win === 'dr' && o.st === 'Kerja').map(o => baris(o, ' · ' + (o.tn || 'Dr'))).join('') : '') + '</div>' +
    '<div class="card"><div class="sx2"><b>LAB</b><small>' + (K.L.tutup ? 'Tutup' : K.L.n + ' / ' + K.L.min) + '</small></div>' + (L.length ? L.map(o => baris(o)).join('') : '<div class="muted">' + (K.L.tutup ? 'Lab tutup hari ni.' : 'Tiada staf lab.') + '</div>') + '</div>' +
    (tak.length ? '<div class="card"><div class="sx2"><b>TAK BEKERJA</b><small>' + tak.length + ' orang</small></div>' + tak.map(o => baris(o)).join('') + '</div>' : '') +
    '<div class="lgd"><span><i style="background:#1f8a4c"></i>kerja</span><span><i style="background:#f2b705"></i>keluar (Pergerakan)</span><span><i style="background:#bdbdbd"></i>RD</span><span><i style="background:#c9372c"></i>cuti</span></div>' + butang;
}

function klDraw() {
  if (location.hash.slice(1).split('/')[0] !== 'kalendar' || !KL || !RB) return;
  const kanan = klMod === 'ubah' ? klUbahHtml() : klMod === 'gerak' ? gkBorang(klG, RH && RH.boleh ? KL_ORANG() : null, 'Rekod pergerakan') : klButir();
  page(bar('Kalendar klinik', 'Siapa bertugas setiap hari') + '<div class="view kal">' + (KL.boleh && klB ? klBorang() : '') + '<div class="kw">' + klBulan() + '<div class="ks">' + kanan + '</div></div>' + (KL.boleh && !klB ? klAkanDatang() : '') + '</div>');
  const on = (s, f) => document.querySelectorAll('.kal ' + s).forEach(b => b.onclick = () => f(b));
  on('[data-km]', b => klMove(Number(b.dataset.km))); on('[data-kpk]', () => { klPk2 = {y: Number(KL.ym.slice(0, 4)), tahun: false}; klDraw(); });
  on('[data-kpy]', b => { klPk2.y += Number(b.dataset.kpy); klDraw(); }); on('[data-kpt]', () => { klPk2.tahun = !klPk2.tahun; klDraw(); });
  on('[data-kpa]', b => { klPk2.y = Number(b.dataset.kpa); klPk2.tahun = false; klDraw(); }); on('[data-kpx]', () => { klPk2 = null; klDraw(); });
  on('[data-kpm]', b => { const m = klPk2.y + '-' + b.dataset.kpm; klPk2 = null; klMod = ''; klSel = m === RB.ini.slice(0, 7) ? RB.ini : m + '-01'; V.kalendar.render(m); }); on('[data-ki]', () => { klSel = RB.ini; klMod = ''; V.kalendar.render(RB.ini.slice(0, 7)); }); on('[data-kd]', b => klSel1(b.dataset.kd));
  on('[data-kg]', () => { klB = null; klG = {tarikh: klSel, email: '', jenis: 'Kerja luar', dari: '', hingga: '', sebab: '', tin: false, tout: false, amaran: null}; klMod = 'gerak'; klDraw(); klAtas(); });
  on('[data-kub]', () => { klUbahBuka(''); });
  on('[data-ku]', b => { klUbahBuka(b.dataset.ku); });
  if (klMod === 'gerak') gkPasang(klG, klDraw, () => { klMod = ''; RH = null; klDraw(); klMuatHari(); psApi('pusat', 'rosterBulan', [KL.ym]).then(r => { RB = KL = r; klDraw(); }).catch(() => {}); }, () => { klMod = ''; klDraw(); });
  if (klMod === 'ubah') klUbahPasang();
  if (KL.boleh) klPasang(on);
}
const KL_ORANG = () => RH.org.filter(o => o.e).map(o => ({email: o.e, nama: o.n}));
function klAtas() { const k = document.querySelector('.ks'); if (k && window.innerWidth < 1000) k.scrollIntoView({behavior: 'smooth', block: 'start'}); }

/** Pilih bulan dan tahun (macam Google Calendar): tekan tahun untuk tukar tahun. */
function klPilihHtml(y0, m0) {
  const P = klPk2, ini = RB.ini;
  if (P.tahun) { const t0 = Number(ini.slice(0, 4)); return '<div class="card kc kpp"><div class="kh"><b>Pilih tahun</b><button data-kpx="1" aria-label="Tutup">✕</button></div><div class="kpg">' + [t0 - 1, t0, t0 + 1, t0 + 2].map(t => '<button data-kpa="' + t + '" class="' + (t === P.y ? 'on' : '') + (t === t0 ? ' ini' : '') + '">' + t + '</button>').join('') + '</div></div>'; }
  return '<div class="card kc kpp"><div class="kh"><button data-kpy="-1" aria-label="Tahun sebelum">‹</button><b><button class="kpt" data-kpt="1">' + P.y + ' ▾</button></b><button data-kpy="1" aria-label="Tahun seterusnya">›</button><button data-kpx="1" aria-label="Tutup">✕</button></div>' +
    '<div class="kpg">' + BULAN.map((b, i) => { const m = String(i + 1).padStart(2, '0'); return '<button data-kpm="' + m + '" class="' + (P.y === y0 && i + 1 === m0 ? 'on' : '') + (P.y + '-' + m === ini.slice(0, 7) ? ' ini' : '') + '">' + b.slice(0, 3) + '</button>'; }).join('') + '</div>' +
    '<div class="small">Tekan tahun untuk pilih tahun lain.</div></div>';
}
