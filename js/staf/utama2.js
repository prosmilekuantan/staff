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
  US.mg = mg; US.me = me; US.cu = cu; US.tg = tg; usDraw();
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
  return '<div class="card"><b>Baki saya</b><div class="small" style="margin:2px 0 6px">Tahun ' + HOME.date.slice(0, 4) + '</div>' + (h || '<div class="muted">Tak dapat dimuat</div>') + '</div>';
}
/* ---------- Tugas harian: staf tekan Siap (+ gambar pilihan), pemeriksa tekan OK ---------- */
function usTugas() {
  const t = US.tg; if (!t) return '';
  const p = s => { const q = String(s).split(' | '); return '<div class="utr"><b>Responsibility:</b> ' + esc(q[0] || '-') + '</div><div class="utr"><b>Cleaning:</b> ' + esc(q[1] || '-') + '</div>'; };
  let h = '';
  if (t.saya) {
    const s = t.saya, st = s.ok ? '<i class="ub c">OK · ' + esc(s.ok) + '</i>' : s.siap ? '<i class="ub a">Menunggu semakan</i>' : '';
    h += '<div class="card utg"><div class="usn"><b>Tugas saya hari ni</b>' + st + '</div>' + p(s.tugas) +
      (s.ok ? '' : '<div class="utf"><input type="file" id="utF" accept="image/*" capture="environment" hidden><div id="utFb"></div><button class="btn ghost sm" onclick="$(\'utF\').click()">' + (US.foto ? 'Tukar gambar' : '📷 Tambah gambar (pilihan)') + '</button><button class="btn gold" data-us="1">' + (s.siap ? 'Siap semula' : 'Siap') + '</button></div>') +
      (t.pemeriksa ? '<div class="small" style="margin-top:4px">Pemeriksa hari ni: ' + esc(t.pemeriksa) + '</div>' : '') + '</div>';
  }
  if (t.semak && t.semak.length) {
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
