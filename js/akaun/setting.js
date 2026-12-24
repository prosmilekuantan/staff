// Setting Gaji Dr (owner): padankan Dr, rate, basic, caj cara bayar, panel, cash wallet braces, jenis deduction.
const SD = {d: null, sp: []};
AV.setting = async () => { const [s, b] = await Promise.all([api('drSetting'), api('drBulan', '', '')]); SD.d = s; SD.sp = Array.from(new Set(Object.keys(s.set.peta).concat(b.tiadaPeta || []))); sdLukis(); };
function sdLukis() {
  const d = SD.d, s = d.set, ro = !d.boleh ? ' disabled' : '';
  const sec = (id, t, nota, body) => '<form class="card bt" id="' + id + '"><h2 style="font-size:17px">' + t + '</h2>' + (nota ? '<div class="small">' + nota + '</div>' : '') + body + (d.boleh ? '<button class="btn gold" style="margin-top:8px">Simpan</button>' : '') + '</form>';
  const rows = (k, cols, data) => '<div data-tbl="' + k + '">' + data.map(r => '<div class="akmini" data-r>' + cols.map((c, i) => '<input class="in" data-c="' + i + '" placeholder="' + c + '" value="' + esc(r[i] === undefined ? '' : r[i]) + '"' + ro + '>').join('') + '</div>').join('') + '</div>' + (d.boleh ? '<button type="button" class="btn sm" data-tambahrow="' + k + '" data-n="' + cols.length + '">+ row</button>' : '');
  const drOpt = v => '<option value="">— pilih Dr —</option>' + d.dr.map(x => '<option value="' + esc(x.email) + '"' + (x.email === v ? ' selected' : '') + '>' + esc(x.nama) + '</option>').join('');
  const peta = SD.sp.length ? SD.sp.map(n => '<label class="lb">' + esc(n) + '<select class="in" data-peta="' + esc(n) + '"' + ro + '>' + drOpt(s.peta[n]) + '</select></label>').join('') : '<div class="small">Belum ada nama dari CSV. Upload CSV dulu, nama Sales Person akan keluar di sini.</div>';
  const rate = d.dr.map(x => '<label class="lb">' + esc(x.nama) + ' (%)<input class="in" data-rate="' + esc(x.email) + '" inputmode="decimal" value="' + esc(s.rate[x.email] === undefined ? '' : s.rate[x.email]) + '"' + ro + '></label>').join('');
  page('<div class="view gj" style="max-width:760px">' + akKp('Setting Gaji Dr', d.boleh ? 'Semua angka boleh diubah. Kiraan hari yang dah Closed tak berubah.' : 'Owner sahaja boleh ubah.', '<a class="btn sm" href="#gajidr">‹ Gaji Dr</a>') +
    sec('sdPeta', 'Padankan Dr', 'Nama "Sales Person" dalam Kumodent → akaun Dr dalam app.', peta) +
    sec('sdRate', 'Rate commission', 'Peratus atas Nett sales.', rate) +
    sec('sdBasic', 'Basic sejam', 'Earning = mana lebih tinggi: commission atau jam × RM ni.', '<label class="lb">RM sejam<input class="in" id="sdB" inputmode="decimal" value="' + esc(s.basic) + '"' + ro + '></label>') +
    sec('sdFee', 'Caj cara bayar (%)', 'Nama mesti sama dengan Payment Mode dalam Kumodent (cth. Debit Card, Credit Card, ATOME).', rows('fee', ['Payment Mode', '%'], Object.keys(s.fee).map(k => [k, s.fee[k]]))) +
    sec('sdPanel', 'Caj panel', 'RM setiap pesakit dan/atau % atas bil.', rows('panel', ['Panel (Payment Mode)', 'RM', '%'], Object.keys(s.panel).map(k => [k, s.panel[k][0], s.panel[k][1]]))) +
    sec('sdWallet', 'Cash wallet braces', 'SKU + harga dalam Kumodent → RM yang tak dikira dalam commission.', rows('wallet', ['SKU', 'Harga', 'Tolak RM'], s.wallet)) +
    sec('sdJenis', 'Jenis deduction manual', 'Pilihan bila Ruby tambah deduction (pisahkan dengan koma).', '<input class="in" id="sdJ" value="' + esc(s.jenis.join(', ')) + '"' + ro + '>') + '</div>');
  akOn('[data-tambahrow]', b => { const w = document.querySelector('[data-tbl="' + b.dataset.tambahrow + '"]'); w.insertAdjacentHTML('beforeend', '<div class="akmini" data-r>' + Array.from({length: +b.dataset.n}, (_, i) => '<input class="in" data-c="' + i + '">').join('') + '</div>'); });
  const ambil = k => Array.from(document.querySelectorAll('[data-tbl="' + k + '"] [data-r]')).map(r => Array.from(r.querySelectorAll('[data-c]')).map(i => i.value.trim())).filter(r => r[0]);
  const simpan = (id, k, fn) => { $(id).onsubmit = async e => { e.preventDefault(); try { SD.d = await api('drSetSimpan', k, fn()); toast('Disimpan ✓'); sdLukis(); } catch (er) { toast(er.message); } }; };
  if (!d.boleh) return;
  simpan('sdPeta', 'peta', () => { const o = {}; document.querySelectorAll('[data-peta]').forEach(x => { if (x.value) o[x.dataset.peta] = x.value; }); return o; });
  simpan('sdRate', 'rate', () => { const o = {}; document.querySelectorAll('[data-rate]').forEach(x => { if (x.value !== '') o[x.dataset.rate] = Number(x.value); }); return o; });
  simpan('sdBasic', 'basic', () => Number($('sdB').value) || 0);
  simpan('sdFee', 'fee', () => { const o = {}; ambil('fee').forEach(r => { o[r[0]] = Number(r[1]) || 0; }); return o; });
  simpan('sdPanel', 'panel', () => { const o = {}; ambil('panel').forEach(r => { o[r[0].toUpperCase()] = [Number(r[1]) || 0, Number(r[2]) || 0]; }); return o; });
  simpan('sdWallet', 'wallet', () => ambil('wallet').map(r => [r[0].toUpperCase(), Number(r[1]) || 0, Number(r[2]) || 0]));
  simpan('sdJenis', 'jenis', () => $('sdJ').value.split(',').map(x => x.trim()).filter(Boolean));
}
