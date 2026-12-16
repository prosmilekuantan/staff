// Bayaran Dr: Settings owner — edit Tetapan / Potongan / Doktor / Akses tanpa buka sheet.
let S_DATA = null;
const S_TAB = [['TETAPAN', 'Tetapan'], ['POTONGAN', 'Potongan'], ['DOKTOR', 'Doktor'], ['AKSES', 'Akses']].filter(x => x[0] !== 'AKSES' || !APP_CONFIG.API.pusat);
const S_NOTA = {
  TETAPAN: 'BASIC = RM sejam. JAM = jam tetap setiap sesi. TIER = min net sales (RM) → komisen %. Ubah di sini, hari yang belum approved dikira semula.',
  POTONGAN: 'RM ditolak dari sales setiap unit SKU (contoh kos bahan / lab tetap). Lab fee BDL ikut kes, kaunter isi di skrin hari.',
  DOKTOR: 'Nama penuh mesti sama sebiji dengan "Sales Person" dalam Kumodent (huruf besar). Nama paparan dipakai dalam app.',
  AKSES: 'Siapa boleh buka Gaji Dr. Email huruf kecil. DOKTOR mesti pilih nama doktor.'
};
function sCols(j) {
  const ses = S_DATA.sesi, dr = S_DATA.DOKTOR.map(r => r[1]).filter(Boolean);
  return {
    TETAPAN: [['Kunci', 'sel', ['BASIC', 'JAM', 'TIER']], ['Sesi', 'sel', ['-'].concat(ses)], ['Nilai', 'num'], ['Komisen %', 'pct'], ['Nota', 'txt']],
    POTONGAN: [['SKU', 'sku'], ['Rawatan', 'txt'], ['Potongan RM seunit', 'num'], ['Nota', 'txt']],
    DOKTOR: [['Nama penuh (Kumodent)', 'txt'], ['Nama paparan', 'txt'], ['Sesi biasa', 'sel', ses], ['Aktif', 'chk']],
    AKSES: [['Email', 'txt'], ['Peranan', 'sel', ['KAUNTER', 'MANAGER', 'DOKTOR', 'OWNER']], ['Doktor', 'sel', [''].concat(dr)], ['Aktif', 'chk']]
  }[j];
}

async function sUtama(j) {
  j = j || 'TETAPAN';
  if (!S_DATA) S_DATA = await api('getSetting');
  if (j === 'TETAPAN') return sTetapan();
  const cols = sCols(j), rows = S_DATA[j];
  const field = (c, v, ri, ci) => {
    const id = 'data-r="' + ri + '" data-c="' + ci + '"';
    if (c[1] === 'chk') return '<label class="small ck"><input type="checkbox" ' + id + (v !== false ? ' checked' : '') + '> ' + c[0] + '</label>';
    const lb = '<span class="small">' + c[0] + '</span>';
    if (c[1] === 'sel') return '<label>' + lb + '<select ' + id + '>' + c[2].map(o => '<option' + (String(o) === String(v) ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select></label>';
    if (c[1] === 'pct') return '<label>' + lb + '<input class="in" type="number" inputmode="decimal" ' + id + ' value="' + (v === '' ? '' : Math.round(Number(v) * 1000) / 10) + '"></label>';
    const t = c[1] === 'num' ? 'type="number" inputmode="decimal" step="0.01"' : c[1] === 'sku' ? 'list="skuL"' : '';
    return '<label>' + lb + '<input class="in" ' + t + ' ' + id + ' value="' + esc(v) + '"></label>';
  };
  page('<div class="top"><div class="row"><button class="bk" onclick="go(\'\')">← Gaji Dr</button></div><h1>Settings</h1><small>Owner sahaja</small></div><div class="pad">' +
    '<div class="pills">' + S_TAB.map(t => '<button class="' + (t[0] === j ? 'on' : '') + '" onclick="go(\'setting\',\'' + t[0] + '\')">' + t[1] + '</button>').join('') + '</div>' +
    '<div class="small">' + S_NOTA[j] + '</div>' +
    '<datalist id="skuL">' + S_DATA.sku.map(s => '<option value="' + esc(s[0]) + '">' + esc(s[1]) + '</option>').join('') + '</datalist>' +
    rows.map((r, ri) => '<div class="card sg">' + cols.map((c, ci) => field(c, r[ci] === undefined ? '' : r[ci], ri, ci)).join('') +
      '<button class="bk small red" style="background:none;border:0;text-align:left;padding:4px 0;cursor:pointer" data-del="' + ri + '">× Buang row</button></div>').join('') +
    (rows.length ? '' : '<div class="empty">Kosong. Tekan "+ Tambah row".</div>') +
    '<button class="btn redo" id="add" style="color:#111;border-color:#D4D4D8">+ Tambah row</button>' +
    '<button class="btn gold" id="sv">Simpan ' + S_TAB.find(t => t[0] === j)[1] + '</button></div>');

  const baca = () => rows.map((r, ri) => cols.map((c, ci) => {
    const el = document.querySelector('[data-r="' + ri + '"][data-c="' + ci + '"]');
    if (c[1] === 'chk') return el.checked;
    if (c[1] === 'pct') return el.value === '' ? '' : Number(el.value) / 100;
    if (c[1] === 'num') return el.value === '' ? '' : Number(el.value);
    return el.value.trim();
  }));
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { S_DATA[j] = baca(); S_DATA[j].splice(Number(b.dataset.del), 1); sUtama(j); });
  // POTONGAN: pilih SKU → isi rawatan automatik
  document.querySelectorAll('[data-c="0"][list="skuL"]').forEach(el => el.onchange = () => {
    const s = S_DATA.sku.find(x => x[0] === el.value), rw = document.querySelector('[data-r="' + el.dataset.r + '"][data-c="1"]');
    if (s && rw && !rw.value) rw.value = s[1];
  });
  $('add').onclick = () => { S_DATA[j] = baca(); S_DATA[j].push(cols.map(c => c[1] === 'chk' ? true : c[1] === 'sel' ? c[2][0] : '')); sUtama(j); };
  $('sv').onclick = async () => {
    S_DATA = await api('saveSetting', j, baca());
    toast('Disimpan' + (j === 'AKSES' ? '' : ' · hari belum approved dikira semula')); sUtama(j);
  };
}

// Tetapan ikut sesi: kadar basic + setiap sesi (jam tetap + tier min RM → %)
function sTetapan() {
  const T = S_DATA.TETAPAN, basic = (T.find(r => r[0] === 'BASIC') || [])[2] || '';
  const ses = T.filter(r => r[0] === 'JAM').map(r => ({s: r[1], jam: r[2], tier: T.filter(x => x[0] === 'TIER' && x[1] === r[1]).map(x => [x[2], x[3]])}));
  const draw = () => {
    page('<div class="top"><div class="row"><button class="bk" onclick="go(\'\')">← Gaji Dr</button></div><h1>Settings</h1><small>Owner sahaja</small></div><div class="pad">' +
      '<div class="pills">' + S_TAB.map(t => '<button class="' + (t[0] === 'TETAPAN' ? 'on' : '') + '" onclick="go(\'setting\',\'' + t[0] + '\')">' + t[1] + '</button>').join('') + '</div>' +
      '<div class="small">' + S_NOTA.TETAPAN + '</div>' +
      '<div class="card sg"><label><span class="small">Kadar basic (RM sejam)</span><input class="in" type="number" inputmode="decimal" step="0.01" id="tb" value="' + esc(basic) + '"></label></div>' +
      ses.map((x, i) => '<div class="card sg"><b>' + esc(SESI[x.s] || x.s) + '</b>' +
        '<label><span class="small">Jam tetap</span><input class="in" type="number" inputmode="decimal" step="0.25" data-jam="' + i + '" value="' + esc(x.jam) + '"></label>' +
        '<div class="small" style="margin-top:4px">Tier: net sales minimum → komisen % (atas semua net)</div>' +
        x.tier.map((t, k) => '<div class="lab"><input class="in" type="number" inputmode="decimal" placeholder="Min RM" data-tm="' + i + '-' + k + '" value="' + esc(t[0]) + '">' +
          '<input class="in" type="number" inputmode="decimal" placeholder="%" data-tp="' + i + '-' + k + '" value="' + (t[1] === '' ? '' : Math.round(t[1] * 1000) / 10) + '">' +
          '<button class="bk red" style="background:none;border:0;cursor:pointer;min-width:32px" data-tx="' + i + '-' + k + '" aria-label="Buang tier">×</button></div>').join('') +
        '<button class="bk small" style="background:none;border:0;text-align:left;padding:6px 0;cursor:pointer;font-weight:700" data-ta="' + i + '">+ Tambah tier</button></div>').join('') +
      '<button class="btn gold" id="sv">Simpan Tetapan</button></div>');
    const baca = () => ses.forEach((x, i) => {
      x.jam = $q('[data-jam="' + i + '"]').value;
      x.tier = x.tier.map((t, k) => [$q('[data-tm="' + i + '-' + k + '"]').value, $q('[data-tp="' + i + '-' + k + '"]').value / 100]);
    });
    document.querySelectorAll('[data-ta]').forEach(b => b.onclick = () => { baca(); ses[b.dataset.ta].tier.push(['', '']); draw(); });
    document.querySelectorAll('[data-tx]').forEach(b => b.onclick = () => { baca(); const p = b.dataset.tx.split('-'); ses[p[0]].tier.splice(p[1], 1); draw(); });
    $('sv').onclick = async () => {
      baca();
      const rows = [['BASIC', '-', Number($('tb').value), '', 'RM sejam']];
      ses.forEach(x => rows.push(['JAM', x.s, Number(x.jam), '', 'Jam tetap sesi']));
      ses.forEach(x => x.tier.filter(t => t[0] !== '').sort((a, b) => b[0] - a[0]).forEach(t => rows.push(['TIER', x.s, Number(t[0]), t[1], 'Min net sales (RM)'])));
      S_DATA = await api('saveSetting', 'TETAPAN', rows);
      toast('Disimpan · hari belum approved dikira semula'); sTetapan();
    };
  };
  draw();
}
const $q = q => document.querySelector(q);
