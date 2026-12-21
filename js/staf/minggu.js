// PROSmile: Roster minggu (V33.5). Dalam Calendar (calendar.js) ia dilukis dalam #mgBox di bawah kalendar bulan.
// Asal: Buka dari Kalendar klinik → tekan tarikh (owner / Manager).
// Isnin–Ahad ke kanan. S1 / S2 / S3 (Dr atas, assistant bawah), Counter, Lab, Tak kerja ke bawah.
// Column biru = buka malam. Merah = ada Dr tiada assistant / tiada orang. Kuning = assistant tanpa Dr. (OT) = counter stay sampai malam.
// Tekan tarikh di header → menu Ubah hari tu: pilih staf dulu, lepas tu pilih masa. Simpan = tarikh tu sahaja (corak asal tak berubah).
// Data: Pusat 30_Minggu.gs (rosterMinggu, rosterUbahHari), 28_Terbit.gs (rosterTerbit).
let MG = null, mgSel = '', mgEd = null;   // mgEd = baris menu Ubah [{k, peranan, e, mula, tamat, tugas: [], rehat}]
const mgDiKc = () => location.hash.slice(1).split('/')[0] === 'calendar' && !!$('mgBox');   // dalam page Calendar?
const MG_REHAT = ['', '12.00pm', '12.30pm', '1.00pm', '1.30pm', '2.00pm', '2.30pm', '3.00pm', 'Fleksibel'];
const MG_HARI = ['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'];
const mgPendek = n => { const s = String(n || '').replace(/^dr\.?\s+/i, '').trim(); return s.split(/\s+/)[0] || s; };
/** '9.45-6.45' → [585, 1125] (jam 1–7 tanpa am/pm dikira petang, sama macam server). */
function mgMin(s) {
  const p = String(s || '').split(/\s*[-–]\s*/); if (p.length !== 2) return null;
  const m = x => { const r = String(x).match(/^(\d{1,2})(?:[.:](\d{2}))?$/); if (!r) return null; let h = Number(r[1]); if (h >= 1 && h <= 7) h += 12; return h * 60 + Number(r[2] || 0); };
  const a = m(p[0]); let b = m(p[1]); if (a === null || b === null) return null; if (b <= a) b += 720; return [a, b];
}
const mgJam = n => String(Math.floor(n / 60)).padStart(2, '0') + '.' + String(n % 60).padStart(2, '0');   // 600 → '10.00'
const mgJamTeks = n => mgJam(n).replace('.', '');                                                         // 600 → '1000'
const MG_MASA = (() => { const L = []; for (let m = 8 * 60; m <= 22 * 60; m += 15) L.push(m); return L; })();

V.minggu = {tab: 'roster', async render() {
  const d = (location.hash.slice(1).split('/')[1] || mgSel || HOME.date);
  if (!Sess.get().sids.pusat) return page(bar('Roster minggu') + '<div class="view"><div class="card">Log keluar dan log masuk semula untuk buka roster.</div></div>');
  if (!MG || d < MG.mula || d > klTb(MG.mula, 6)) { page(bar('Roster minggu') + '<div class="view"><div class="card muted">Memuat roster…</div></div>'); MG = await psApi('pusat', 'rosterMinggu', [d]); }
  mgSel = d >= MG.mula && d <= klTb(MG.mula, 6) ? d : MG.mula; mgEd = null; mgDraw();
  if (MG.boleh) psApi('pusat', 'rosterTerbitInfo', []).then(r => { TB = r; if (!mgEd) mgDraw(); }).catch(() => {});
}};
{ const s0 = LAJU.segar; LAJU.segar = (m, a, d) => { if (m === 'pusat' && a === 'rosterMinggu' && ['minggu', 'calendar'].indexOf(location.hash.slice(1).split('/')[0]) >= 0 && MG && d.mula === MG.mula && !mgEd) { MG = d; mgDraw(); } else if (s0) s0(m, a, d); }; }

function mgPindah(n) { if (mgDiKc()) return kcMinggu(n); const d = klTb(MG.mula, 7 * n); MG = null; go('minggu/' + d); }
function mgHari(d) { return MG.hari.find(h => h.d === d); }

function mgTable() {
  const H = MG.hari, S = MG.surg, baris = S.concat(['C', 'L']).concat(H.some(h => h.slot && h.slot.M && h.slot.M.length) ? ['M'] : []), nm = {C: 'C', L: 'Lab', M: 'Mgr'};
  const tutup = h => h.draf || h.tutup, nBaris = baris.length + 1;
  const th = '<tr><th class="k0"></th>' + H.map((h, i) => {
    const lbl = h.draf ? '' : (h.ph ? '<i>PH</i>' : h.sh ? '<i class="sh">SH</i>' : h.ev && h.ev.length ? '<i class="ev">⚑</i>' : '<i></i>');
    const bt = MG.boleh && !h.tutup ? ' data-md="' + h.d + '"' : '';
    return '<th class="' + (h.malam ? 'mlm ' : '') + (h.d === mgSel && MG.boleh ? 'on ' : '') + (h.d === MG.ini ? 'ini ' : '') + (bt ? 'bt' : '') + '"' + bt + '>' + MG_HARI[i] + '<b>' + Number(h.d.slice(8)) + (h.terbit ? '<em>✓</em>' : '') + '</b>' + lbl + '</th>';
  }).join('') + '</tr>';
  const sel = (h, t) => {
    const L = (h.slot[t] || []), dr = L.filter(o => o.win === 'dr'), st = L.filter(o => o.win !== 'dr'), fl = h.flag || [];
    const nama = o => esc(mgPendek(o.n)) + (o.ot ? ' <span class="ot">(OT)</span>' : '');
    if (/^S/.test(t)) {
      if (!dr.length && !st.length) return '<td class="no' + (h.malam ? ' mlm' : '') + '">–</td>';
      const k = dr.length && !st.length ? ' mr' : !dr.length ? ' km' : '';
      return '<td' + (h.malam ? ' class="mlm"' : '') + '><div class="c' + k + '"><div class="a' + (dr.length ? '' : ' x') + '">' + (dr.length ? dr.map(nama).join('<br>') : 'tiada Dr') + '</div><div class="b' + (st.length ? '' : ' x') + '">' + (st.length ? st.map(nama).join('<br>') : 'tiada') + '</div></div></td>';
    }
    const merah = (t === 'C' && fl.some(f => /^Counter/.test(f))) || (t === 'L' && fl.some(f => /^Lab/.test(f)));
    if (!L.length) return '<td class="' + (merah ? '' : 'no') + (h.malam ? ' mlm' : '') + '">' + (merah ? '<div class="c mr"><div class="a x">tiada</div></div>' : '–') + '</td>';
    return '<td' + (h.malam ? ' class="mlm"' : '') + '><div class="c"><div class="a">' + L.map(nama).join('<br>') + '</div></div></td>';
  };
  const rows = baris.map((t, r) => '<tr><td class="k">' + (nm[t] || t) + '</td>' + H.map(h => tutup(h) ? (r === 0 ? '<td class="phc" rowspan="' + nBaris + '">' + (h.draf ? 'Belum terbit' : 'Tutup' + (h.phNama ? '<br>' + esc(h.phNama) : '')) + '</td>' : '') : sel(h, t)).join('') + '</tr>').join('');
  const off = '<tr class="off"><td class="k">Off</td>' + H.map(h => tutup(h) ? '' : '<td' + (h.malam ? ' class="mlm"' : '') + '>' + (h.off.length ? h.off.map(o => '<span' + (o.sebab !== 'RD' ? ' class="mc"' : '') + '>' + esc(mgPendek(o.n)) + ' ' + esc(o.sebab) + '</span>').join('<br>') : '–') + '</td>').join('') + '</tr>';
  return '<div class="mgw"><table class="mgt">' + th + rows + off + '</table></div>';
}

function mgDraw() {
  const kc = mgDiKc(); if (!kc && location.hash.slice(1).split('/')[0] !== 'minggu') return;
  const H = MG.hari, ahad = klTb(MG.mula, 6), pk = d => Number(d.slice(8)) + '/' + Number(d.slice(5, 7));
  const draf = H.some(h => !h.terbit && !h.tutup && h.d >= MG.ini);
  const fl = MG.boleh ? H.filter(h => h.flag && h.flag.length && h.d >= MG.ini).flatMap(h => h.flag.map(f => '<div>' + MG_HARI[H.indexOf(h)] + ' ' + pk(h.d) + ' · <b>' + esc(f.split(' ')[0]) + '</b> ' + esc(f.split(' ').slice(1).join(' ')) + '</div>')) : [];
  const nav = '<div class="mgn"><button data-mp="-1" aria-label="Minggu sebelum">‹</button><div><b>' + pk(MG.mula) + ' – ' + pk(ahad) + '</b><small>' + (draf ? '<span class="df">DRAF</span>' : '<span class="tb1">TERBIT</span>') + (MG.boleh ? ' · tekan tarikh untuk ubah' : '') + '</small></div><button data-mp="1" aria-label="Minggu depan">›</button></div>';
  const leg = '<div class="mgl"><span><i class="mlm"></i>Buka malam</span><span><i></i>Buka siang</span>' + (MG.boleh ? '<span><i class="mr"></i>Tak cukup orang</span><span><i class="km"></i>Assistant tanpa Dr</span>' : '') + '<span><b>C</b> Counter · <b>Mgr</b> Manager · <b>Off</b> tak kerja</span><span><b class="ot">(OT)</b> stay sampai malam</span><span><b style="color:#1f8a4c">✓</b> dah terbit</span></div>';
  const tb = MG.boleh && draf && typeof tbHtml === 'function' && TB ? tbHtml() : '';
  const isi = (kc ? '<h3 class="mgh">Roster minggu ' + MG.minggu + '</h3>' : '') + nav +
    (fl.length ? '<div class="card mgf"><b>' + fl.length + ' perlu tindakan</b>' + fl.slice(0, 3).join('') + (fl.length > 3 ? '<details><summary>Lihat ' + (fl.length - 3) + ' lagi</summary>' + fl.slice(3).join('') + '</details>' : '') + '</div>' : '') +
    mgTable() + leg + (MG.boleh ? mgEdit() : '') + tb +
    (kc ? '' : '<div class="ka" style="margin:12px 0;flex-wrap:wrap"><button class="btn ghost" onclick="go(\'kalendar\')">‹ Kalendar klinik</button></div>');
  if (kc) $('mgBox').innerHTML = isi; else page(bar('Roster minggu ' + MG.minggu, MG.boleh ? 'Owner dan Manager' : 'Jadual klinik') + '<div class="view kal">' + isi + '</div>');
  const on = (s, f) => document.querySelectorAll('.view ' + s).forEach(b => b.onclick = () => f(b));
  on('[data-mp]', b => mgPindah(Number(b.dataset.mp)));
  on('[data-md]', b => { mgSel = b.dataset.md; mgEd = null; history.replaceState(null, '', (kc ? '#calendar/' : '#minggu/') + mgSel); if (kc) kcDraw(); mgDraw(); const e = $('mgE'); if (e) e.scrollIntoView({behavior: 'smooth', block: 'start'}); });
  if (MG.boleh) mgPasang(on);
  if (tb) on('[data-tb]', async b => {
    if (!confirm('Terbit roster sampai ' + b.dataset.tl + '? Semua staf dan Dr dapat Updates jadual mereka.')) return;
    $('busy').classList.add('on'); try { TB = await psApi('pusat', 'rosterTerbit', [b.dataset.tb]); toast('Roster diterbitkan. Semua orang dapat Updates.'); MG = await psApi('pusat', 'rosterMinggu', [mgSel]); if (kc) { KC = await psApi('pusat', 'rosterBulan', [KC.ym]); kcDraw(); } mgDraw(); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  });
}

/** Baris asal menu Ubah untuk hari dipilih: satu baris setiap orang yang bekerja, ikut tempat. */
function mgBarisAsal(h) {
  const E = [], asal = mgMin(MG.asal) || [585, 1125];
  const tambah = (k, peranan, o) => { const m = o ? mgMin(o.masa) || asal : null; E.push({k: k, peranan: peranan, e: o ? o.e : '', mula: m ? m[0] : asal[0], tamat: m ? m[1] : asal[1], tugas: o && o.tugas ? o.tugas.slice() : [], rehat: o ? o.rehat || '' : ''}); };
  MG.surg.forEach(s => {
    const L = h.org.filter(o => o.st === 'Kerja' && o.t === s), dr = L.filter(o => o.win === 'dr'), st = L.filter(o => o.win !== 'dr');
    (dr.length ? dr : [null]).forEach(o => tambah(s, 'dr', o)); (st.length ? st : [null]).forEach(o => tambah(s, 'st', o));
  });
  ['C', 'L', 'M'].forEach(t => { const L = h.org.filter(o => o.st === 'Kerja' && o.t === t && o.win !== 'dr'); if (L.length || t !== 'M') (L.length ? L : [null]).forEach(o => tambah(t, 'st', o)); });
  // Orang yang bekerja tapi tempat tak dikenal: masuk juga supaya tak jadi RD tanpa sengaja
  h.org.filter(o => o.st === 'Kerja' && !E.some(r => r.e === o.e)).forEach(o => tambah(MG.surg.indexOf(o.t) >= 0 || ['C', 'L', 'M'].indexOf(o.t) >= 0 ? o.t : o.win === 'dr' ? MG.surg[0] : 'C', o.win === 'dr' ? 'dr' : 'st', o));
  return E;
}
function mgEdit() {
  const h = mgHari(mgSel); if (!h || h.tutup || h.draf) return '';
  if (!mgEd) mgEd = mgBarisAsal(h);
  const nm = {C: 'Counter', L: 'Lab', M: 'Manager'}, dipakai = mgEd.map(r => r.e).filter(Boolean);
  const pilihan = (r, i) => {
    const L = h.org.filter(o => (r.peranan === 'dr') === (o.win === 'dr'));
    return '<select data-mo="' + i + '"' + (!r.e && /^S/.test(r.k) && r.peranan === 'st' && mgEd.some(z => z.k === r.k && z.peranan === 'dr' && z.e) ? ' class="kos"' : '') + '><option value="">' + (r.peranan === 'dr' ? 'Tiada Dr' : '— pilih —') + '</option>' +
      L.map(o => { const cuti = o.st === 'Cuti', lain = dipakai.indexOf(o.e) >= 0 && o.e !== r.e; const ket = cuti ? o.jenis || 'Cuti' : o.st === 'RD' ? 'RD' : o.t ? (nm[o.t] || o.t) : '';
        return '<option value="' + esc(o.e) + '"' + (o.e === r.e ? ' selected' : '') + (cuti ? ' disabled' : '') + '>' + esc(mgPendek(o.n)) + (ket ? ' (' + esc(ket) + ')' : '') + (lain ? ' · pindah' : '') + '</option>'; }).join('') + '</select>';
  };
  const pool = MG.tugas || [], ambil = mgEd.flatMap(z => z.e ? z.tugas : []), baki = pool.filter(x => ambil.indexOf(x) < 0);
  const tugas = (r, i) => !r.e || r.peranan === 'dr' ? '' : '<div class="mgtg">' + r.tugas.map((x, j) => '<span class="chp">' + esc(x) + '<button data-mtx="' + i + '/' + j + '" aria-label="Buang">×</button></span>').join('') +
    (baki.length ? '<select data-mtg="' + i + '"><option value="">+ tugas (' + baki.length + ' lagi)</option>' + baki.map(x => '<option>' + esc(x) + '</option>').join('') + '</select>' : '') +
    '<label>Rehat <select data-mrh="' + i + '">' + MG_REHAT.map(x => '<option value="' + x + '"' + (x === r.rehat ? ' selected' : '') + '>' + (x || '–') + '</option>').join('') + '</select></label></div>';
  const masa = (r, i) => !r.e ? '<div class="mgtt no2">pilih staf dulu</div>' : '<div class="mgtt"><select data-mm="' + i + '">' + MG_MASA.map(m => '<option value="' + m + '"' + (m === r.mula ? ' selected' : '') + '>' + mgJamTeks(m) + '</option>').join('') + '</select>–<select data-mt="' + i + '">' + MG_MASA.filter(m => m > r.mula).map(m => '<option value="' + m + '"' + (m === r.tamat ? ' selected' : '') + '>' + mgJamTeks(m) + '</option>').join('') + '</select></div>';
  const hi = MG.hari.indexOf(h);
  return '<div class="card ub mge" id="mgE"><h3>Ubah ' + esc(klHari(h.d)) + ' ' + Number(h.d.slice(8)) + '/' + Number(h.d.slice(5, 7)) + '</h3>' +
    mgEd.map((r, i) => '<div class="mgr"><span>' + (nm[r.k] || r.k) + (/^S/.test(r.k) ? (r.peranan === 'dr' ? ' Dr' : ' Asst') : '') + '</span>' + pilihan(r, i) + masa(r, i) + tugas(r, i) + '</div>').join('') +
    (pool.length ? '<div class="small" style="margin-top:4px">Tugas harian: ' + (baki.length ? baki.length + ' belum diagih: ' + baki.map(esc).join(', ') : '<b style="color:#1f8a4c">semua dah diagih</b>') + '</div>' : '') +
    '<div class="pills" style="margin-top:6px"><button class="pill" data-mt2="C">+ Counter</button><button class="pill" data-mt2="L">+ Lab</button>' + MG.surg.map(s => '<button class="pill" data-ms="' + s + '">+ ' + s + ' Asst</button>').join('') + '</div>' +
    '<div class="small" style="margin-top:6px">Pilih staf dulu, masa keluar ikut corak asal. Tukar masa kalau perlu. Tugas yang dah diberi kepada seorang tak keluar untuk orang lain. Pilih orang dari tempat lain = pindah ke sini. Orang yang dibuang dari menu ni jadi RD hari tu. Ubah tarikh ni sahaja, corak asal tak berubah.</div>' +
    '<div class="ka" style="margin-top:10px"><button class="btn ghost" data-mx="1">Batal</button><button class="btn gold" data-mv="1">Simpan ' + MG_HARI[hi] + ' ' + Number(h.d.slice(8)) + '</button></div></div>';
}
function mgPasang(on) {
  const h = mgHari(mgSel); if (!h) return;
  const asal = mgMin(MG.asal) || [585, 1125];
  document.querySelectorAll('.view [data-mo]').forEach(s => s.onchange = () => { const i = Number(s.dataset.mo), r = mgEd[i], o = h.org.find(z => z.e === s.value); if (s.value) mgEd.forEach((z, j) => { if (j !== i && z.e === s.value) z.e = ''; });   // pilih orang yang dah ada di tempat lain = pindah
    r.e = s.value; const amb = mgEd.flatMap((z, j) => j !== i && z.e ? z.tugas : []); r.tugas = o && o.tugas ? o.tugas.filter(x => amb.indexOf(x) < 0) : []; r.rehat = o ? o.rehat || '' : ''; const m = o && o.st === 'Kerja' ? mgMin(o.masa) : null; r.mula = (m || asal)[0]; r.tamat = (m || asal)[1]; mgDraw(); });
  document.querySelectorAll('.view [data-mm]').forEach(s => s.onchange = () => { const r = mgEd[Number(s.dataset.mm)]; r.mula = Number(s.value); if (r.tamat <= r.mula) r.tamat = Math.min(r.mula + 60, 22 * 60); mgDraw(); });
  document.querySelectorAll('.view [data-mt]').forEach(s => s.onchange = () => { mgEd[Number(s.dataset.mt)].tamat = Number(s.value); });
  on('[data-mt2]', b => { mgEd.push({k: b.dataset.mt2, peranan: 'st', e: '', mula: asal[0], tamat: asal[1]}); mgDraw(); });
  on('[data-ms]', b => { const i = mgEd.map(r => r.k).lastIndexOf(b.dataset.ms); mgEd.splice(i + 1, 0, {k: b.dataset.ms, peranan: 'st', e: '', mula: asal[0], tamat: asal[1]}); mgDraw(); });
  on('[data-mx]', () => { mgEd = null; mgDraw(); });
  document.querySelectorAll('.view [data-mtg]').forEach(s => s.onchange = () => { if (s.value) { mgEd[Number(s.dataset.mtg)].tugas.push(s.value); mgDraw(); } });
  document.querySelectorAll('.view [data-mrh]').forEach(s => s.onchange = () => { mgEd[Number(s.dataset.mrh)].rehat = s.value; });
  on('[data-mtx]', b => { const [i, j] = b.dataset.mtx.split('/').map(Number); mgEd[i].tugas.splice(j, 1); mgDraw(); });
  on('[data-mv]', async () => {
    const pilih = {}; mgEd.filter(r => r.e).forEach(r => { pilih[r.e] = {email: r.e, kerja: true, tempat: r.k, masa: mgJam(r.mula) + '-' + mgJam(r.tamat), tugas: r.peranan === 'dr' ? [] : r.tugas, rehat: r.peranan === 'dr' ? '' : r.rehat}; });
    const orang = Object.values(pilih);
    h.org.filter(o => o.st === 'Kerja' && !pilih[o.e]).forEach(o => orang.push({email: o.e, kerja: false}));   // dibuang dari menu → RD hari tu
    if (!orang.length) return toast('Tiada perubahan');
    $('busy').classList.add('on');
    try { MG = await psApi('pusat', 'rosterUbahHari', [{tarikh: h.d, orang: orang}]); mgEd = null; toast('Roster ' + klHari(h.d) + ' disimpan'); if (mgDiKc()) { psApi('pusat', 'rosterBulan', [KC.ym]).then(r => { KC = r; kcDraw(); }).catch(() => {}); } mgDraw(); }
    catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  });
}
