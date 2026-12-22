// PROSmile: Ortho (V38) · laptop. Pills Braces / Aligner / Setting (owner). Server: Apps Script Ortho sendiri (APP_CONFIG.API.ortho).
// Senarai pesakit + tambah pesakit + Log patient masih dari Pusat (listPesakit, tambahPesakit, nota).
// Kotak ringkasan boleh klik (Aktif / Perlu follow up / Cadang terminate / Batch seterusnya / Semua) → senarai → klik baris → butiran + trail.
// Dr & owner: Daftar pesakit, Rekod lawatan, Ubah butiran. CS & Manager: tengok, Follow up (Respon / Tiada respon), WhatsApp.
// Owner & Manager: Terminate / Selesai / Aktif semula. Peraturan hari di Setting → Operation (ORTHO_*, ALIGNER_*).
let OT = {d: null, jenis: 'Braces', tapis: 'Perlu follow up', cari: '', buka: null, log: null, pt: null, daftar: false, pilih: null};
const otBusy = async fn => { $('busy').classList.add('on'); try { return await fn(); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); } };
const otWa = (t, n) => { const d = String(t || '').replace(/\D/g, ''); return d ? 'https://wa.me/' + (d[0] === '0' ? '6' + d : d) + '?text=' + encodeURIComponent('Salam ' + n + ', ini PROSmile Kuantan. ') : ''; };
const otTk = d => d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(2, 4) : '–';
V.ortho = {tab: 'ortho', async render() {
  const s = (location.hash.split('/')[1] || ''); if (s === 'Aligner' || s === 'Braces') OT.jenis = s;
  if (!Sess.get().sids.ortho) return page(bar('Ortho') + '<div class="view"><div class="card">Ortho belum aktif untuk akaun ni.<br><br>1. Owner hidupkan Ortho untuk anda di Employee.<br>2. Kemudian log keluar dan log masuk semula.</div></div>');
  page(bar('Ortho', 'Braces dan aligner') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  try { OT.d = await psApi('ortho', 'senarai', []); } catch (e) { return page(bar('Ortho') + '<div class="view"><div class="card">' + esc(e.message) + '</div></div>'); }
  otDraw();
}};
function otGrup() {
  const L = OT.d.list.filter(r => r.jenis === OT.jenis), A = L.filter(r => r.status === 'Aktif');
  const G = [['Perlu follow up', A.filter(r => r.fu && !r.terminate)], ['Cadang terminate', A.filter(r => r.terminate)]];
  if (OT.jenis === 'Aligner') G.push(['Batch seterusnya', A.filter(r => r.batch)]);
  G.unshift(['Aktif', A]); G.push(['Semua', L]); return G;
}
function otDraw() {
  const D = OT.d, G = otGrup(), cur = (G.find(g => g[0] === OT.tapis) || G[1] || G[0]), q = OT.cari.toLowerCase();
  const L = cur[1].filter(r => !q || (r.nama + ' ' + r.dr + ' ' + r.pakej).toLowerCase().indexOf(q) >= 0).sort((a, b) => String(a.due || 'z').localeCompare(String(b.due || 'z')));
  page(bar('Ortho', 'Braces dan aligner') + '<div class="view ot">' +
    '<div class="pills">' + ['Braces', 'Aligner'].concat(D.owner ? ['Setting'] : []).map(j => '<button class="pill' + (j === OT.jenis ? ' on' : '') + '" data-oj="' + j + '">' + j + '</button>').join('') + (D.edit ? '<button class="btn gold sm" id="otD" style="margin-left:auto">+ Daftar ' + OT.jenis + '</button>' : '') + '</div>' +
    (OT.daftar ? otForm() : '') +
    '<div class="orb">' + G.map(g => '<button class="orbx' + (g[0] === cur[0] ? ' on' : '') + (g[0] === 'Cadang terminate' && g[1].length ? ' red' : '') + '" data-ot="' + esc(g[0]) + '"><b>' + g[1].length + '</b><span>' + esc(g[0]) + '</span></button>').join('') + '</div>' +
    '<div class="card"><div class="rth"><b>' + esc(cur[0]) + ' · ' + OT.jenis + '</b><input class="in" id="otQ" placeholder="Cari nama / Dr / pakej" value="' + esc(OT.cari) + '" style="max-width:240px"></div>' +
    (L.length ? '<table class="ott"><thead><tr><th>Pesakit</th><th>Dr</th><th>' + (OT.jenis === 'Braces' ? 'Lawatan akhir' : 'Set') + '</th><th>Due</th><th></th></tr></thead><tbody>' + L.map(r => {
      const lewat = r.due && r.due <= klIniC() ? '<br><small class="red">' + esc(r.sebab || 'lewat') + '</small>' : r.sebab ? '<br><small class="red">' + esc(r.sebab) + '</small>' : '';
      return '<tr data-or="' + esc(r.id) + '" class="' + (OT.buka === r.id ? 'on' : '') + '"><td><b>' + esc(r.nama) + '</b><br><small>' + esc(r.pakej || '') + (r.status !== 'Aktif' ? ' · ' + esc(r.status) : '') + (r.tr ? ' · ' + r.tr + 'x tiada respon' : '') + '</small></td><td>' + esc(r.dr) + '</td>' +
        '<td>' + (OT.jenis === 'Braces' ? otTk(r.akhir) : r.setD + ' / ' + (r.setJ || '?') + '<br><small>kutip ' + otTk(r.kutip) + '</small>') + '</td><td>' + otTk(r.due) + lewat + (r.batch ? '<br><small class="red">Batch due ' + otTk(r.batchTarikh) + '</small>' : '') + '</td>' +
        '<td>' + (r.tel ? '<a class="btn ghost sm" target="_blank" href="' + otWa(r.tel, r.nama) + '" onclick="event.stopPropagation()">WA ' + (OT.jenis === 'Braces' ? 'Braces' : 'Aligner') + '</a>' : '') + '</td></tr>' + (OT.buka === r.id ? '<tr class="otx"><td colspan="5">' + otButir(r) + '</td></tr>' : '');
    }).join('') + '</tbody></table>' : '<div class="muted">Tiada pesakit dalam senarai ni.</div>') + '</div>' +
    '<div class="small">Braces: review setiap ' + D.set.review + ' hari, cadang terminate bila ' + D.set.tr + 'x tiada respon atau lawatan akhir > ' + D.set.tamat + ' hari. Aligner: follow up bila tak kutip > ' + D.set.kutip + ' hari, batch seterusnya ' + D.set.batch + ' hari selepas issue / batch. Ubah di Setting → Operation.</div></div>');
  otOn();
}
const klIniC = () => { const d = new Date(Date.now() + 8 * 36e5); return d.toISOString().slice(0, 10); };
function otButir(r) {
  const D = OT.d, lw = D.lawat[r.jenis];
  return '<div class="otb"><div class="otc"><div class="small">Mula ' + otTk(r.mula) + ' · Tel ' + esc(r.tel || '–') + (r.nota ? ' · ' + esc(r.nota) : '') + '</div>' +
    (r.status === 'Aktif' ? '<div class="otf"><b>Follow up</b><input class="in" id="ofN" placeholder="Nota (pilihan)"><div class="rtb"><button class="btn ghost sm" data-fu="Respon">Respon</button><button class="btn ghost sm" data-fu="Tiada respon">Tiada respon</button></div></div>' : '') +
    (D.edit && r.status === 'Aktif' ? '<div class="otf"><b>Rekod lawatan</b><div class="srg"><input class="in" type="date" id="olT" value="' + klIniC() + '"><select class="in" id="olJ">' + lw.map((x, i) => '<option' + (i === 1 ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></div>' +
      (r.jenis === 'Aligner' ? '<div class="srg"><input class="in" type="number" id="olS" min="1" placeholder="Set diberi hingga #"><label class="small"><input type="checkbox" id="olB"> Batch baru dimulakan (lab)</label></div>' : '') +
      '<input class="in" id="olN" placeholder="Nota (wire, IPR, dsb.)"><button class="btn gold sm" id="olK" style="width:100%">Simpan lawatan</button></div>' : '') +
    (D.edit ? '<details class="udd"><summary>Ubah butiran</summary><div class="srg"><input class="in" id="ouP" list="otPk" value="' + esc(r.pakej || '') + '" placeholder="Pakej"><input class="in" id="ouT" value="' + esc(r.tel || '') + '" placeholder="Telefon"></div>' + (r.jenis === 'Aligner' ? '<input class="in" type="number" id="ouS" value="' + (r.setJ || '') + '" placeholder="Jumlah set">' : '') + '<input class="in" id="ouN" value="' + esc(r.nota || '') + '" placeholder="Nota"><button class="btn ghost sm" id="ouK">Simpan</button></details>' : '') +
    (D.putus || D.edit ? '<div class="rtb">' + (r.status === 'Aktif' ? (D.putus ? '<button class="btn ghost sm" data-st="Terminate">Terminate</button>' : '') + '<button class="btn ghost sm" data-st="Selesai">Tanda selesai</button>' : '<button class="btn ghost sm" data-st="Aktif">Aktif semula</button>') + '</div>' : '') + '</div>' +
    '<div class="otc"><b>Trail</b>' + (OT.log ? (OT.log.length ? '<ul class="akl">' + OT.log.map(l => '<li><b>' + esc(l.a) + '</b> <small>· ' + esc(l.o) + ' · ' + otTk(l.t) + '</small>' + (l.x ? '<div class="small">' + esc(l.x) + '</div>' : '') + '</li>').join('') + '</ul>' : '<div class="muted">Tiada rekod.</div>') : '<div class="muted">Memuat…</div>') + '</div></div>';
}
function otForm() {
  const D = OT.d, p = OT.pilih;
  return '<div class="card"><b>Daftar ' + OT.jenis + '</b>' +
    (p ? '<div class="rth" style="margin:6px 0"><span>Pesakit: <b>' + esc(p[1]) + '</b></span><button class="btn ghost sm" id="otX">Tukar</button></div>' :
      '<input class="in" id="otPQ" placeholder="Cari nama pesakit (senarai Kumodent)…"><div id="otPH"></div><details class="udd"><summary>Pesakit baru (belum ada dalam senarai)</summary><div class="srg"><input class="in" id="otNN" placeholder="Nama penuh"><input class="in" id="otNT" placeholder="Telefon"></div><button class="btn ghost sm" id="otNB">Tambah pesakit</button></details>') +
    '<div class="srg"><label class="lb">Tarikh ' + (OT.jenis === 'Braces' ? 'bond' : 'issue') + '<input class="in" type="date" id="odM" value="' + klIniC() + '"></label><label class="lb">Dr<select class="in" id="odD">' + (D.dr || []).map(n => '<option>' + esc(n) + '</option>').join('') + '</select></label></div>' +
    '<div class="srg"><label class="lb">Pakej<input class="in" id="odP" list="otPk" placeholder="Pilih / taip"></label>' + (OT.jenis === 'Aligner' ? '<label class="lb">Jumlah set (U/L terbesar)<input class="in" type="number" id="odS" min="1"></label>' : '<label class="lb">Telefon (kalau lain)<input class="in" id="odT"></label>') + '</div>' +
    '<label class="lb">Nota<input class="in" id="odN"></label><datalist id="otPk">' + ((D.set || {}).pakej || []).map(x => '<option value="' + esc(x) + '">').join('') + '</datalist>' +
    '<div class="rtb"><button class="btn ghost" id="odB">Batal</button><button class="btn gold" id="odK">Daftar</button></div></div>';
}
function otOn() {
  const on = (s, fn) => document.querySelectorAll('.view ' + s).forEach(b => b.onclick = e => fn(b, e));
  on('[data-oj]', b => { if (b.dataset.oj === 'Setting') return otSet(); OT.jenis = b.dataset.oj; OT.buka = null; OT.daftar = false; otDraw(); });
  on('[data-ot]', b => { OT.tapis = b.dataset.ot; OT.buka = null; otDraw(); });
  $('otQ').oninput = e => { OT.cari = e.target.value; const p = e.target.selectionStart; otDraw(); $('otQ').focus(); $('otQ').setSelectionRange(p, p); };
  on('tr[data-or]', async b => { const id = b.dataset.or; if (OT.buka === id) { OT.buka = null; return otDraw(); } OT.buka = id; OT.log = null; otDraw(); OT.log = await psApi('ortho', 'log', [id]).catch(() => []); if (OT.buka === id) otDraw(); });
  const r = OT.d.list.find(x => x.id === OT.buka), sim = async (fn, a, msg) => otBusy(async () => { OT.d = await psApi('ortho', fn, [a]); otNota(r, msg, a); OT.log = r ? await psApi('ortho', 'log', [r.id]).catch(() => []) : null; toast(msg); otDraw(); });
  on('[data-fu]', b => sim('fu', {id: r.id, hasil: b.dataset.fu, nota: $('ofN').value}, 'Follow up direkod'));
  if ($('olK')) $('olK').onclick = () => sim('lawatan', {id: r.id, tarikh: $('olT').value, jenis: $('olJ').value, nota: $('olN').value, setDiberi: $('olS') ? Number($('olS').value || 0) : 0, batchBaru: $('olB') ? $('olB').checked : false}, 'Lawatan disimpan');
  if ($('ouK')) $('ouK').onclick = () => sim('ubah', Object.assign({id: r.id, pakej: $('ouP').value, tel: $('ouT').value, nota: $('ouN').value}, $('ouS') ? {setJumlah: $('ouS').value} : {}), 'Butiran disimpan');
  on('[data-st]', b => { const st = b.dataset.st; if (!confirm(st + ' rekod ' + r.nama + '?')) return; sim('status', {id: r.id, status: st, nota: ''}, 'Status: ' + st); });
  if ($('otD')) $('otD').onclick = e => { e.preventDefault(); e.stopPropagation(); OT.daftar = !OT.daftar; OT.pilih = null; try { otDraw(); } catch (er) { console.error(er); toast('Ralat: ' + er.message, true); } if (OT.daftar) otPt().catch(er => toast(er.message, true)); };
  if (OT.daftar) {
    if ($('odB')) $('odB').onclick = () => { OT.daftar = false; otDraw(); };
    if ($('otX')) $('otX').onclick = () => { OT.pilih = null; otDraw(); otPt(); };
    if ($('otPQ')) $('otPQ').oninput = otHasil;
    if ($('otNB')) $('otNB').onclick = () => otBusy(async () => { const p = await psApi('pusat', 'tambahPesakit', [$('otNN').value, $('otNT').value]); OT.pilih = p; OT.tel = $('otNT').value; otDraw(); });
    $('odK').onclick = () => { if (!OT.pilih) return toast('Pilih pesakit dulu', true);
      otBusy(async () => { const P = OT.pilih; OT.d = await psApi('ortho', 'tambah', [{pid: P[0], nama: P[1], jenis: OT.jenis, mula: $('odM').value, dr: $('odD').value, pakej: $('odP').value, setJumlah: $('odS') ? $('odS').value : '', tel: $('odT') ? $('odT').value : OT.tel || '', nota: $('odN').value}]); OT.daftar = false; OT.tapis = 'Aktif'; psApi('pusat', 'nota', [P[0], 'Ortho: daftar ' + OT.jenis]).catch(() => {}); toast('Didaftar'); otDraw(); }); };
  }
}
async function otPt() { if (!OT.pt) OT.pt = await psApi('pusat', 'listPesakit', []).catch(e => { toast('Senarai pesakit: ' + e.message, true); return null; }); otHasil(); }
function otHasil() {
  const b = $('otPH'), q = ($('otPQ') || {}).value || ''; if (!b) return;
  const w = q.trim().toLowerCase().split(/\s+/).filter(Boolean), L = !w.length ? [] : (OT.pt || []).filter(p => w.every(x => String(p[1]).toLowerCase().indexOf(x) >= 0)).slice(0, 6);
  b.innerHTML = !w.length ? '' : !OT.pt ? '<div class="muted">Memuat senarai pesakit…</div>' : L.length ? '<div class="hsl">' + L.map((p, i) => '<button data-pp="' + i + '"><b>' + esc(p[1]) + '</b> <small>' + esc(p[3] ? 'akhir ' + p[3] : '') + '</small></button>').join('') + '</div>' : '<div class="muted">Tiada padanan. Guna "Pesakit baru".</div>';
  b.querySelectorAll('[data-pp]').forEach(x => x.onclick = () => { OT.pilih = L[Number(x.dataset.pp)]; otDraw(); });
}

/** Catat dalam Log patient Pusat (siapa buat apa pada pesakit ni). Senyap kalau gagal. */
function otNota(r, msg, a) { if (!r || !r.pid) return; const x = a.jenis || a.hasil || a.status || 'ubah butiran'; psApi('pusat', 'nota', [r.pid, 'Ortho ' + r.jenis + ': ' + x + (a.nota ? ' · ' + a.nota : '')]).catch(() => {}); }
/** Setting (owner): peraturan hari + pakej. Disimpan dalam Sheet Ortho (tab Setting); Pusat baca yang sama untuk Pending / Ringkasan. */
async function otSet() {
  page(bar('Ortho', 'Setting') + '<div class="view ot"><div class="card muted">Memuat…</div></div>');
  let S; try { S = await psApi('ortho', 'setting', []); } catch (e) { return toast(e.message, true); }
  page(bar('Ortho', 'Setting') + '<div class="view ot"><div class="pills"><button class="pill" id="osB">‹ Kembali</button></div><div class="card"><b>Peraturan Ortho</b>' +
    S.map(s => '<label class="lb">' + esc(s.n) + '<input class="in" id="os_' + s.k + '" value="' + esc(s.v) + '"' + (s.k === 'PAKEJ' ? '' : ' type="number" min="1"') + '></label>').join('') +
    '<button class="btn gold" id="osS" style="width:100%;margin-top:8px">Simpan</button></div></div>');
  $('osB').onclick = () => otDraw();
  $('osS').onclick = () => otBusy(async () => { const o = {}; S.forEach(s => { o[s.k] = $('os_' + s.k).value; }); await psApi('ortho', 'settingSimpan', [o]); OT.d = await psApi('ortho', 'senarai', []); toast('Setting Ortho disimpan'); otDraw(); });
}
