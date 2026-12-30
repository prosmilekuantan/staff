// Admin › Kalendar klinik: grid seminggu. Toggle klinik buka/tutup ikut hari, masa kerja (preset / manual), daily task ikut priority (assign bawah nama),
// Tutup minggu (grid kelabu, tak boleh edit) → Publish (satu butang; semua staf & Dr dapat updates). Lepas publish staf cuma boleh mohon tukar off.
const AK2 = {isnin: '', z: null, ps: '', pop: null};
const akIsnin = d => { const x = new Date(d + 'T00:00:00Z'), dow = (x.getUTCDay() + 6) % 7; return new Date(x.getTime() - dow * 864e5).toISOString().slice(0, 10); };
const akTambah = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
AV2.kalendar = async function () { if (!AK2.isnin) AK2.isnin = akTambah(akIsnin(admKini()), 7); AK2.z = await api('admMingguInfo', AK2.isnin); akLukis(); };
function akOrang(m) {   // semua orang dalam minggu ni (union semua hari)
  const P = {}, L = [];
  m.hari.forEach(h => (h.org || []).forEach(o => { if (!P[o.e]) { P[o.e] = {e: o.e, n: o.n, win: o.win, t: '', tg: {}}; L.push(P[o.e]); } const p = P[o.e]; if (o.t && !p.t) p.t = o.t; if (o.tugas) p.tg[o.tugas] = (p.tg[o.tugas] || 0) + 1; }));
  L.forEach(p => { p.tugas = Object.keys(p.tg).sort((a, b) => p.tg[b] - p.tg[a])[0] || ''; });
  return L.sort((a, b) => (a.win === 'dr' ? 0 : a.win === 'manager' ? 1 : 2) - (b.win === 'dr' ? 0 : b.win === 'manager' ? 1 : 2) || a.n.localeCompare(b.n));
}
function akLukis() {
  const z = AK2.z, m = z.minggu, kunci = z.tutup || z.terbit, O = akOrang(m), D = m.hari;
  const pegang = O.map(p => p.tugas).filter(Boolean), kotak = (m.tugas || []).filter(t => pegang.indexOf(t.t) < 0);
  const sel = (p, h) => { if (h.tutup) return {t: '—', c: 'tt'}; const o = (h.org || []).find(x => x.e === p.e); if (!o) return {t: '', c: 'tt'}; if (o.st === 'Cuti') return {t: o.jenis || 'Cuti', c: 'cu'}; if (o.st !== 'Kerja') return {t: 'Off', c: 'off'}; return {t: (o.masa || '').replace('-', '\n'), c: 'on'}; };
  const jum = D.map(h => h.tutup ? 'Tutup' : (h.org || []).filter(o => o.st === 'Kerja').length + ' org');
  const st = z.terbit ? ['✓ Published', 'ok', 'Semua staf & Dr dah dapat updates. Staf cuma boleh mohon tukar off.'] : z.tutup ? ['🔒 Minggu ditutup', '', 'Langkah 2: tekan Publish'] : ['Draf', 'dark', 'Langkah 1: susun masa & daily task, kemudian Tutup minggu'];
  const pop = AK2.pop && O.find(p => p.e === AK2.pop.e), ph = pop && D.find(h => h.d === AK2.pop.d);
  page('<div class="view ad">' + admKp('Kalendar klinik', 'Minggu ' + z.n + ' · ' + admTk(z.isnin) + ' – ' + admTk(akTambah(z.isnin, 6)), '<div class="row" style="gap:6px"><button class="btn sm ghost" data-w="-7">‹</button><button class="btn sm ghost" data-w="0">Minggu depan</button><button class="btn sm ghost" data-w="7">›</button></div>') +
    '<div class="row" style="gap:8px;margin-bottom:10px"><span class="chip ' + st[1] + '">' + st[0] + '</span><span class="small" style="flex:1">' + st[2] + '</span>' +
    (kunci ? '' : '<button class="btn sm ghost" data-loc>+ Dr locum / staf sementara</button>') +
    '<button class="btn sm' + (z.tutup ? ' ghost' : '') + '" data-tutup' + (z.terbit ? ' disabled' : '') + '>' + (z.terbit ? '🔒 Ditutup' : z.tutup ? 'Buka semula' : 'Tutup minggu') + '</button>' +
    '<button class="btn sm gold" data-pub' + (!z.tutup || z.terbit ? ' disabled' : '') + '>' + (z.terbit ? '✓ Published' : 'Publish') + '</button>' + (z.akhir ? '<button class="btn sm ghost" data-unpub>↩ Tarik balik publish</button>' : '') + '</div>' +
    akHA(z, D) +
    '<div class="akg2"><section class="card"><div class="akgr hd"><span>Staf / Dr · daily task</span>' + D.map(h => '<span>' + esc(h.hari.slice(0, 3) + ' ' + Number(h.d.slice(8))) + '<small>' + esc(h.tutup ? 'Klinik tutup' : h.ph ? (h.phNama || 'Cuti umum') : '') + '</small>' + ((z.hariAdmin || []).some(x => x.tarikh === h.d) ? '<small style="color:#7c3aed;font-weight:800">🗂 Admin day</small>' : '') + '</span>').join('') + '</div>' +
    '<div class="akgr"><span class="small"><b>Klinik buka?</b></span>' + D.map(h => '<span><button class="tg' + (h.tutup ? '' : ' on') + '" data-buka="' + h.d + '"' + (kunci ? ' disabled' : '') + ' aria-label="Klinik buka ' + h.d + '"><i></i></button></span>').join('') + '</div>' +
    O.map(p => '<div class="akgr' + (AK2.ps === p.e ? ' pil' : '') + '"><span><button class="lnk akn" data-ps="' + esc(p.e) + '"><b>' + esc(p.n) + '</b></button>' + (p.win === 'dr' ? '' : '<span class="aktg">' + (p.tugas ? '<button data-buang="' + esc(p.e) + '">' + esc(p.tugas.replace(' | ', ' · ')) + ' ✕</button>' : (kunci ? '' : '<button class="kos" data-ps="' + esc(p.e) + '">' + (AK2.ps === p.e ? '← pilih task di kanan' : '+ task') + '</button>')) + '</span>') + '</span>' +
      D.map(h => { const c = sel(p, h); return '<span><button class="akc ' + (kunci ? 'kn ' : '') + c.c + (AK2.pop && AK2.pop.e === p.e && AK2.pop.d === h.d ? ' on' : '') + '" data-e="' + esc(p.e) + '" data-d="' + h.d + '">' + esc(c.t) + '</button></span>'; }).join('') + '</div>').join('') +
    '<div class="akgr ft"><span>Bertugas</span>' + jum.map(j => '<span>' + j + '</span>').join('') + '</div>' +
    (pop ? '<div class="akpop"><b>' + esc(pop.n + ' · ' + ph.hari + ' ' + admTk(ph.d)) + '</b><div class="row" style="gap:6px;flex-wrap:wrap">' + (z.preset || []).map(x => '<button class="btn sm ghost" data-set="' + esc(x) + '">' + esc(x.replace('-', '–')) + '</button>').join('') + '<button class="btn sm ghost" data-set="off">Off</button></div>' +
      '<div class="row" style="gap:6px">Manual: <input class="in" id="akM1" placeholder="10.00" style="width:80px"> – <input class="in" id="akM2" placeholder="7.00" style="width:80px"><button class="btn sm" data-man>Simpan</button><button class="lnk" data-px>Batal</button></div></div>' : '') +
    '<div class="small">' + (kunci ? 'Minggu dah ditutup: grid kelabu dan tak boleh edit.' : 'Tekan kotak hari untuk set masa (preset atau manual). Tekan nama staf, kemudian pilih task di kanan.') + '</div></section>' +
    '<div><section class="card"><h3>Daily task · ikut priority</h3><div class="small">' + (AK2.ps ? 'Tekan task untuk ' + esc((O.find(p => p.e === AK2.ps) || {}).n || '') : 'Pilih nama staf dulu, kemudian tekan task. Task yang dah diagih hilang dari kotak.') + '</div>' +
      (kotak.length ? kotak.map(t => { const i = m.tugas.indexOf(t) + 1; return '<button class="aktk" data-tk="' + esc(t.t) + '"><span style="background:' + (i <= 2 ? '#dc2626' : i <= 5 ? '#f59e0b' : '#9ca3af') + '">' + i + '</span>' + esc(t.t.replace(' | ', ' · ')) + (t.u === 'Lab' ? ' <small>(Lab)</small>' : '') + '</button>'; }).join('') : '<div class="chip ok">✓ Semua daily task dah diagih</div>') + '</section>' +
      '<section class="card"><h3>Perlu tengok</h3>' + (D.map(h => (h.flag || []).map(f => '<div class="adw">' + esc(h.hari.slice(0, 3) + ' ' + Number(h.d.slice(8)) + ': ' + f) + '</div>').join('')).join('') || '<div class="chip ok">✓ Tiada masalah</div>') + '</section></div></div></div>');
  admOn('[data-w]', b => { const n = Number(b.dataset.w); AK2.isnin = n ? akTambah(AK2.isnin, n) : akTambah(akIsnin(admKini()), 7); AK2.pop = null; AK2.ps = ''; AV2.kalendar(); });
  const jangan = () => { toast(z.terbit ? 'Dah publish. Staf cuma boleh mohon tukar off.' : 'Minggu dah ditutup. Tekan Buka semula untuk edit.', true); };
  admOn('[data-ps]', b => { if (kunci) return jangan(); AK2.ps = AK2.ps === b.dataset.ps ? '' : b.dataset.ps; akLukis(); });
  admOn('[data-tk]', async b => { if (kunci) return jangan(); if (!AK2.ps) return toast('Pilih nama staf dulu', true); AK2.z = await api('admTugasMinggu', {isnin: z.isnin, email: AK2.ps, tugas: b.dataset.tk}); AK2.ps = ''; akLukis(); });
  admOn('[data-buang]', async b => { if (kunci) return jangan(); AK2.z = await api('admTugasMinggu', {isnin: z.isnin, email: b.dataset.buang, tugas: ''}); akLukis(); });
  admOn('[data-buka]', async b => { const d = b.dataset.buka, h = D.find(x => x.d === d), o = {jenis: 'Klinik tutup', tajuk: 'Klinik tutup', mula: d, tamat: d};
    if (h.tutup) await api('padamKalendar', o); else await api('saveKalendar', o, null, true); AK2.z = await api('admMingguInfo', z.isnin); akLukis(); toast(h.hari + ' ' + admTk(d) + ': ' + (h.tutup ? 'klinik buka' : 'klinik tutup')); });
  admOn('.akc', b => { if (kunci) return jangan(); const h = D.find(x => x.d === b.dataset.d), o = (h.org || []).find(x => x.e === b.dataset.e);
    if (h.tutup) return toast('Klinik tutup hari ni. On semula di atas.', true); if (o && o.st === 'Cuti') return toast('Cuti diluluskan owner: tak boleh ubah di sini', true); AK2.pop = {e: b.dataset.e, d: b.dataset.d}; akLukis(); });
  admOn('[data-px]', () => { AK2.pop = null; akLukis(); });
  const simpan = async masa => { const p = O.find(x => x.e === AK2.pop.e), t = p.t || (p.win === 'dr' ? (m.surg[0] || 'S1') : p.win === 'manager' ? 'M' : 'C');
    const r = await api('rosterUbahHari', {tarikh: AK2.pop.d, orang: [masa === 'off' ? {email: p.e, kerja: false} : {email: p.e, kerja: true, tempat: t, masa: masa}]}); AK2.z.minggu = r; AK2.pop = null; akLukis(); };
  admOn('[data-set]', b => simpan(b.dataset.set));
  admOn('[data-man]', () => { const a = $('akM1').value.trim(), c = $('akM2').value.trim(); if (!a || !c) return toast('Isi masa mula dan tamat', true); simpan(a + '-' + c); });
  admOn('[data-tutup]', async () => { if (!z.tutup && kotak.length && !confirm(kotak.length + ' daily task belum diagih. Teruskan tutup minggu?')) return; AK2.z = await api('admTutup', z.isnin, !z.tutup); AK2.ps = ''; AK2.pop = null; akLukis(); toast(AK2.z.tutup ? 'Minggu ditutup. Semak sekali lagi, kemudian Publish.' : 'Minggu dibuka semula'); });
  admOn('[data-ha]', async b => { if (!confirm('Set Admin day Dr Asyraf pada ' + admTk(b.dataset.ha) + '?\n\nOwner akan dapat noti. Kosongkan hari tu dari patient.')) return; await api('adminDaySet', b.dataset.ha); AK2.z = await api('admMingguInfo', z.isnin); toast('Admin day diset'); akLukis(); });
  admOn('[data-unpub]', async () => { if (!confirm('Tarik balik publish Minggu ' + z.n + '?\n\nSemua staf & Dr dapat updates bahawa roster sedang dikemas kini. Minggu jadi 🔒 Ditutup: tekan Buka semula untuk edit, kemudian Publish semula.')) return; AK2.z = await api('admBatalTerbit', z.isnin); toast('Publish ditarik balik · tekan Buka semula untuk edit'); akLukis(); });
  admOn('[data-pub]', async () => { if (!confirm('Publish roster Minggu ' + z.n + '? Semua staf & Dr dapat updates.')) return; await api('rosterTerbitMinggu', z.isnin); AK2.z = await api('admMingguInfo', z.isnin); akLukis(); toast('Published. Setiap staf & Dr dapat updates.'); });
  admOn('[data-loc]', async () => { const n = prompt('Nama Dr locum / staf sementara:'); if (!n) return; const dr = confirm('Dr? (OK = Dr, Cancel = staf)'); await api('locumTambah', {nama: n, win: dr ? 'dr' : 'staf'}); AK2.z = await api('admMingguInfo', z.isnin); akLukis(); toast(n + ' ditambah. Set masa dalam grid.'); });
}

// V129: Admin day owner — sebulan sekali, antara 28hb dan 7hb bulan depan (gaji, invoice, resit). Wajib sebelum Tutup minggu.
function akHA(z, D) {
  return (z.hariAdmin || []).map(x => {
    const pilih = D.filter(h => !h.tutup && h.d >= x.mula && h.d <= x.akhir);
    return '<div class="card" style="border:2px solid ' + (x.tarikh ? '#ddd6fe' : '#f59e0b') + ';background:' + (x.tarikh ? '#faf5ff' : '#fffbeb') + ';margin-bottom:10px">' +
      '<b>🗂 Admin day Dr Asyraf · gaji ' + esc(x.k) + '</b> <span class="small">(antara ' + admTk(x.mula) + ' dan ' + admTk(x.akhir) + ' · cadangan 31hb / 1hb)</span>' +
      (x.tarikh ? '<div style="margin-top:6px">✓ <b>' + admTk(x.tarikh) + '</b> · semak gaji & OT, bayar gaji, invoice, upload resit</div>' : '<div class="small" style="color:#92400e;margin-top:4px">Belum set. Minggu ni tak boleh ditutup selagi Admin day belum dipilih.</div>') +
      (pilih.length ? '<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">' + pilih.map(h => '<button class="btn sm' + (h.d === x.tarikh ? ' gold' : ' ghost') + '" data-ha="' + h.d + '">' + esc(h.hari.slice(0, 3) + ' ' + Number(h.d.slice(8)) + '/' + Number(h.d.slice(5, 7))) + '</button>').join('') + '</div>' : '') + '</div>';
  }).join('');
}
