// PROSmile: kad Utama staf (V34 · Fasa 2). Staf dan Manager, phone.
// 1. Siapa kerja (hari ni, ‹ › tukar hari): Yang bekerja terus nampak, Yang tak bekerja dalam dropdown. Hanya minggu yang dah Publish.
// 2. My off day (kiri): 3 minggu ke depan + AL menunggu lulus (butang Ingatkan owner).
// 3. Baki saya (kanan): AL, MC (HR getCuti) + medical claim (Pusat utamaSaya).
// Data: Pusat 32_Utama.gs (utamaSaya, cutiIngat), 30_Minggu.gs (rosterMinggu), HR cuti.gs (getCuti).
let US = {d: '', mg: null, me: null, cu: null, tg: null, foto: ''};
const US_LBL = {C: 'Counter', L: 'Lab', M: 'Manager', W: 'WFH'};
const usPk = d => Number(d.slice(8)) + '/' + Number(d.slice(5, 7));
function usKotak() { return '<div id="usBox"><div class="card muted">Memuat jadual…</div></div>'; }
async function usMuat() {
  if (!Sess.get().sids.pusat) return;
  US.d = US.d || HOME.date;
  const [mg, me, cu, tg] = await Promise.all([psApi('pusat', 'rosterMinggu', [US.d]).catch(() => null), psApi('pusat', 'utamaSaya', []).catch(() => null), api('getCuti').catch(() => null), psApi('pusat', 'tugasHari', []).catch(() => null)]);
  US.mg = mg; US.me = me; US.cu = cu; US.tg = tg; usDraw(); if (typeof v2Stat === 'function') v2Stat();
}
function usSiapa() {
  const mg = US.mg, h = mg && mg.hari.find(x => x.d === US.d), hari = h ? klHari(h.d) : '';
  const nav = '<div class="usn"><button data-ud="-1" aria-label="Hari sebelum">‹</button><b>' + (US.d === HOME.date ? 'Hari ni · ' : '') + esc(hari) + ' ' + usPk(US.d) + '</b><button data-ud="1" aria-label="Hari esok">›</button></div>';
  if (!h) return '<div class="card">' + nav + '<div class="muted">Memuat…</div></div>';
  if (h.draf) return '<div class="card">' + nav + '<div class="muted">Roster tarikh ni belum publish.</div></div>';
  if (h.tutup) return '<div class="card">' + nav + '<div class="muted">Klinik tutup' + (h.phNama ? ' · ' + esc(h.phNama) : '') + '.</div></div>';
  const kerja = [];
  Object.keys(h.slot || {}).forEach(t => (h.slot[t] || []).forEach(o => kerja.push({n: o.n, dr: o.win === 'dr', t: US_LBL[t] || t, ot: o.ot})));
  kerja.sort((a, b) => (b.dr - a.dr) || a.t.localeCompare(b.t));
  const saya = (US.me && HOME.me && HOME.me.nama) || '';
  const baris = (n, lbl, cls) => '<li' + (n === saya ? ' class="me"' : '') + '><span>' + esc(n) + (n === saya ? ' (anda)' : '') + '</span><i class="ub ' + cls + '">' + esc(lbl) + '</i></li>';
  return '<div class="card uss">' + nav + '<div class="ugh">Yang bekerja</div><ul>' + (kerja.length ? kerja.map(o => baris(o.n, o.t + (o.ot ? ' · OT' : ''), o.t === 'WFH' ? 'w' : /^S/.test(o.t) ? 's' : o.t === 'Lab' ? 'l' : 'c')).join('') : '<li class="muted">Tiada</li>') + '</ul>' +
    (h.off.length ? '<details class="udd"><summary>Yang tak bekerja (' + h.off.length + ')</summary><ul>' + h.off.map(o => baris(o.n, o.sebab, o.sebab === 'RD' ? 'r' : 'm')).join('') + '</ul></details>' : '') + '</div>';
}
function usOff() {
  const z = US.me; if (!z) return '<div class="card"><b>My off day</b><div class="muted">Tak dapat dimuat</div></div>';
  const tunggu = (z.tunggu || []).map(t => '<div class="uod wt"><span>' + esc(klHari(t.dari).slice(0, 3)) + ' ' + usPk(t.dari) + (t.hingga !== t.dari ? '–' + usPk(t.hingga) : '') + '</span><i class="ub a">' + esc(t.jenis) + '</i><small>Menunggu lulus</small><button class="btn sm gold" data-ui="' + esc(t.id) + '">Ingatkan owner</button></div>');
  const L = z.off.map(o => '<div class="uod"><span>' + esc(o.hari.slice(0, 3)) + ' ' + usPk(o.d) + '</span><i class="ub ' + (o.sebab === 'RD' ? 'r' : /MC|EL|AL|Cuti/.test(o.sebab) ? 'm' : 'p') + '">' + esc(o.sebab) + '</i>' + (o.draf ? '<small>draf</small>' : '') + '</div>');
  return '<div class="card"><b>My off day</b><div class="small" style="margin:2px 0 6px">3 minggu ke depan</div>' + (tunggu.concat(L).join('') || '<div class="muted">Tiada</div>') +
    ((z.off || []).some(o => o.draf) ? '<div class="small" style="margin-top:6px">Draf = roster belum publish, boleh berubah.</div>' : '') + '</div>';
}
function usBaki() {
  const c = US.cu, z = US.me, row = (l, v, s) => '<div class="ubk"><span>' + l + '</span><b>' + v + '</b><small>' + s + '</small></div>';
  let h = '';
  if (c && c.q && c.used) h += row('AL', c.q.al - c.used.al, 'hari lagi / ' + c.q.al) + row('MC', c.q.mc - c.used.mc, 'hari lagi / ' + c.q.mc) + (c.used.el ? row('EL dipakai', c.used.el, 'hari') : '');
  if (z && z.claim) h += row('Medical claim', 'RM' + z.claim.baki, 'lagi / RM' + z.claim.had);
  if (z && z.lewat) h += row('Lewat bulan ni', Math.max(0, z.lewat.had - z.lewat.guna), 'kali lagi / ' + z.lewat.had + (z.lewat.guna > z.lewat.had || z.lewat.tolak ? ' · elaun kedatangan gugur' : ''));
  return '<div class="card"><b>Baki saya</b><div class="small" style="margin:2px 0 6px">Tahun ' + HOME.date.slice(0, 4) + '</div>' + (h || '<div class="muted">Tak dapat dimuat</div>') + '</div>';
}
/* ---------- Tugas harian: staf tekan Siap (+ gambar pilihan), pemeriksa tekan OK ---------- */
function usTugas() {
  const t = US.tg; if (!t) return '';
  const p = s => { const q = String(s).split(' | '); return '<div class="utr"><b>Responsibility:</b> ' + esc(q[0] || '-') + '</div><div class="utr"><b>Cleaning:</b> ' + esc(q[1] || '-') + '</div>'; };
  let h = '';
  if (t.saya) {
    const s = t.saya, st = s.ok ? '<i class="ub c">OK · ' + esc(s.ok) + '</i>' : s.siap ? '<i class="ub c">Siap ✓</i>' : '';
    h += '<div class="card utg"><div class="usn"><b>Tugas saya hari ni</b>' + st + '</div>' + p(s.tugas) +
      (s.ok ? '' : '<div class="utf"><input type="file" id="utF" accept="image/*" capture="environment" hidden><div id="utFb"></div><button class="btn ghost sm" onclick="$(\'utF\').click()">' + (US.foto ? 'Tukar gambar' : '📷 Tambah gambar (pilihan)') + '</button><button class="btn gold" data-us="1">' + (s.siap ? 'Siap semula' : 'Siap') + '</button></div>') +
      '</div>';   // V47: pemeriksa dibuang
  }
  if (false && t.semak && t.semak.length) {   // V47: semakan pemeriksa dibuang
    h += '<div class="card utg"><b>Semakan cleaning hari ni</b><div class="small" style="margin:2px 0 6px">Anda pemeriksa hari ni. Semak, kemudian tekan OK.</div>' + t.semak.map(x => '<div class="utk"><div><b>' + esc(x.n) + '</b>' + p(x.tugas) + '</div><div class="utb">' +
      (x.ok ? '<i class="ub c">OK</i>' : x.siap ? '<i class="ub a">Siap ' + esc(x.siap.slice(11, 16)) + '</i>' : '<i class="ub">Belum</i>') + (x.foto ? '<button class="btn ghost sm" data-ug="' + esc(x.e) + '">Gambar</button>' : '') + (x.ok ? '' : '<button class="btn sm gold" data-uo="' + esc(x.e) + '">OK</button>') + '</div></div>').join('') + '</div>';
  }
  return h;
}
function usDraw() {
  const b = $('usBox'); if (!b) return;
  b.innerHTML = usTugas() + usSiapa() + '<div class="uduo">' + usOff() + usBaki() + '</div>';
  if ($('utF')) pickPhoto('utF', 'utFb', url => { US.foto = url; });
  b.querySelectorAll('[data-us]').forEach(x => x.onclick = async () => { $('busy').classList.add('on'); try { US.tg = await psApi('pusat', 'tugasSiap', [{foto: US.foto}]); US.foto = ''; toast('Tugas ditanda siap. Pemeriksa akan semak.'); usDraw(); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); } });
  b.querySelectorAll('[data-uo]').forEach(x => x.onclick = async () => { x.disabled = true; try { US.tg = await psApi('pusat', 'tugasOK', [x.dataset.uo]); usDraw(); } catch (e) { toast(e.message, true); x.disabled = false; } });
  b.querySelectorAll('[data-ug]').forEach(x => x.onclick = async () => { try { const g = await psApi('pusat', 'tugasGambar', [x.dataset.ug]), d = document.createElement('div'); d.className = 'lht modal'; d.innerHTML = '<img alt="Gambar tugas"><button class="btn gold">Tutup</button>'; d.querySelector('img').src = g; d.querySelector('button').onclick = () => d.remove(); document.body.appendChild(d); } catch (e) { toast(e.message, true); } });
  b.querySelectorAll('[data-ud]').forEach(x => x.onclick = async () => {
    US.d = klTb(US.d, Number(x.dataset.ud));
    if (!US.mg || US.d < US.mg.mula || US.d > klTb(US.mg.mula, 6)) { US.mg = null; usDraw(); US.mg = await psApi('pusat', 'rosterMinggu', [US.d]).catch(() => null); }
    usDraw();
  });
  b.querySelectorAll('[data-ui]').forEach(x => x.onclick = async () => {
    x.disabled = true;
    try { await psApi('pusat', 'cutiIngat', [x.dataset.ui]); toast('Owner dah diingatkan'); x.textContent = 'Dah diingatkan'; } catch (e) { toast(e.message, true); x.disabled = false; }
  });
}

/* ---------- Employee of the Month (35_EOTM.gs) ----------
 * Staf / Dr: undi seminggu sekali (buka Jumaat). Staf nampak markah sendiri sahaja.
 * Owner: dedah markah dan umumkan hujung bulan.
 */
let EO = null, EOO = null, eoDedah = false;
function eoKotak() { return ''; }   // V47: EOTM dibuang
async function eoMuat() {
  if (!Sess.get().sids.pusat || !$('eoBox')) return;
  try { if (PS.win() === 'owner') EOO = await psApi('pusat', 'eotmOwner', []); else EO = await psApi('pusat', 'eotmSaya', []); eoDraw(); } catch (e) {}
}
function eoDraw() {
  const b = $('eoBox'); if (!b) return;
  if (PS.win() === 'owner') {
    const o = EOO; if (!o) return;
    const bl = BULAN[Number(o.bulan.slice(5, 7)) - 1] + ' ' + o.bulan.slice(0, 4);
    const isi = o.umum.length ? '<div class="small">Dah diumumkan: <b>' + esc(o.senarai.filter(x => o.umum.indexOf(x.e) >= 0).map(x => x.n).join(' dan ')) + '</b></div>'
      : !eoDedah ? '<div class="small" style="margin:4px 0 8px">' + o.minggu + ' minggu undian bulan ni. Markah disembunyi sampai anda tekan Dedah.</div><button class="btn ghost" data-eo="dedah" style="width:100%">Dedah markah</button>'
      : o.senarai.map(x => '<div class="eob"><span>' + esc(x.n) + (o.pemenang.indexOf(x.e) >= 0 ? ' 🏆' : '') + '</span><b>' + x.undi + '</b><small>lewat ' + x.lewat + ' · EL ' + x.el + '</small></div>').join('') +
        (o.pemenang.length ? '<button class="btn gold" data-eo="umum" style="width:100%;margin-top:8px">Umumkan + bonus RM' + o.bonus + (o.pemenang.length > 1 ? ' (dibahagi ' + o.pemenang.length + ')' : '') + '</button><div class="small" style="margin-top:4px">Semua dapat Updates nama pemenang sahaja. Bonus masuk gaji bulan ni. Seri: kurang lewat, kemudian kurang EL.</div>' : '<div class="small">Belum ada undian.</div>');
    b.innerHTML = '<div class="card"><b>🏆 Employee of the Month · ' + esc(bl) + '</b>' + isi + '</div>';
  } else {
    const z = EO; if (!z) return;
    const undi = z.dahUndi ? '<div class="small" style="margin-top:4px">✓ Anda dah undi minggu ni. Undian seterusnya buka Jumaat.</div>'
      : '<div class="small" style="margin:4px 0 6px">Siapa paling perform minggu ni? Undian rahsia.</div><select class="in" id="eoC"><option value="">— pilih staf —</option>' + z.calon.map(c => '<option value="' + esc(c.e) + '">' + esc(c.n) + '</option>').join('') + '</select><button class="btn gold" data-eo="undi" style="width:100%;margin-top:6px">Undi</button>';
    b.innerHTML = '<div class="card' + (z.dahUndi ? '' : ' eon') + '"><div class="usn"><b>🏆 Employee of the Month</b>' + (z.skor !== null ? '<i class="ub a">' + z.skor + ' undi anda</i>' : '') + '</div>' +
      (z.umum.length ? '<div class="small">Bulan lepas / bulan ni: <b>' + esc(z.umum.join(' dan ')) + '</b></div>' : '') + undi + '</div>';
  }
  b.querySelectorAll('[data-eo]').forEach(x => x.onclick = async () => {
    const k = x.dataset.eo;
    if (k === 'dedah') { eoDedah = true; return eoDraw(); }
    if (k === 'undi') { const e = $('eoC').value; if (!e) return toast('Pilih staf dulu', true); x.disabled = true; try { EO = await psApi('pusat', 'eotmUndi', [e]); toast('Undian diterima. Terima kasih!'); eoDraw(); } catch (er) { toast(er.message, true); x.disabled = false; } }
    if (k === 'umum') { if (!confirm('Umumkan pemenang dan masukkan bonus dalam gaji bulan ni?')) return; x.disabled = true; try { EOO = await psApi('pusat', 'eotmUmum', []); toast('Diumumkan. Semua dapat Updates.'); eoDraw(); } catch (er) { toast(er.message, true); x.disabled = false; } }
  });
}

/* ---------- Ringkasan pagi owner (40_RingkasanPagi.gs) ----------
 * Kad di Utama owner. Sama dengan Updates yang dihantar sekitar 7 pagi. Setting → Operation: RINGKAS_PAGI, RINGKAS_JAM.
 */
function rpKotak() { return '<div id="rpBox"></div>'; }
async function rpMuat() {
  if (!Sess.get().sids.pusat) return; const b = $('rpBox'); if (!b) return;
  const t = await psApi('pusat', 'ringkasanSaya', []).catch(() => ''); if (!t || !$('rpBox')) return;
  $('rpBox').innerHTML = '<div class="card rpk"><b>☀️ Ringkasan hari ni</b><div class="rpt">' + esc(t).replace(/\n/g, '<br>') + '</div>' +
    '<details class="rmk" id="rmBox"><summary>📊 Ringkasan minggu lepas</summary><div class="rpt" id="rmT">Memuat…</div></details></div>';
  $('rmBox').ontoggle = async () => { if (!$('rmBox').open || $('rmBox').dataset.ok) return; $('rmBox').dataset.ok = 1; const m = await psApi('pusat', 'ringkasanMingguSaya', []).catch(e => 'Tak dapat dimuat: ' + e.message); if ($('rmT')) $('rmT').innerHTML = esc(m).replace(/\n/g, '<br>'); };   // 53_RingkasanMinggu
}

/* ---------- Log hari ni (V64, 62_LogHari.gs) ----------
 * Owner › Utama › Hari ini: catat apa yang berlaku hari tu (kastam datang, SSM datang, pembekal hantar…). */
function lhKotak() { return '<div id="lhBox"><div class="card"><b>📝 Log hari ni</b><div class="muted">Memuat…</div></div></div>'; }
function lhLukis(L, ralat) {
  if (!$('lhBox')) return;
  $('lhBox').innerHTML = '<div class="card lhk"><b>📝 Log hari ni</b>' +
    '<form id="lhF" style="margin-top:10px"><div style="display:flex;gap:8px"><input class="in" id="lhT" maxlength="1000" placeholder="Apa yang berlaku? Lawatan: tulis arahan / teguran" style="flex:1 1 auto;min-width:0;width:auto"><button class="btn gold" style="flex:0 0 56px;width:56px;margin:0">+</button></div>' +
    '<input class="in" id="lhP" list="lhPL" maxlength="30" placeholder="Lawatan dari? (pilihan: CKAPS, SSM, Bomba…)" style="margin-top:6px"><datalist id="lhPL">' + ['CKAPS', 'SSM', 'BOMBA', 'MOH', 'JKKP', 'LHDN', 'MBK', 'PERKESO'].map(p => '<option value="' + p + '">').join('') + '</datalist></form>' +
    (ralat ? '<div class="muted" style="margin-top:8px">' + esc(ralat) + '</div>' : !L.length ? '<div class="muted" style="margin-top:8px">Belum ada catatan hari ni.</div>' :
      '<div style="margin-top:8px">' + L.map(x => '<div class="row" style="justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid #eee"><span><b>' + esc(x.masa) + '</b> ' + (x.pihak ? '<span class="chip dark">' + esc(x.pihak) + '</span> ' : '') + esc(x.t) + '<br><small class="muted">' + esc(x.oleh) + '</small></span><button class="btn ghost" data-lhb="' + esc(x.id) + '" aria-label="Buang" style="min-height:32px;padding:0 10px">×</button></div>').join('') + '</div>') + '</div>';
  $('lhF').onsubmit = async e => { e.preventDefault(); const t = $('lhT').value.trim(); if (!t) return; $('lhT').disabled = true;
    try { lhLukis(await psApi('pusat', 'logTambah', [t, ($('lhP') || {}).value || ''])); toast('Dicatat'); } catch (er) { toast(er.message, true); $('lhT').disabled = false; } };
  document.querySelectorAll('[data-lhb]').forEach(b => b.onclick = async () => { if (!confirm('Buang catatan ni?')) return;
    try { lhLukis(await psApi('pusat', 'logBuang', [b.dataset.lhb])); } catch (er) { toast(er.message, true); } });
}
async function lhMuat() {
  if (!Sess.get().sids.pusat || !$('lhBox')) return;
  try { lhLukis(await psApi('pusat', 'logHari', [])); } catch (e) { lhLukis([], /tiada|Fungsi/i.test(e.message) ? 'Perlu Pusat v62 (deploy di laptop).' : e.message); }
}

/* ---------- Marketing minggu ni (V70): satu baris maklumat, data dari app Marketing ---------- */
function mkKotak() { return '<div id="mkBox"></div>'; }
async function mkMuatR() {
  const s = Sess.get() || {sids: {}}; if (!s.sids.marketing || !$('mkBox')) return;
  const d = LAJU.hari(), x = new Date(d + 'T12:00:00Z'), m0 = new Date(x - ((x.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10), m1 = new Date(Date.parse(m0 + 'T12:00:00Z') + 6 * 864e5).toISOString().slice(0, 10);
  try {
    const B = [...new Set([m0.slice(0, 7), m1.slice(0, 7)])], P = await Promise.all(B.map(b => psApi('marketing', 'getPortal', [b]).catch(() => null))), seen = {}, K = {vid: 0, kes: 0, sim: 0};
    P.filter(Boolean).forEach(p => ((p.planner || {}).slots || []).forEach(z => { if (!z.id || seen[z.id] || z.tarikh < m0 || z.tarikh > m1) return; seen[z.id] = 1;
      K[/video|edukasi/i.test(z.jenis) ? 'vid' : /kes|before|after/i.test(z.jenis) ? 'kes' : 'sim']++; }));
    const n = ['vid', 'kes', 'sim'].filter(k => K[k] >= 1).length, t = k => (K[k] >= 1 ? '✓' : '○');
    if ($('mkBox')) $('mkBox').innerHTML = '<div class="card" style="padding:12px 14px"><b>📣 Marketing minggu ni: ' + n + '/3</b><div class="muted" style="margin-top:4px">' + t('vid') + ' Video · ' + t('kes') + ' Clinical case · ' + t('sim') + ' Simpan</div></div>';
  } catch (e) {}
}

/* ---------- V74: Ringkasan hari ni (Owner) ikut tempat kerja ----------
 * Surgery · Counter · Lab · Manager · Off / cuti · Kerosakan · Content minggu ni. Data: rosterRingkas (Pusat), Pending (rosak), Marketing. */
const OR = {r: null, mk: null, rosak: null};
function orKotak() { return '<div id="orBox"><div class="card rpk"><b>☀️ Ringkasan hari ni</b><div class="muted">Memuat…</div></div></div>'; }
function orLukis() {
  if (!$('orBox')) return; const r = OR.r, nm = a => a && a.length ? a.map(esc).join(' / ') : '—', bar = (k, v, x) => '<div class="orl' + (x ? ' ' + x : '') + '"><span>' + k + '</span><b>' + v + '</b></div>';
  let h = '<div class="card rpk"><b>☀️ Ringkasan hari ni</b><div class="orw">';
  if (!r) h += '<div class="muted">Memuat roster…</div>';
  else if (r.tutup) h += '<div class="muted">Klinik tutup' + (r.phNama ? ' · ' + esc(r.phNama) : '') + '.</div>';
  else {
    const S = r.sur || {};
    (S.kol || []).forEach(k => { h += bar(esc(k.s.replace(/^S(\d)/, 'Surgery $1').replace('SURGERY', 'Surgery')), nm((k.dr || []).concat(k.as || []))); });
    ['Counter', 'Lab'].forEach(k => { const z = (S.lain || []).find(y => y.t === k); h += bar(k, z ? nm(z.n) : '—'); });
    h += bar('Manager', nm(S.mgr));
    h += bar('Off / cuti', S.off && S.off.length ? S.off.map(esc).join(', ') : '—');
  }
  h += bar('Kerosakan', OR.rosak == null ? '…' : OR.rosak.length ? OR.rosak.map(esc).join(' · ') : 'Tiada', OR.rosak && OR.rosak.length ? 'r' : '');
  if (OR.mk) h += bar('Post minggu ni', OR.mk);
  if (r && r.amaran && r.amaran.length) h += '<div class="am a" style="margin-top:8px">' + r.amaran.map(a => '<div>' + esc(a) + '</div>').join('') + '</div>';
  h += '</div><details class="rmk" id="rmBox"><summary>📊 Ringkasan minggu lepas</summary><div class="rpt" id="rmT">Memuat…</div></details></div>' +
    '<style>.orw{margin-top:8px}.orl{display:flex;gap:10px;padding:7px 0;border-top:1px solid #f2f2f2;font-size:14px}.orl:first-child{border-top:0}.orl span{flex:0 0 112px;color:#666;font-weight:700}.orl b{flex:1;font-weight:700}.orl.r b{color:#b91c1c}</style>';
  $('orBox').innerHTML = h;
  $('rmBox').ontoggle = async () => { if (!$('rmBox').open || $('rmBox').dataset.ok) return; $('rmBox').dataset.ok = 1; const m = await psApi('pusat', 'ringkasanMingguSaya', []).catch(e => 'Tak dapat dimuat: ' + e.message); if ($('rmT')) $('rmT').innerHTML = esc(m).replace(/\n/g, '<br>'); };
}
async function orMuat() {
  orLukis();
  psApi('pusat', 'rosterRingkas', []).then(r => { OR.r = r; orLukis(); }).catch(() => {});
  const s = Sess.get() || {sids: {}}; if (!s.sids.marketing) return;
  const d = LAJU.hari(), x = new Date(d + 'T12:00:00Z'), m0 = new Date(x - ((x.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10), m1 = new Date(Date.parse(m0 + 'T12:00:00Z') + 6 * 864e5).toISOString().slice(0, 10);
  try {
    const B = [...new Set([m0.slice(0, 7), m1.slice(0, 7)])], P = await Promise.all(B.map(b => psApi('marketing', 'getPortal', [b]).catch(() => null))), seen = {}, K = {vid: 0, kes: 0, sim: 0};
    P.filter(Boolean).forEach(p => ((p.planner || {}).slots || []).forEach(z => { if (!z.id || seen[z.id] || z.tarikh < m0 || z.tarikh > m1) return; seen[z.id] = 1;
      K[/video|edukasi/i.test(z.jenis) ? 'vid' : /kes|before|after/i.test(z.jenis) ? 'kes' : 'sim']++; }));
    const t = (k, n) => (K[k] ? '✓ ' : '✗ ') + n;
    OR.mk = t('vid', 'Video') + ' · ' + t('kes', 'Clinical case') + ' · ' + t('sim', 'Simpan'); orLukis();
  } catch (e) {}
}
function orRosak() { OR.rosak = ((PD.srv && PD.srv.list) || []).filter(x => x.k === 'rosak').map(x => x.t || 'Rosak'); orLukis(); }
