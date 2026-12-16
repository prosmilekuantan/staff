// Bayaran Dr: skrin doktor — senarai bulan (tick & approve) + semakan harian (approve / dispute).
let D_TICK = {}, D_SAH = false;

async function drBulan() {
  const b = await api('getBulan', BULAN, '');
  const sum = s => b.hari.filter(h => h.status === s).reduce((a, h) => a + Number(h.dibayar || 0), 0);
  const n = s => b.hari.filter(h => h.status === s).length;
  const pilih = b.hari.filter(h => h.status === 'MENUNGGU' && D_TICK[h.tarikh]).map(h => h.tarikh);
  page('<div class="top"><div class="row"><a href="staf.html">← Menu</a></div><div class="row"><h1 style="flex-grow:1">Gaji saya</h1></div>' +
    '<small>' + esc(BOOT.me.doktor) + '</small>' +
    (b.potensi.n ? '<div class="gold">Potensi tambahan +' + rm(b.potensi.rm) + ' jika ' + b.potensi.n + ' hari basic capai tier minimum</div>' : '') +
    '</div><div class="pad">' + monNav() +
    '<div class="g3"><div class="sum s-ok"><div>APPROVED</div><b>' + rm(sum('APPROVED')) + '</b><span>' + n('APPROVED') + ' hari</span></div>' +
    '<div class="sum s-wait"><div>MENUNGGU</div><b>' + rm(sum('MENUNGGU')) + '</b><span>' + n('MENUNGGU') + ' hari</span></div>' +
    '<div class="sum s-dis"><div>DISPUTE</div><b>' + rm(sum('DISPUTE')) + '</b><span>' + n('DISPUTE') + ' hari · manager</span></div></div>' +
    '<div class="list">' + (b.hari.length ? b.hari.map(h => {
      const can = h.status === 'MENUNGGU', on = can && D_TICK[h.tarikh];
      return '<div class="it">' + (can ? '<button class="tick' + (on ? ' on' : '') + '" data-t="' + esc(h.tarikh) + '" aria-label="Tanda ' + hariLabel(h.tarikh) + '"><span>' + (on ? '✓' : '') + '</span></button>' : '<span class="tick-sp"></span>') +
        '<button class="main" data-h="' + esc(h.tarikh) + '"><span><b>' + hariLabel(h.tarikh) + '</b><span class="sub">' + esc(ringkas(h)) + '</span></span>' +
        '<span class="amt">' + rm(h.dibayar) + chip(h.status) + '</span></button></div>';
    }).join('') : '<div class="empty">Tiada hari kerja direkod bulan ni.</div>') + '</div>' +
    '<button class="btn ' + (pilih.length ? 'gold' : 'off') + '" id="ap">' +
    (pilih.length ? (D_SAH ? 'Tekan sekali lagi: approve ' + pilih.length + ' hari (muktamad)' : 'Approve ' + pilih.length + ' hari yang ditanda') : n('MENUNGGU') ? 'Tanda hari untuk approve' : 'Semua dah disemak') + '</button>' +
    '<div class="small" style="text-align:center">Lepas approve, kiraan muktamad. Tak boleh dispute lagi.</div>' +
    '<button class="btn redo" onclick="go(\'slip\')" style="color:#111;border-color:#D4D4D8">Statement & payslip ›</button></div>');

  document.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { D_TICK[x.dataset.t] = !D_TICK[x.dataset.t]; D_SAH = false; drBulan(); });
  document.querySelectorAll('[data-h]').forEach(x => x.onclick = () => go('hari', x.dataset.h));
  $('ap').onclick = async () => {
    if (!pilih.length) return;
    if (!D_SAH) { D_SAH = true; return drBulan(); }
    const k = await api('approveHari', pilih);
    D_TICK = {}; D_SAH = false; toast(k + ' hari approved'); drBulan();
  };
}

async function drHari(tarikh) {
  const d = await api('getHari', tarikh, ''), h = d.hari;
  if (!h) { page('<div class="pad"><div class="card">Hari tak dijumpai. <a href="#">← Kembali</a></div></div>'); return; }
  const pts = ikutPesakit(d.items);
  let why = -1;
  const draw = () => {
    page('<div class="top"><div class="row"><button class="bk" onclick="history.back()">← Kembali</button></div><h1>' + hariLabel(tarikh) + '</h1><small>' +
      esc(SESI[h.sesi] || h.sesi) + ' · ' + d.jam + ' jam</small></div><div class="pad">' +
      '<div class="card"><div style="display:flex"><b style="flex-grow:1;font-size:14px">Pesakit saya hari ni</b><span class="small">' + pts.length + ' orang</span></div>' +
      pts.map(p => '<div class="pt"><span><b>' + esc(p.nama) + '</b><span class="small">' + esc(p.mem) + ' · ' + esc(p.rawatan.join(', ')) + '</span></span>' +
        '<span class="r"><b>' + rm(p.nett) + '</b>' + (p.lab ? '<span class="small red">' + esc(p.rows.filter(r => r.labFee).map(r => r.kodBdl ? 'BDL ' + r.kodBdl : 'BDL').join(', ')) + ' − ' + rm(p.lab) + '</span>' : '') + '</span></div>').join('') + '</div>' +
      kiraanHtml(h, d.jam, d.kadar) + bawah() + '</div>');
    bind();
  };
  const bawah = () => {
    if (h.status === 'APPROVED') return '<div class="note s-ok"><b>Approved · muktamad.</b> ' + rm(h.dibayar) + ' masuk statement ' + bulanLabel(tarikh.slice(3)) + '.</div>';
    if (h.status === 'DISPUTE') return '<div class="note s-dis"><b>Dispute dihantar:</b> ' + esc(h.sebab) + '. Manager semak dan betulkan. Hari lain tetap dibayar ikut jadual.</div>';
    if (why === -1) return '<div class="g2b"><button class="btn gold" id="ok">Approve</button><button class="btn redo" id="dis">Dispute</button></div>' +
      '<div class="small" style="text-align:center">Lepas approve, kiraan muktamad. Tak boleh dispute lagi.</div>';
    return '<div class="card red"><b style="font-size:13px">Apa yang salah?</b><div class="why">' +
      BOOT.sebab.map((s, i) => '<button class="' + (i === why ? 'on' : '') + '" data-w="' + i + '">' + esc(s) + '</button>').join('') +
      '</div><button class="btn" id="hantar">Hantar kepada manager</button><button class="bk small" style="background:none;border:0;padding:8px;cursor:pointer" id="batal">Batal</button></div>';
  };
  const bind = () => {
    if ($('ok')) $('ok').onclick = async () => { await api('approveHari', [tarikh]); toast('Approved'); h.status = 'APPROVED'; draw(); };
    if ($('dis')) $('dis').onclick = () => { why = 0; draw(); };
    document.querySelectorAll('[data-w]').forEach(x => x.onclick = () => { why = Number(x.dataset.w); draw(); });
    if ($('batal')) $('batal').onclick = () => { why = -1; draw(); };
    if ($('hantar')) $('hantar').onclick = async () => {
      await api('disputeHari', tarikh, BOOT.sebab[why]); toast('Dispute dihantar'); h.status = 'DISPUTE'; h.sebab = BOOT.sebab[why]; draw();
    };
  };
  draw();
}
