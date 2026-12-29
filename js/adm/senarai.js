// Admin › Mingguan / Bulanan / Tahunan: kiri senarai tempoh (Minggu 1–52 / Jan–Dis / tahun) dengan progress, kanan kad kerja tempoh yang dipilih.
const AS = {y: {}, pilih: {}, z: {}};
const AS_WARNA = {minggu: '#2563eb', bulan: '#7c3aed', tahun: '#b45309'};
const AS_BLN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
['minggu', 'bulan', 'tahun'].forEach(k => { AV2[k] = () => asMuat(k); });
async function asMuat(k) {
  const y = AS.y[k] || Number(admKini().slice(0, 4));
  if (k === 'tahun') { const L = await Promise.all([y - 1, y, y + 1, y + 2, y + 3].map(t => api('admSemak', 'tahun', t))); AS.z.tahun = L; }
  else AS.z[k] = await api('admSemak', k, y);
  asLukis(k);
}
function asTempoh(k) {
  if (k === 'tahun') return AS.z.tahun.map(z => ({key: String(z.y), n: String(z.y), d: z.y === z.kini ? 'tahun ni' : z.y < z.kini ? 'dah lepas' : 'akan datang', z: z, st: z.y < z.kini ? 'lepas' : z.y === z.kini ? 'kini' : 'nanti'}));
  const z = AS.z[k], y = z.y;
  if (k === 'bulan') return AS_BLN.map((b, i) => ({key: y + '-' + ('0' + (i + 1)).slice(-2), n: b, d: 'Disember' === b ? 'tutup sebelum 5 Jan' : 'tutup sebelum 5 ' + BLN[(i + 1) % 12], z: z, st: !z.kini ? (y < Number(z.ini.slice(0, 4)) ? 'lepas' : 'nanti') : i + 1 < z.kini ? 'lepas' : i + 1 === z.kini ? 'kini' : 'nanti'}));
  const L = [], akhir = (() => { const d = (y + 1) + '-01-04', dow = (new Date(d + 'T00:00:00Z').getUTCDay() + 6) % 7; return admHr(z.i1, new Date(Date.parse(d + 'T00:00:00Z') - dow * 864e5).toISOString().slice(0, 10)) / 7; })();
  for (let n = 1; n <= akhir; n++) {
    const a = new Date(Date.parse(z.i1 + 'T00:00:00Z') + (n - 1) * 7 * 864e5).toISOString().slice(0, 10), b = new Date(Date.parse(a + 'T00:00:00Z') + 6 * 864e5).toISOString().slice(0, 10);
    L.push({key: y + '-W' + ('0' + n).slice(-2), n: 'Minggu ' + n, d: Number(a.slice(8)) + ' ' + BLN[Number(a.slice(5, 7)) - 1] + ' – ' + Number(b.slice(8)) + ' ' + BLN[Number(b.slice(5, 7)) - 1], z: z,
      st: !z.kini ? (y < Number(z.ini.slice(0, 4)) ? 'lepas' : 'nanti') : n < z.kini ? 'lepas' : n === z.kini ? 'kini' : 'nanti'});
  }
  return L;
}
const asSiap = (t, it) => !!((t.z.siap[t.key] || {})[it.id] || (it.auto && (t.z.auto[t.key] || []).indexOf(it.auto) >= 0));
function asLukis(k) {
  const T = asTempoh(k), w = AS_WARNA[k], kini = T.findIndex(t => t.st === 'kini'), pi = AS.pilih[k] != null && T[AS.pilih[k]] ? AS.pilih[k] : (kini >= 0 ? kini : 0), t = T[pi], I = t.z.item;
  const nS = I.filter(it => asSiap(t, it)).length, y = k === 'tahun' ? '' : AS.z[k].y;
  const kiri = T.map((q, i) => { const n = q.z.item.filter(it => asSiap(q, it)).length, N = q.z.item.length, c = n === N && N ? '#16a34a' : q.st === 'lepas' ? '#dc2626' : q.st === 'kini' ? w : '#bbb';
    return '<button class="asp' + (i === pi ? ' on' : '') + (q.st === 'kini' ? ' kini' : '') + '" data-i="' + i + '"><b>' + esc(q.n) + '</b><b style="color:' + c + '">' + n + '/' + N + '</b><small>' + esc(q.d) + '</small><i><u style="width:' + (N ? Math.round(n / N * 100) : 0) + '%;background:' + c + '"></u></i></button>'; }).join('');
  const kad = I.map((it, i) => { const ok = asSiap(t, it), oleh = (t.z.siap[t.key] || {})[it.id], lw = !ok && t.st === 'lepas', nt = t.st === 'nanti';
    return '<section class="card adk" style="border-left-color:' + (ok ? '#16a34a' : lw ? '#dc2626' : '#e5e5e5') + '"><div class="row"><span class="adn" style="background:' + (ok ? '#16a34a' : lw ? '#dc2626' : nt ? '#bbb' : w) + '">' + (ok ? '✓' : i + 1) + '</span><b style="flex:1">' + esc(it.nama) + '</b><span class="chip ' + (ok ? 'ok' : lw ? 'red' : '') + '">' + (ok ? 'Siap' : lw ? 'Lewat · belum siap' : esc(it.bila || '')) + '</span></div>' +
      '<div class="muted" style="font-size:13px">' + esc(it.nota || '') + '</div>' + (it.app && !ok ? '<div class="adapp">💻 Peringatan · buka ' + esc(it.app) + ' di laptop untuk settle</div>' : '') +
      (oleh ? '<div class="small">Ditanda ' + esc(oleh.oleh) + ' · ' + esc(bila(oleh.masa)) + '</div>' : '') +
      (it.auto === 'roster' ? (ok ? '' : '<div class="small">Jadi ✓ sendiri bila roster minggu depan dah Publish (Kalendar klinik).</div>') : '<button class="btn sm' + (ok ? ' ghost' : '') + '" data-t="' + esc(it.id) + '">' + (ok ? 'Batal siap' : 'Tanda siap') + '</button>') + '</section>'; }).join('');
  const tajuk = {minggu: 'Mingguan', bulan: 'Bulanan', tahun: 'Tahunan'}[k];
  page('<div class="view ad">' + admKp(tajuk, esc(t.n + ' · ' + t.d), k === 'tahun' ? '' : '<div class="row" style="gap:6px"><button class="btn sm ghost" data-y="-1">‹ ' + (y - 1) + '</button><b>' + y + '</b><button class="btn sm ghost" data-y="1">' + (y + 1) + ' ›</button></div>') +
    '<div class="asg"><section class="card ask"><div class="row" style="margin-bottom:6px"><b style="flex:1">' + (k === 'tahun' ? 'Tahun' : y) + '</b><button class="btn sm" data-kini>' + {minggu: 'Minggu ni', bulan: 'Bulan ni', tahun: 'Tahun ni'}[k] + '</button></div>' + kiri + '</section>' +
    '<div><div class="row" style="gap:10px;margin-bottom:10px"><i class="asbar"><u style="width:' + (I.length ? Math.round(nS / I.length * 100) : 0) + '%;background:' + w + '"></u></i><b>' + nS + ' / ' + I.length + ' siap</b></div><div class="adg">' + kad + '</div>' +
    '<div class="small" style="margin-top:8px">Senarai kerja dan tarikh boleh ubah di Setting.</div></div></div></div>');
  const sel = document.querySelector('.asp.on'); if (sel) sel.scrollIntoView({block: 'center'});
  admOn('[data-i]', b => { AS.pilih[k] = Number(b.dataset.i); asLukis(k); });
  admOn('[data-kini]', () => { delete AS.pilih[k]; if (k !== 'tahun') AS.y[k] = Number(admKini().slice(0, 4)); asMuat(k); });
  admOn('[data-y]', b => { AS.y[k] = y + Number(b.dataset.y); delete AS.pilih[k]; asMuat(k); });
  admOn('[data-t]', async b => { const r = await api('admTanda', {kump: k, tempoh: t.key, id: b.dataset.t}); if (k === 'tahun') AS.z.tahun[pi] = r; else AS.z[k] = r; asLukis(k); });
}
