// Gaji Staf › Gaji bulan ni: semak setiap staf → sahkan → Manager transfer → payslip keluar.
const GB = {d: null, sel: ''};
GV.bulan = async () => { const b = laluan()[1] || ''; GB.d = await psApi('pusat', 'gajiBulan', [b]); gbLukis(); };
const gbBuat = async (fn, ...a) => { try { GB.d = await api(fn, GB.d.bulan, ...a); gbLukis(); PS.semak(); return true; } catch (e) { return false; } };
function gbLukis() {
  const d = GB.d, L = d.list, s = sempit(), st = d.status; if (!L.some(x => x.email === GB.sel)) GB.sel = s || !L.length ? '' : L[0].email;
  const x = L.find(y => y.email === GB.sel), ix = st === 'BAYAR' ? 3 : st === 'SAH' ? 2 : 0, n = L.filter(y => y.siap).length;
  const atas = '<div class="row kp"><button class="pill" aria-label="Bulan sebelum" data-g="-1">‹</button><div style="flex:1;text-align:center"><h1 class="h1">Gaji ' + blnNama(d.bulan) + '</h1></div><button class="pill" aria-label="Bulan selepas" data-g="1"' + (d.bulan >= d.ini ? ' disabled style="opacity:.4"' : '') + '>›</button></div>' +
    '<div class="stp">' + ['Semak', 'Sahkan', 'Transfer'].map((t, i) => '<span class="' + (i < ix ? 'ok' : i === ix || (ix === 0 && i === 0) ? 'on' : '') + '">' + (i + 1) + '. ' + t + '</span>').join('') + '</div>' +
    (d.tiada.length ? '<a class="awas" href="#setting"><b>' + esc(d.tiada.join(', ')) + ' belum ada gaji</b><span>Isi dalam Setting gaji dulu. Tanpa tu, mereka tak masuk senarai.</span></a>' : '') +
    (!st && d.tunggu.length ? '<a class="awas" href="#mohon"><b>' + d.tunggu.length + ' permohonan belum diputuskan</b><span>Putuskan dulu sebelum sahkan gaji</span></a>' : '') +
    (L.length ? '<div class="sts"><div><small>Transfer kepada staf</small><b>' + rm(d.net) + '</b><small>Sebelum 7 ' + blnNama(blnGeser(d.bulan, 1)).split(' ')[0] + '</small></div><div><small>KWSP, PERKESO, SIP, PCB</small><b>' + rm(d.car) + '</b><small>Sebelum 15 ' + blnNama(blnGeser(d.bulan, 1)).split(' ')[0] + '</small></div><div><small>Jumlah duit keluar</small><b>' + rm(d.kos) + '</b><small>Gaji + caruman</small></div></div>' : '');
  const buat = !L.length ? '' : !st ? '<button class="btn gold bsr" id="gbS"' + (d.tunggu.length ? ' disabled' : '') + '>Sahkan gaji semua staf</button>'
    : st === 'SAH' ? '<div class="plh" style="display:block;font-size:14.5px;line-height:1.5"><b>Dah sampai kepada Manager untuk transfer</b>' + n + ' / ' + L.length + ' dah transfer. Payslip keluar sendiri bila siap.</div><button class="btn ghost" id="gbT">Saya transfer sendiri, dah bayar</button>' + (n ? '' : '<button class="lnk2" id="gbU">Buka semula untuk betulkan</button>')
      : '<div class="ap"><b>Gaji dah dibayar</b><small>' + tkhP(d.bayar) + ' · payslip dah sampai pada staf</small></div>';
  const kad = y => '<button class="gr' + (y.email === GB.sel ? ' on' : '') + '" data-s="' + esc(y.email) + '"><span class="av">' + esc(y.nama[0]) + '</span><span><b>' + esc(y.nama) + '</b><small>' + esc(gbNota(y) || y.bah) + '</small></span><strong>' + rm(y.k.net) + '</strong></button>';
  const senarai = '<div class="kiri" style="max-width:480px">' + L.map(kad).join('') + buat + '</div>';
  page('<div class="view gj">' + (s && x ? '<button class="lnk2" data-s="">‹ Semua staf</button>' + gbButir(x) : atas + (L.length ? '<div class="dua2">' + senarai + (x ? '<div class="kanan">' + gbButir(x) + '</div>' : '') + '</div>' : '')) + '</div>');
  pasang('[data-g]', b => ke('bulan', blnGeser(d.bulan, Number(b.dataset.g)))); pasang('[data-s]', b => { GB.sel = b.dataset.s; if (s) window.scrollTo(0, 0); gbLukis(); });
  if ($('gbS')) $('gbS').onclick = async () => { if (confirm('Sahkan gaji ' + blnNama(d.bulan) + '? ' + L.length + ' staf, ' + rm(d.net) + '. Kiraan akan dikunci dan dihantar kepada Manager.') && await gbBuat('gajiSah')) toast('Disahkan. Manager dapat senarai transfer.'); };
  if ($('gbT')) $('gbT').onclick = async () => { if (confirm('Dah transfer ' + rm(d.net) + ' kepada ' + L.length + ' staf? Payslip akan terus dihantar.') && await gbBuat('gajiBayar')) toast('Payslip dah dihantar kepada staf'); };
  if ($('gbU')) $('gbU').onclick = () => { if (confirm('Buka semula? Manager tak boleh transfer sampai abang sahkan balik.')) gbBuat('gajiBuka'); };
  if ($('gbP')) $('gbP').onclick = () => slipPdf(d.bulan, x.email).catch(() => {});
  if ($('gbKh')) $('gbKh').onclick = () => { const m = String(x.auto.khas).match(/RM([\d.]+)$/); if (m && $('gM')) { $('gM').value = (Number($('gM').value || 0) + Number(m[1])).toFixed(2); $('gMn').value = ($('gMn').value ? $('gMn').value + ', ' : '') + 'Kerja PH / rehat'; toast('Diisi. Tekan Simpan.'); } };
  if ($('gbF')) $('gbF').onsubmit = async e => { e.preventDefault(); const v = i => $(i).value.trim(); if (await gbBuat('gajiUbah', x.email, {elaun: v('gE'), komisen: v('gK'), tambah: v('gM'), tambahNota: v('gMn'), tolak: v('gO'), tolakNota: v('gOn')})) toast('Disimpan dan dikira semula'); };
}
function gbNota(y) {
  const u = y.ubah, o = y.k.masuk.find(z => /^OT /.test(z[0])), a = y.k.keluar.find(z => z[0] === 'Advance'), t = y.k.keluar.find(z => /^Cuti tanpa gaji/.test(z[0])), c = y.k.masuk.find(z => z[0] === 'Claim medical');
  return [o && o[0], a && 'Advance −' + a[1], t && t[0].replace('Cuti tanpa gaji', 'Unpaid'), c && 'Claim ' + c[1], u && u.komisen && 'Komisen ' + u.komisen, y.k.gugur && 'Elaun kedatangan ditolak', y.siap && 'Dah transfer'].filter(Boolean).join(' · ');
}
function gbButir(x) {
  const st = GB.d.status, u = x.ubah, a = x.auto;
  const nom = (id, t, v) => '<label class="lb">' + t + '<input class="in" id="' + id + '" inputmode="decimal" value="' + (v || '') + '" placeholder="0.00"></label>', tx = (id, t, v) => '<label class="lb">' + t + '<input class="in" id="' + id + '" maxlength="60" value="' + esc(v || '') + '"></label>';
  return '<section class="card bt"><div class="row"><div style="flex:1"><h2>' + esc(x.nama) + '</h2><small>' + esc(x.bah) + ' · ' + blnNama(GB.d.bulan) + '</small></div>' + (st ? '<button class="btn ghost" style="width:auto;padding:12px 16px" id="gbP">Payslip PDF</button>' : '') + '</div>' + slipHtml(x.k, true) + '</section>' +
    (a.khas && !st ? '<section class="card bt" style="border-left:4px solid #d4af37"><b>Cadangan: kerja hari PH / rehat</b><div class="small" style="margin:4px 0">' + esc(a.khas) + '</div><div class="small">Dikesan dari clock in dan roster. Semak dulu (roster tak lengkap boleh tersilap). Kalau betul, masukkan dalam Tambahan di bawah.</div><button type="button" class="btn ghost" id="gbKh" style="margin-top:6px">Isi dalam Tambahan</button></section>' : '') + (st ? '' : '<form class="card bt" id="gbF"><h2 style="font-size:17px">Ubah untuk bulan ni sahaja</h2><label class="lb">Elaun kedatangan<select class="in" id="gE">' + [['', 'Ikut sistem (' + (a.lewat ? 'lewat ' + a.lewat + ' hari' : 'tiada lewat') + ')'], ['Ya', 'Beri elaun'], ['Tidak', 'Tolak elaun']].map(o => '<option value="' + o[0] + '"' + (o[0] === u.elaun ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select></label>' +
      nom('gK', 'Komisen live & review (RM)', u.komisen) + '<div class="g2">' + nom('gM', 'Tambahan (RM)', u.tambah) + tx('gMn', 'Untuk apa', u.tambahNota) + '</div><div class="g2">' + nom('gO', 'Potongan lain (RM)', u.tolak) + tx('gOn', 'Sebab', u.tolakNota) + '</div><button class="btn">Simpan</button></form>');
}
// ---------- Gaji dibayar ----------
GV.dibayar = async () => {
  const l = await psApi('pusat', 'gajiSenarai', []);
  const lukis = l => {
    page('<div class="view gj" style="max-width:760px">' + kepala('Gaji dibayar', 'Setiap bulan, dengan payslip dan bukti transfer.') + (l.length ? l.map(r => '<section class="card bt"><div class="row"><div style="flex:1"><h2>' + blnNama(r.bulan) + '</h2><small>' + r.n + ' staf · ' + (r.status === 'BAYAR' ? 'dibayar ' + tkhP(r.bayar) : 'tunggu Manager transfer') + '</small></div><b style="font-size:18px">' + rm(r.net) + '</b></div>' +
      '<div class="cps">' + (r.status !== 'BAYAR' ? '<span class="cs y">Belum siap transfer</span>' : r.caruman ? '<span class="cs g">Caruman dah bayar ' + tkhP(r.caruman) + '</span>' : '<span class="cs y">Caruman ' + rm(r.car) + ': bayar sebelum 15 ' + blnNama(blnGeser(r.bulan, 1)).split(' ')[0] + '</span>') + '</div>' +
      '<div class="hsl">' + r.staf.map(x => '<button data-p="' + r.bulan + '|' + esc(x.email) + '" class="row"><b style="flex:1">' + esc(x.nama) + '</b><span>' + rm(x.net) + '</span><u>PDF</u></button>').join('') + '</div><div class="pills">' + (r.bukti ? '<button class="pill" data-k="' + r.bulan + '">Bukti transfer</button>' : '') + (r.status === 'BAYAR' && !r.caruman ? '<button class="pill dk on" data-c="' + r.bulan + '">Tanda caruman dah bayar</button>' : '') + '</div></section>').join('') : '<div class="empty">Belum ada gaji yang disahkan dalam app.</div>') + '</div>');
    pasang('[data-p]', b => { const p = b.dataset.p.split('|'); slipPdf(p[0], p[1]).catch(() => {}); }); pasang('[data-k]', b => lihatGambar('bukti', b.dataset.k));
    pasang('[data-c]', async b => { if (confirm('Caruman ' + blnNama(b.dataset.c) + ' dah dibayar?')) try { lukis(await api('gajiCaruman', b.dataset.c)); } catch (e) {} });
  };
  lukis(l);
};
async function lihatGambar(jenis, id) {
  try { const g = await api('gambar', jenis, id), d = document.createElement('div'); d.className = 'lht modal'; d.innerHTML = '<img alt="Gambar"><button class="btn gold">Tutup</button>'; d.querySelector('img').src = g; d.onclick = () => d.remove(); document.body.appendChild(d); } catch (e) {}
}
