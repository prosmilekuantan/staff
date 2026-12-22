// PROSmile: Roster minggu (V33.5). Dalam Calendar (calendar.js) ia dilukis dalam #mgBox di bawah kalendar bulan.
// Asal: Buka dari Kalendar klinik → tekan tarikh (owner / Manager).
// Isnin–Ahad ke kanan. S1 / S2 / S3 (Dr atas, assistant bawah), Counter, Lab, Tak kerja ke bawah.
// Column biru = buka malam. Merah = ada Dr tiada assistant / tiada orang. Kuning = assistant tanpa Dr. (OT) = counter stay sampai malam.
// Tekan tarikh di header → menu Ubah hari tu: pilih staf dulu, lepas tu pilih masa. Simpan = tarikh tu sahaja (corak asal tak berubah).
// Data: Pusat 30_Minggu.gs (rosterMinggu, rosterUbahHari), 28_Terbit.gs (rosterTerbit).
let MG = null, mgSel = '', mgEd = null;   // mgEd = baris menu Ubah [{k, peranan, e, mula, tamat, tugas: [], rehat}]
const mgDiKc = () => location.hash.slice(1).split('/')[0] === 'calendar' && !!$('mgBox');   // dalam page Calendar?
const MG_REHAT = ['', '12.00pm', '12.30pm', '1.00pm', '1.30pm', '2.00pm', '2.30pm', '3.00pm', 'Fleksibel'];
let mgOn = {};   // surgery on / off dalam menu Ubah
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
  const ada = k => H.some(h => h.slot && h.slot[k] && h.slot[k].length), H = MG.hari, S = MG.surg, baris = S.concat(['C', 'L']).concat(ada('M') || ada('W') ? ['M'] : []), nm = {C: 'C', L: 'Lab', M: 'Mgr', W: 'WFH'};
  const tutup = h => h.draf || h.tutup, nBaris = baris.length + 1 + (H.some(h => h.periksa) ? 1 : 0);
  const th = '<tr><th class="k0"></th>' + H.map((h, i) => {
    const lbl = h.draf ? '' : (h.ph ? '<i>PH</i>' : h.sh ? '<i class="sh">SH</i>' : h.ev && h.ev.length ? '<i class="ev">⚑</i>' : '<i></i>');
    const bt = MG.boleh && !h.tutup ? ' data-md="' + h.d + '"' : '';
    return '<th class="' + (h.malam ? 'mlm ' : '') + (h.d === mgSel && MG.boleh ? 'on ' : '') + (h.d === MG.ini ? 'ini ' : '') + (bt ? 'bt' : '') + '"' + bt + '>' + MG_HARI[i] + '<b>' + Number(h.d.slice(8)) + (h.tutup ? '' : (() => { const k = typeof KC !== 'undefined' && KC && KC.hari ? KC.hari.find(x => x.d === h.d) : null, s = h.terbit ? 'T' : k ? k.sv : ''; return '<i class="tl ' + (s === 'T' ? 'g' : s === 'S' ? 'y' : 'r') + '"></i>'; })()) + '</b>' + lbl + '</th>';
  }).join('') + '</tr>';
  const sel = (h, t) => {
    const L = (h.slot[t] || []).concat(t === 'M' ? (h.slot.W || []).map(o => Object.assign({wfh: true}, o, {win: 'staf'})) : []), dr = L.filter(o => o.win === 'dr'), st = L.filter(o => o.win !== 'dr'), fl = h.flag || [];
    const nama = o => esc(mgPendek(o.n)) + (o.ot ? ' <span class="ot">(OT)</span>' : '') + (o.wfh ? ' <span class="ot">(WFH)</span>' : '') + (o.luar ? ' <span class="ot" title="' + esc(o.luar) + '">(Luar)</span>' : '');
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
  const prk = H.some(h => h.periksa) ? '<tr class="off"><td class="k">Periksa</td>' + H.map(h => tutup(h) ? '' : '<td' + (h.malam ? ' class="mlm"' : '') + '>' + esc(mgPendek(h.periksa || '–')) + '</td>').join('') + '</tr>' : '';
  const off = '<tr class="off"><td class="k">Off</td>' + H.map(h => tutup(h) ? '' : '<td' + (h.malam ? ' class="mlm"' : '') + '>' + (h.off.length ? h.off.map(o => '<span' + (o.sebab !== 'RD' ? ' class="mc"' : '') + '>' + esc(mgPendek(o.n)) + ' ' + esc(o.sebab) + '</span>').join('<br>') : '–') + '</td>').join('') + '</tr>';
  return '<div class="mgw"><table class="mgt">' + th + rows + off + prk + '</table></div>';
}

function mgDraw() {
  const kc = mgDiKc(); if (!kc && location.hash.slice(1).split('/')[0] !== 'minggu') return;
  const H = MG.hari, ahad = klTb(MG.mula, 6), pk = d => Number(d.slice(8)) + '/' + Number(d.slice(5, 7));
  const draf = H.some(h => !h.terbit && !h.tutup && h.d >= MG.ini);
  const fl = MG.boleh ? H.filter(h => h.flag && h.flag.length && h.d >= MG.ini).flatMap(h => h.flag.map(f => '<div>' + MG_HARI[H.indexOf(h)] + ' ' + pk(h.d) + ' · <b>' + esc(f.split(' ')[0]) + '</b> ' + esc(f.split(' ').slice(1).join(' ')) + '</div>')) : [];
  const nav = '<div class="mgn"><button data-mp="-1" aria-label="Minggu sebelum">‹</button><div><b>' + pk(MG.mula) + ' – ' + pk(ahad) + '</b><small>' + (draf ? '<span class="df">DRAF</span>' : '<span class="tb1">PUBLISHED</span>') + (MG.boleh ? ' · tekan tarikh untuk ubah' : '') + '</small></div><button data-mp="1" aria-label="Minggu depan">›</button></div>';
  const leg = '<div class="mgl"><span><i class="mlm"></i>Buka malam</span><span><i></i>Buka siang</span>' + (MG.boleh ? '<span><i class="mr"></i>Tak cukup orang</span><span><i class="km"></i>Assistant tanpa Dr</span>' : '') + '<span><i class="tl r"></i> belum simpan <i class="tl y"></i> dah simpan <i class="tl g"></i> published · <b>C</b> Counter · <b>Mgr</b> Manager · <b>Off</b> tak kerja</span><span><b class="ot">(OT)</b> stay sampai malam</span><span><b style="color:#1f8a4c">✓</b> dah terbit</span></div>';
  const tb = !kc && MG.boleh && draf && typeof tbHtml === 'function' && TB ? tbHtml() : '';
  const isi = (kc ? '<h3 class="mgh">Roster minggu ' + MG.minggu + '</h3>' : '') + nav +
    (fl.length ? '<div class="card mgf"><b>' + fl.length + ' perlu tindakan</b>' + fl.slice(0, 3).join('') + (fl.length > 3 ? '<details><summary>Lihat ' + (fl.length - 3) + ' lagi</summary>' + fl.slice(3).join('') + '</details>' : '') + '</div>' : '') +
    mgTable() + leg + (MG.boleh ? mgEdit() : '') + tb +
    (kc ? '' : '<div class="ka" style="margin:12px 0;flex-wrap:wrap"><button class="btn ghost" onclick="go(\'kalendar\')">‹ Kalendar klinik</button></div>');
  if (kc) $('mgBox').innerHTML = isi; else page(bar('Roster minggu ' + MG.minggu, MG.boleh ? 'Owner dan Manager' : 'Jadual klinik') + '<div class="view kal">' + isi + '</div>');
  const on = (s, f) => document.querySelectorAll('.view ' + s).forEach(b => b.onclick = () => f(b));
  on('[data-mp]', b => mgPindah(Number(b.dataset.mp)));
  on('[data-md]', b => { if (kc && !kcBolehUbah(b.dataset.md)) return; mgSel = b.dataset.md; mgEd = null; history.replaceState(null, '', (kc ? '#calendar/' : '#minggu/') + mgSel); if (kc) kcDraw(); mgDraw(); const e = $('mgE'); if (e) e.scrollIntoView({behavior: 'smooth', block: 'start'}); });
  if (MG.boleh) mgPasang(on);
  if (tb) on('[data-tb]', async b => {
    if (!confirm('Terbit roster sampai ' + b.dataset.tl + '? Semua staf dan Dr dapat Updates jadual mereka.')) return;
    $('busy').classList.add('on'); try { TB = await psApi('pusat', 'rosterTerbit', [b.dataset.tb]); toast('Roster diterbitkan. Semua orang dapat Updates.'); MG = await psApi('pusat', 'rosterMinggu', [mgSel]); if (kc) { KC = await psApi('pusat', 'rosterBulan', [KC.ym]); kcDraw(); } mgDraw(); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  });
}

/* ---------- Menu Ubah satu hari (V33.5b) ----------
 * Blok: Surgery 1/2/3 (butang on/off) → kiri Dr, kanan Assistant → masa (taip, contoh 1000 – 1840) → tugas harian + rehat (assistant sahaja).
 * Counter dan Lab: sentiasa on, 2 tempat (kiri / kanan). Manager: kiri di klinik, kanan WFH (Manager dan owner sahaja).
 * mgEd = [{k: 'S1'|'C'|'L'|'M'|'W', peranan: 'dr'|'st', e, mula, tamat, tugas: 'R | C', rehat}]
 */
/** 'Taska ABC 10.00-12.00' → {luar: true, luarT, luarA, luarB} */
function mgBacaLuar(s) { s = String(s || '').trim(); if (!s) return {luar: false}; const m = s.match(/^(.*?)\s*(\d{1,2}[.:]\d{2})\s*-\s*(\d{1,2}[.:]\d{2})$/); if (!m) return {luar: true, luarT: s, luarA: 600, luarB: 720}; const f = x => { const q = x.split(/[.:]/).map(Number); return q[0] * 60 + q[1]; }; return {luar: true, luarT: m[1], luarA: f(m[2]), luarB: f(m[3])}; }
const mgHHMM = n => String(Math.floor(n / 60)).padStart(2, '0') + String(n % 60).padStart(2, '0');   // 1120 → '1840'
const mgBacaHHMM = s => { const r = String(s || '').replace(/\D/g, ''); if (r.length < 3 || r.length > 4) return null; const h = Number(r.slice(0, -2)), m = Number(r.slice(-2)); return h > 23 || m > 59 ? null : h * 60 + m; };
function mgBarisAsal(h) {
  const E = [], asal = mgMin(MG.asal) || [585, 1125];
  const baru = (k, peranan, o) => { const m = o ? mgMin(o.masa) || asal : asal; return Object.assign({k: k, peranan: peranan, e: o ? o.e : '', mula: m[0], tamat: m[1], tugas: o ? o.tugas || '' : '', rehat: o ? o.rehat || '' : ''}, mgBacaLuar(o && o.luar)); };
  const kerja = t => h.org.filter(o => o.st === 'Kerja' && o.t === t);
  mgOn = {};
  MG.surg.forEach(s => {
    const L = kerja(s), dr = L.filter(o => o.win === 'dr'), st = L.filter(o => o.win !== 'dr'); mgOn[s] = L.length > 0;
    E.push(baru(s, 'dr', dr[0])); (st.length ? st : [null]).forEach(o => E.push(baru(s, 'st', o)));
    dr.slice(1).forEach(o => E.push(baru(s, 'dr', o)));
  });
  ['C', 'L'].forEach(t => { const L = kerja(t).filter(o => o.win !== 'dr'); for (let i = 0; i < Math.max(2, L.length); i++) E.push(baru(t, 'st', L[i])); });
  const M = kerja('M').filter(o => o.win !== 'dr').map(o => baru('M', 'st', o)).concat(kerja('W').map(o => Object.assign(baru('M', 'st', o), {wfh: true})));
  for (let i = 0; i < Math.max(2, M.length); i++) E.push(M[i] || baru('M', 'st', null));
  // Orang yang bekerja tapi tempat tak dikenal: masuk Counter supaya tak jadi RD tanpa sengaja
  h.org.filter(o => o.st === 'Kerja' && !E.some(r => r.e === o.e)).forEach(o => E.push(baru(o.win === 'dr' ? MG.surg[0] : 'C', o.win === 'dr' ? 'dr' : 'st', o)));
  return E;
}
function mgEdit() {
  const h = mgHari(mgSel); if (!h || h.tutup || h.draf) return '';
  if (!mgEd) mgEd = mgBarisAsal(h);
  const nm = {C: 'Counter', L: 'Lab', M: 'Manager', W: 'WFH'}, guna = mgEd.filter(r => r.e && (!/^S/.test(r.k) || mgOn[r.k]));
  const kump = r => r.peranan === 'dr' || r.wfh || r.k === 'M' ? '' : r.k === 'L' ? 'Lab' : 'Klinik';   // Lab dapat set Lab, assistant + counter dapat set Klinik
  const P = (MG.tugas || []).map(x => typeof x === 'string' ? {t: x, u: 'Klinik'} : x), pool = P.map(x => x.t), ambil = guna.map(r => r.tugas).filter(Boolean), baki = pool.filter(x => ambil.indexOf(x) < 0);
  const poolK = u => P.filter(x => x.u === u).map(x => x.t);
  const pilihan = (r, i) => {
    const wfh = false, L = h.org.filter(o => r.k === 'M' ? (o.win !== 'dr' || o.boss) : (r.peranan === 'dr') === (o.win === 'dr'));
    const dipakai = guna.filter(z => z !== r).map(z => z.e);
    return '<select data-mo="' + i + '"' + (!r.e && /^S/.test(r.k) && r.peranan === 'st' && mgEd.some(z => z.k === r.k && z.peranan === 'dr' && z.e) ? ' class="kos"' : '') + '><option value="">' + (r.peranan === 'dr' && !wfh ? 'Tiada Dr' : '— pilih —') + '</option>' +
      L.map(o => { const cuti = o.st === 'Cuti', ket = cuti ? o.jenis || 'Cuti' : o.st === 'RD' ? 'RD' : o.t ? (nm[o.t] || o.t) : '', lain = dipakai.indexOf(o.e) >= 0;
        return '<option value="' + esc(o.e) + '"' + (o.e === r.e ? ' selected' : '') + (cuti ? ' disabled' : '') + '>' + esc(mgPendek(o.n)) + (ket ? ' (' + esc(ket) + ')' : '') + (lain ? ' · pindah' : '') + '</option>'; }).join('') + '</select>';
  };
  const bolehWfh = r => { const o = h.org.find(z => z.e === r.e); return !!o && (o.win === 'manager' || o.boss); };
  const masa = (r, i) => !r.e ? '<div class="mgtt no2">pilih dulu</div>' : '<div class="mgsg"><button class="' + (!r.wfh && !r.luar ? 'on' : '') + '" data-mw="' + i + '/0">Masa</button><button class="' + (r.luar ? 'on' : '') + '" data-mw="' + i + '/2">Luar</button>' + (bolehWfh(r) ? '<button class="' + (r.wfh ? 'on' : '') + '" data-mw="' + i + '/1">WFH</button>' : '') + '</div>' +
    (r.luar ? '<div class="mgluar"><input data-mlt="' + i + '" maxlength="40" placeholder="Tempat, contoh Taska ABC" value="' + esc(r.luarT || '') + '"><div class="mgtt"><input data-mla="' + i + '" inputmode="numeric" maxlength="4" value="' + mgHHMM(r.luarA) + '"><span>–</span><input data-mlb="' + i + '" inputmode="numeric" maxlength="4" value="' + mgHHMM(r.luarB) + '"></div><small>Terus ke tempat. Clock in bila balik klinik.</small><small>Masa di klinik:</small></div>' : '') +
    (r.wfh ? '<div class="mgtt no2">Kerja dari rumah</div>' : '<div class="mgtt"><input data-mm="' + i + '" inputmode="numeric" maxlength="4" value="' + mgHHMM(r.mula) + '" aria-label="Masa mula"><span>–</span><input data-mt="' + i + '" inputmode="numeric" maxlength="4" value="' + mgHHMM(r.tamat) + '" aria-label="Masa tamat"></div>');
  const tugas = (r, i) => !r.e || !kump(r) ? '' : '<div class="mgtg"><select data-mtg="' + i + '"><option value="">Tugas harian: –</option>' +
    poolK(kump(r)).filter(x => x === r.tugas || baki.indexOf(x) >= 0).map((x, j) => '<option value="' + esc(x) + '"' + (x === r.tugas ? ' selected' : '') + '>' + esc(x.replace(' | ', ' · ')) + '</option>').join('') + '</select>' +
    (r.tugas ? '<div class="mgtx"><b>R:</b> ' + esc(r.tugas.split(' | ')[0]) + '<br><b>C:</b> ' + esc(r.tugas.split(' | ')[1] || '-') + '</div>' : '') + '<label>Rehat <select data-mrh="' + i + '">' + MG_REHAT.map(x => '<option value="' + x + '"' + (x === r.rehat ? ' selected' : '') + '>' + (x || '–') + '</option>').join('') + '</select></label></div>';
  const sel1 = (r, i) => '<div class="mgc">' + pilihan(r, i) + masa(r, i) + tugas(r, i) + '</div>';
  const blok = (k, kiri, kanan, tajuk, togol) => {
    const on = !togol || mgOn[k], tambah = '<button class="mgadd" data-mad="' + k + '" title="Tambah orang">+</button>';
    return '<div class="mgb' + (on ? '' : ' off') + '"><div class="mgbh"><b>' + tajuk + '</b>' + (togol ? '<button class="tg' + (on ? ' on' : '') + '" data-mon="' + k + '" aria-label="' + tajuk + ' on / off"><i></i></button>' : tambah) + '</div>' +
      (on ? '<div class="mgk"><div><small>' + kiri[0] + '</small>' + kiri[1].map(i => sel1(mgEd[i], i)).join('') + '</div><div><small>' + kanan[0] + '</small>' + kanan[1].map(i => sel1(mgEd[i], i)).join('') + (togol ? tambah : '') + '</div></div>' : '') + '</div>';
  };
  const idx = f => mgEd.map((r, i) => f(r) ? i : -1).filter(i => i >= 0), sep = L => [L.filter((x, j) => j % 2 === 0), L.filter((x, j) => j % 2 === 1)];
  let html = MG.surg.map(s => blok(s, ['Dr', idx(r => r.k === s && r.peranan === 'dr')], ['Assistant', idx(r => r.k === s && r.peranan === 'st')], 'Surgery ' + s.slice(1), true)).join('');
  ['C', 'L'].forEach(t => { const L = sep(idx(r => r.k === t)); html += blok(t, ['Staf 1', L[0]], ['Staf 2', L[1]], nm[t], false); });
  { const L = sep(idx(r => r.k === 'M')); html += blok('M', ['Staf 1', L[0]], ['Staf 2', L[1]], 'Manager', false); }
  const hi = MG.hari.indexOf(h);
  return '<div class="card ub mge" id="mgE"><h3 class="mgt1">Ubah ' + esc(klHari(h.d)) + ' ' + Number(h.d.slice(8)) + '/' + Number(h.d.slice(5, 7)) + '</h3>' + html +
    (pool.length ? '<div class="mgag"><button class="btn ghost sm" data-mag="1">⟳ Agih auto tugas harian</button><span class="small">Set ikut priority, berpusing setiap hari. Semak dan Simpan.</span></div>' : '') +
    (pool.length ? '<div class="small mgbk">Tugas harian belum diagih: ' + (baki.length ? baki.map(x => '<b>' + esc(x.replace(' | ', ' · ')) + '</b>').join(', ') : '<b style="color:#1f8a4c">semua dah diagih</b>') + '</div>' : '') +
    '<div class="small" style="margin-top:6px">Masa: taip 4 nombor, contoh 1000 dan 1840. Pilih orang dari tempat lain = pindah. Orang yang dibuang jadi RD hari tu. Tarikh ni sahaja, corak asal tak berubah.</div>' +
    '<div class="ka" style="margin-top:10px"><button class="btn ghost" data-mx="1">Batal</button><button class="btn gold" data-mv="1">Simpan ' + MG_HARI[hi] + ' ' + Number(h.d.slice(8)) + '</button></div></div>';
}
function mgPasang(on) {
  const h = mgHari(mgSel); if (!h) return;
  const asal = mgMin(MG.asal) || [585, 1125], all = s => document.querySelectorAll('.view ' + s);
  all('[data-mo]').forEach(s => s.onchange = () => {
    const i = Number(s.dataset.mo), r = mgEd[i], o = h.org.find(z => z.e === s.value);
    if (s.value) mgEd.forEach((z, j) => { if (j !== i && z.e === s.value) { z.e = ''; z.tugas = ''; } });   // pindah dari tempat lain
    r.e = s.value; r.wfh = !!o && o.t === 'W'; const m = o && o.st === 'Kerja' ? mgMin(o.masa) : null; r.mula = (m || asal)[0]; r.tamat = (m || asal)[1];
    const amb = mgEd.filter(z => z !== r && z.e).map(z => z.tugas); r.tugas = o && o.tugas && amb.indexOf(o.tugas) < 0 ? o.tugas : ''; r.rehat = o ? o.rehat || '' : '';
    mgDraw();
  });
  all('[data-mm]').forEach(s => s.onchange = () => { const v = mgBacaHHMM(s.value), r = mgEd[Number(s.dataset.mm)]; if (v === null) { toast('Masa tak betul. Contoh: 1000', true); s.value = mgHHMM(r.mula); return; } r.mula = v; s.value = mgHHMM(v); });
  all('[data-mt]').forEach(s => s.onchange = () => { const v = mgBacaHHMM(s.value), r = mgEd[Number(s.dataset.mt)]; if (v === null) { toast('Masa tak betul. Contoh: 1840', true); s.value = mgHHMM(r.tamat); return; } r.tamat = v; s.value = mgHHMM(v); });
  all('[data-mtg]').forEach(s => s.onchange = () => { mgEd[Number(s.dataset.mtg)].tugas = s.value; mgDraw(); });
  all('[data-mrh]').forEach(s => s.onchange = () => { mgEd[Number(s.dataset.mrh)].rehat = s.value; });
  on('[data-mw]', b => { const [i, v] = b.dataset.mw.split('/').map(Number), r = mgEd[i]; r.wfh = v === 1;
    if (v === 2 && !r.luar) { r.luar = true; r.luarT = r.luarT || ''; r.luarA = r.mula; r.luarB = Math.min(r.mula + 120, r.tamat - 30); r.mula = r.luarB; }   // masa klinik bermula lepas balik
    else if (v !== 2 && r.luar) { r.mula = r.luarA || r.mula; r.luar = false; }
    mgDraw(); });
  all('[data-mlt]').forEach(s => s.oninput = () => { mgEd[Number(s.dataset.mlt)].luarT = s.value; });
  all('[data-mla]').forEach(s => s.onchange = () => { const v = mgBacaHHMM(s.value), r = mgEd[Number(s.dataset.mla)]; if (v === null) { toast('Masa tak betul. Contoh: 1000', true); s.value = mgHHMM(r.luarA); return; } r.luarA = v; s.value = mgHHMM(v); });
  all('[data-mlb]').forEach(s => s.onchange = () => { const v = mgBacaHHMM(s.value), r = mgEd[Number(s.dataset.mlb)]; if (v === null) { toast('Masa tak betul. Contoh: 1200', true); s.value = mgHHMM(r.luarB); return; } r.luarB = v; r.mula = v; s.value = mgHHMM(v); mgDraw(); });
  on('[data-mag]', () => {   // Agih auto: set 1..N kepada N staf, berpusing ikut hari (staf disusun ikut nama)
    const P = (MG.tugas || []).map(x => typeof x === 'string' ? {t: x, u: 'Klinik'} : x), hari = Math.round(Date.parse(h.d + 'T00:00:00Z') / 864e5);
    ['Klinik', 'Lab'].forEach(u => {
      const S = P.filter(x => x.u === u).map(x => x.t), R = mgEd.filter(r => r.e && !r.wfh && r.peranan !== 'dr' && r.k !== 'M' && (!/^S/.test(r.k) || mgOn[r.k]) && (u === 'Lab' ? r.k === 'L' : r.k !== 'L'));
      const nama = r => (h.org.find(o => o.e === r.e) || {}).n || r.e; R.sort((a, b) => nama(a).localeCompare(nama(b)));
      const N = Math.min(R.length, S.length); R.forEach(r => r.tugas = '');
      for (let i = 0; i < R.length; i++) { const k = (i + hari) % R.length; if (k < N) R[i].tugas = S[k]; }
    });
    mgDraw(); toast('Tugas diagih. Semak dan tekan Simpan.');
  });
  on('[data-mon]', b => { const k = b.dataset.mon; mgOn[k] = !mgOn[k]; mgDraw(); });
  on('[data-mad]', b => { const k = b.dataset.mad, s = /^S/.test(k), i = mgEd.map(r => r.k).lastIndexOf(k); mgEd.splice(i + 1, 0, {k: k, peranan: 'st', e: '', mula: asal[0], tamat: asal[1], tugas: '', rehat: ''}); if (s) mgOn[k] = true; mgDraw(); });
  on('[data-mx]', () => { mgEd = null; mgDraw(); });
  on('[data-mv]', async () => {
    const pilih = {};
    mgEd.filter(r => r.e && (!/^S/.test(r.k) || mgOn[r.k])).forEach(r => {
      if (r.tamat <= r.mula) r.tamat += 720; if (r.luar && !String(r.luarT || '').trim()) { r.luarT = 'Kerja luar'; }
      pilih[r.e] = {email: r.e, kerja: true, tempat: r.wfh ? 'W' : r.k, masa: r.wfh ? '' : mgJam(r.mula) + '-' + mgJam(r.tamat), tugas: r.peranan === 'dr' ? '' : r.tugas, rehat: r.peranan === 'dr' ? '' : r.rehat, luar: r.luar && !r.wfh ? ((r.luarT || 'Kerja luar').trim() + ' ' + mgJam(r.luarA) + '-' + mgJam(r.luarB)) : ''};
    });
    const orang = Object.values(pilih);
    h.org.filter(o => o.st === 'Kerja' && !pilih[o.e]).forEach(o => orang.push({email: o.e, kerja: false}));   // dibuang / surgery off → RD hari tu
    $('busy').classList.add('on');
    try { MG = await psApi('pusat', 'rosterUbahHari', [{tarikh: h.d, orang: orang}]); mgEd = null; toast('Roster ' + klHari(h.d) + ' disimpan'); if (mgDiKc()) { psApi('pusat', 'rosterBulan', [KC.ym]).then(r => { KC = r; kcDraw(); }).catch(() => {}); } mgDraw(); }
    catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  });
}
