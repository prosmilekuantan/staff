// COGS: muat data dari server, simpan automatik (owner), hantar harga untuk kelulusan (manager),
// tambah / padam rawatan, bahan dan kos tetap.
const KUNCI = ['S', 'OH', 'M', 'T', 'PK', 'PR'];
let SAVED = {}, ME = {}, KS = [];

async function api(fn, ...args) {
  try { return await psApi('cogs', fn, args); }
  catch (e) { toast(e.message, true); throw e; }
}
function toast(msg, err) {
  const t = $('toast'); t.textContent = msg; t.className = 'toast on' + (err ? ' err' : '');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.className = 'toast', 3500);
}
const state = () => ({S, OH, M: Object.fromEntries(Object.entries(M).map(([k, m]) => { const c = {...m}; delete c.pend; return [k, c]; })), T, PK, PR});
function snapshot() { const s = state(); KUNCI.forEach(k => SAVED[k] = JSON.stringify(s[k])); }

// Owner: simpan kunci yang berubah, 0.8 saat lepas berhenti menaip
let tSave;
function autoSave() {
  if (ME.peranan !== 'OWNER') return;
  clearTimeout(tSave);
  tSave = setTimeout(async () => {
    const s = state(), ubah = KUNCI.filter(k => JSON.stringify(s[k]) !== SAVED[k]);
    if (!ubah.length) return;
    $('saveN').textContent = 'Menyimpan…';
    try {
      for (const k of ubah) { await api('saveCogs', k, s[k]); SAVED[k] = JSON.stringify(s[k]); }
      $('saveN').textContent = 'Disimpan ✓';
    } catch (e) { $('saveN').textContent = 'Tak disimpan, cuba lagi'; }
  }, 800);
}
// Manager: harga bahan yang diubah → senarai kelulusan owner
let tPend;
function hantarPend() {
  clearTimeout(tPend);
  tPend = setTimeout(async () => {
    for (const [k, m] of Object.entries(M)) {
      const p = m.pend ? JSON.stringify(m.pend) : '';
      if (p === (hantarPend.lepas[k] || '')) continue;
      await api('hantarHarga', k, m.pend ? (m.pend.pk ?? m.pk) : null, m.pend ? (m.pend.q ?? m.q) : null);
      hantarPend.lepas[k] = p;
    }
    $('saveN').textContent = 'Dihantar untuk kelulusan owner ✓';
  }, 800);
}
hantarPend.lepas = {};

function isiPilihan() {
  const g = {};   // ikut kategori Kumodent
  T.forEach((t, i) => (g[t.kat || 'Lain-lain'] = g[t.kat || 'Lain-lain'] || []).push(`<option value="${i}">${esc(t.n)}</option>`));
  const o = Object.keys(g).sort().map(k => `<optgroup label="${esc(k)}">${g[k].join('')}</optgroup>`).join('');
  $('tSel').innerHTML = o; $('qT').innerHTML = o;
  $('tSel').value = cur; $('tName').value = T[cur] ? T[cur].n : '';
}
function padamRawatan(i) {
  if (T.length <= 1) return toast('Kena ada sekurang-kurangnya satu rawatan', true);
  T.splice(i, 1);
  PK.od = PK.od.filter(x => x !== i).map(x => x > i ? x - 1 : x);
  PR.forEach(p => { p.it = p.it.filter(y => y.i !== i); p.it.forEach(y => { if (y.i > i) y.i--; }); });
  cur = 0; qi = 0; qp = Math.round(T[0].p); isiPilihan(); all();
}

function bindTambah() {
  $('tName').oninput = e => { T[cur].n = e.target.value; const o = $('tSel').querySelector(`option[value="${cur}"]`), q = $('qT').querySelector(`option[value="${cur}"]`); if (o) o.textContent = e.target.value; if (q) q.textContent = e.target.value; renderCalc(); renderSum(); };
  $('tSel').addEventListener('change', () => { $('tName').value = T[cur].n; });
  $('tNewB').onclick = () => {
    const n = $('tNew').value.trim(); if (!n) return toast('Taip nama rawatan', true);
    T.push({n, kat: 'Lain-lain', k: 0, p: 100, min: 30, lab: 0, dc: 30, sc: 0, r: []}); cur = T.length - 1; $('tNew').value = '';
    isiPilihan(); all(); toast('Rawatan ditambah. Isi harga, masa & resipi.');
  };
  let sah = false;
  $('tDel').onclick = () => {
    if (!sah) { sah = true; $('tDel').textContent = 'Tekan sekali lagi untuk padam "' + T[cur].n + '"'; return; }
    sah = false; $('tDel').textContent = '× Padam rawatan ini'; padamRawatan(cur);
  };
  $('mB').onclick = () => {
    const n = $('mN').value.trim(), pk = +$('mP').value, q = +$('mQ').value, u = $('mU').value.trim() || 'unit';
    if (!n || !(pk > 0) || !(q > 0)) return toast('Isi nama, harga pek dan isi pek', true);
    M['m' + Date.now().toString(36)] = {n, pk, q, u}; ['mN', 'mP', 'mQ', 'mU'].forEach(id => $(id).value = ''); all();
  };
  $('matT').addEventListener('click', e => {
    const k = e.target.dataset.mx; if (!k) return;
    const guna = T.filter(t => t.r.some(r => r[0] === k)).map(t => t.n);
    if (guna.length) return toast('Masih dalam resipi: ' + guna.join(', '), true);
    delete M[k]; all();
  });
  $('ohT').addEventListener('click', e => { const i = e.target.dataset.ohx; if (i != null) { OH.splice(+i, 1); all(); } });
}

async function start() {
  let d;
  try { d = await api('getCogs'); } catch (e) {
    document.querySelector('main').innerHTML = '<div class="card">Tak dapat buka COGS. ' + esc(e.message) + '</div>'; return;
  }
  ME = d.me; ({S, OH, M, T, PK, PR} = d.data); KS = d.data.KS || [];
  Object.entries(d.pend || {}).forEach(([k, p]) => { if (M[k]) M[k].pend = {pk: p.pk, q: p.q}; });
  role = ME.peranan === 'OWNER' ? 'owner' : 'mgr';
  buildSET(); snapshot();
  ps = PR.findIndex(p => !p.done); if (ps < 0) ps = 0;
  qp = T[0] ? Math.round(T[0].p) : 0;
  $('roleTag').textContent = role === 'owner' ? 'Owner' : 'Manager';
  $('roleN').textContent = role === 'owner' ? 'Owner: boleh edit semua. Simpan automatik.' : 'Manager: view sahaja. Harga bahan boleh key in, tapi perlu kelulusan owner. Gaji staf tersembunyi.';
  document.querySelector('[data-t=wif]').style.display = role === 'owner' ? '' : 'none';
  document.querySelectorAll('.own-only').forEach(el => el.style.display = role === 'owner' ? '' : 'none');
  isiPilihan(); bindAll(); bindTambah(); bindSambung(); all(); muatSambung();
  ['input', 'change', 'click'].forEach(ev => document.addEventListener(ev, () => role === 'owner' ? autoSave() : null));
  $('matT').addEventListener('input', () => { if (role !== 'owner') hantarPend(); });
}
