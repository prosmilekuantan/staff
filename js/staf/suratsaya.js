// PROSmile: Surat saya + T&C + Probation (V36) · staf dan Manager, phone.
// Page "Surat saya": T&C (baca + Terima), surat dari owner (Lihat PDF + "Saya terima / faham"), % probation (kalau probation).
// Kad Utama: T&C belum terima, surat belum diakui, penilaian probation bulan ni (staf tetap menilai staf probation).
// Data: Pusat 41_Surat.gs (tncSaya, tncTerima, suratSaya, suratLihat, suratAkui), 42_Probation.gs (probTugas, probNilai, probSaya).
let SS = {tnc: null, list: null, prob: null, tugas: null, nilai: {}};
async function ssMuat() {
  const [t, l, p, g] = await Promise.all([psApi('pusat', 'tncSaya', []).catch(() => null), psApi('pusat', 'suratSaya', []).catch(() => null), psApi('pusat', 'probSaya', []).catch(() => null), psApi('pusat', 'probTugas', []).catch(() => null)]);
  SS.tnc = t; SS.list = l; SS.prob = p; SS.tugas = g;
}
const ssPdf = async id => { $('busy').classList.add('on'); try { suPdf(await psApi('pusat', 'suratLihat', [id])); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); } };
V.suratsaya = {tab: 'suratsaya', async render() {
  if (!Sess.get().sids.pusat) return page(bar('Surat saya') + '<div class="view"><div class="card">Log keluar dan log masuk semula.</div></div>');
  page(bar('Surat saya', 'Surat, terma & syarat') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  await ssMuat(); ssDraw();
}};
function ssDraw() {
  const t = SS.tnc, L = SS.list || [], p = SS.prob;
  page(bar('Surat saya', 'Surat, terma & syarat') + '<div class="view ss">' +
    (t && t.versi ? '<div class="card"><div class="rth"><b>📜 Terma & Syarat · versi ' + t.versi + '</b>' + (t.diterima ? '<i class="ub c">Diterima</i>' : '<i class="ub a">Belum terima</i>') + '</div><div class="tnc">' + esc(t.teks).replace(/\n/g, '<br>') + '</div>' +
      (t.diterima ? '<div class="small">Diterima ' + esc(t.masa) + '</div>' : '<button class="btn gold" id="ssT" style="width:100%">Saya dah baca dan terima</button>') + '</div>' : '') +
    (p ? '<div class="card"><b>Penilaian probation saya</b><div class="small" style="margin:2px 0 6px">Purata markah dari staf tetap. Nama penilai dirahsiakan.' + (p.tamat ? ' Tamat probation: ' + esc(p.tamat) + '.' : '') + '</div>' +
      '<div class="ubk"><span>Bulan ni</span><b>' + (p.bulanIni == null ? '–' : p.bulanIni + '%') + '</b><small></small></div><div class="ubk"><span>Keseluruhan</span><b>' + (p.semua == null ? '–' : p.semua + '%') + '</b><small></small></div>' +
      p.bulan.map(b => '<div class="small">' + esc(b.b) + ': ' + b.p + '%</div>').join('') + '</div>' : '') +
    '<div class="card"><b>Surat dari owner</b>' + (L.length ? '<ul class="akl">' + L.map(r => '<li><div class="rth"><b>' + esc(r.jenis) + '</b>' + (r.status === 'Diakui' ? '<i class="ub c">Diakui</i>' : r.akui ? '<i class="ub a">Perlu akui</i>' : '') + '</div><div class="small">' + esc(r.masa.slice(0, 10)) + ' · ' + esc(r.tajuk) + '</div>' +
      '<div class="rtb"><button class="btn ghost sm" data-ssl="' + esc(r.id) + '">Lihat surat</button>' + (r.akui && r.status !== 'Diakui' ? '<button class="btn gold sm" data-ssa="' + esc(r.id) + '">Saya terima / faham</button>' : '') + '</div></li>').join('') + '</ul>' : '<div class="muted">Tiada surat.</div>') + '</div></div>');
  if ($('ssT')) $('ssT').onclick = async () => { try { SS.tnc = await psApi('pusat', 'tncTerima', [t.versi]); toast('Terima kasih. T&C diterima.'); ssDraw(); } catch (e) { toast(e.message, true); } };
  document.querySelectorAll('[data-ssl]').forEach(b => b.onclick = () => ssPdf(b.dataset.ssl));
  document.querySelectorAll('[data-ssa]').forEach(b => b.onclick = async () => { if (!confirm('Anda dah baca surat ni? Akuan direkod dengan tarikh dan masa.')) return; b.disabled = true; try { SS.list = await psApi('pusat', 'suratAkui', [b.dataset.ssa]); toast('Akuan direkod'); ssDraw(); } catch (e) { toast(e.message, true); b.disabled = false; } });
}
/* ---------- Kad Utama ---------- */
function ssKotak() { return '<div id="ssBox"></div>'; }
async function ssUtama() { if (!Sess.get().sids.pusat) return; await ssMuat(); ssKad(); }
function ssKad() {
  const b = $('ssBox'); if (!b) return; let h = '';
  const t = SS.tnc, belum = (SS.list || []).filter(r => r.akui && r.status !== 'Diakui');
  if (t && t.versi && !t.diterima) h += '<div class="card ssk"><b>📜 Terma & Syarat versi ' + t.versi + '</b><div class="small" style="margin:2px 0 6px">Wajib baca dan terima.</div><a class="btn gold" href="staf.html#suratsaya" style="display:block;text-align:center">Baca & terima</a></div>';
  if (belum.length) h += '<div class="card ssk"><b>📄 Surat baru (' + belum.length + ')</b><div class="small" style="margin:2px 0 6px">' + belum.map(r => esc(r.jenis)).join(', ') + '</div><a class="btn gold" href="staf.html#suratsaya" style="display:block;text-align:center">Buka Surat saya</a></div>';
  const g = SS.tugas;
  if (g && g.list && g.list.length) {
    h += '<div class="card ssk"><b>📝 Penilaian probation · ' + esc(g.bulan) + '</b><div class="small" style="margin:2px 0 6px">Markah 1 (lemah) hingga 5 (cemerlang). Rahsia: staf tu nampak purata % sahaja.</div>' +
      g.list.map(o => '<details class="udd"><summary>' + esc(o.n) + '</summary>' + g.kriteria.map((k, i) => '<div class="pbr"><span>' + esc(k) + '</span><span>' + [1, 2, 3, 4, 5].map(n => '<button class="pill pbn' + (SS.nilai[o.e] && SS.nilai[o.e][i] === n ? ' on' : '') + '" data-pb="' + esc(o.e) + '|' + i + '|' + n + '">' + n + '</button>').join('') + '</span></div>').join('') +
        '<input class="in" id="pbK' + esc(o.e) + '" maxlength="500" placeholder="Komen (pilihan, owner sahaja nampak)"><button class="btn gold sm" data-ph="' + esc(o.e) + '" style="width:100%;margin-top:6px">Hantar penilaian</button></details>').join('') + '</div>';
  }
  b.innerHTML = h;
  b.querySelectorAll('[data-pb]').forEach(x => x.onclick = () => { const [e, i, n] = x.dataset.pb.split('|'); (SS.nilai[e] = SS.nilai[e] || [])[Number(i)] = Number(n); x.parentNode.querySelectorAll('.pbn').forEach(y => y.classList.toggle('on', y === x)); });
  b.querySelectorAll('[data-ph]').forEach(x => x.onclick = async () => {
    const e = x.dataset.ph, m = SS.nilai[e] || [];
    if (m.filter(Boolean).length !== g.kriteria.length) return toast('Beri markah untuk semua kriteria', true);
    x.disabled = true;
    try { SS.tugas = await psApi('pusat', 'probNilai', [{email: e, markah: m, komen: $('pbK' + e).value}]); delete SS.nilai[e]; toast('Penilaian dihantar'); ssKad(); } catch (er) { toast(er.message, true); x.disabled = false; }
  });
}
