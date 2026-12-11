// Bayaran Dr: owner — ringkasan bulan semua doktor, pelarasan, tutup bulan. Semua: senarai & download payslip.
let O_SAH = false;

async function oUtama() {
  const r = await api('getRingkasanBulan', BULAN);
  const boleh = r.dr.filter(o => !o.ditutup && o.bayar), jum = boleh.reduce((a, o) => a + o.bayar, 0);
  page('<div class="top"><div class="row"><button class="bk" onclick="go(\'\')">← Bayaran Dr</button></div><h1>Tutup bulan & payslip</h1>' +
    '<small>Hanya hari yang Dr dah approve dibayar. Hari dispute / menunggu dibayar bulan depan lepas settle.</small></div><div class="pad">' + monNav() +
    '<div class="list">' + r.dr.map(o =>
      '<div class="it"><span class="main" style="cursor:default"><span><b>' + esc(o.doktor) + '</b><span class="sub">' + o.hari + ' hari kerja · approved ' + rm(o.approved) +
      (o.menunggu ? ' · menunggu ' + rm(o.menunggu) : '') + (o.dispute ? ' · dispute ' + rm(o.dispute) : '') + (o.pelarasan ? ' · pelarasan ' + rm(o.pelarasan) : '') +
      '</span></span><span class="amt">' + (o.ditutup ? rm(o.ditutup.jumlah) + '<span class="chip s-ok">DITUTUP</span>' : rm(o.bayar)) + '</span></span></div>').join('') + '</div>' +
    '<button class="btn ' + (boleh.length ? 'gold' : 'off') + '" id="tutup">' + (!boleh.length ? 'Tiada bayaran untuk ditutup' :
      O_SAH ? 'Tekan sekali lagi: tutup ' + bulanLabel(BULAN) + ' · ' + rm(jum) : 'Tutup bulan · ' + boleh.length + ' doktor · ' + rm(jum)) + '</button>' +
    '<div class="small" style="text-align:center">Tutup = payslip PDF setiap doktor. Hari yang dibayar tak akan dibayar lagi.</div>' +
    '<div class="card"><b>Pelarasan (owner sahaja)</b><div class="small">Silap lepas Dr approve? Tambah atau tolak di sini. Masuk payslip yang ditutup seterusnya.</div>' +
    '<select id="pd">' + BOOT.doktor.map(d => '<option>' + esc(d) + '</option>').join('') + '</select>' +
    '<input class="in" id="pa" type="number" inputmode="decimal" step="0.01" placeholder="Amaun RM (tolak: −50)">' +
    '<input class="in" id="ps" placeholder="Sebab">' +
    '<button class="btn" id="padd">Tambah pelarasan</button>' +
    (r.pelarasan.length ? r.pelarasan.map(p => '<div class="kv"><span>' + esc(p.doktor) + ' · ' + esc(p.sebab) + '</span><span>' + rm(p.amaun) + '</span></div>').join('') :
      '<div class="small">Tiada pelarasan tertunggak.</div>') + '</div>' +
    '<button class="btn redo" onclick="go(\'slip\')" style="color:#111;border-color:#D4D4D8">Semua payslip ›</button></div>');

  $('tutup').onclick = async () => {
    if (!boleh.length) return;
    if (!O_SAH) { O_SAH = true; return oUtama(); }
    const h = await api('tutupBulan', BULAN); O_SAH = false;
    toast(h.length + ' payslip dijana'); oUtama();
  };
  $('padd').onclick = async () => {
    await api('addPelarasan', $('pd').value, $('pa').value, $('ps').value);
    toast('Pelarasan disimpan'); oUtama();
  };
}

async function slipList() {
  const s = await api('getPayslips'), dr = BOOT.me.peranan === 'DOKTOR';
  page('<div class="top"><div class="row"><button class="bk" onclick="history.back()">← Kembali</button></div><h1>Statement & payslip</h1>' +
    '<small>View / download sahaja · contract for service, tiada caruman</small></div><div class="pad"><div class="list">' +
    (s.length ? s.map(x => '<div class="it"><button class="main" data-b="' + esc(x.bulan) + '|' + esc(x.doktor) + '"><span><b>' + bulanLabel(x.bulan) + (dr ? '' : ' · ' + esc(x.doktor)) +
      '</b><span class="sub">' + x.hari + ' hari · basic ' + rm(x.basic) + ' · komisen ' + rm(x.komisen) + (x.pelarasan ? ' · pelarasan ' + rm(x.pelarasan) : '') +
      '</span></span><span class="amt">' + rm(x.jumlah) + '<span class="chip s-ok">PDF ↓</span></span></button></div>').join('')
      : '<div class="empty">Belum ada payslip. Payslip keluar bila owner tutup bulan.</div>') + '</div></div>');
  document.querySelectorAll('[data-b]').forEach(x => x.onclick = async () => {
    const p = x.dataset.b.split('|'), f = await api('getPayslipPdf', p[0], p[1]);
    const bin = atob(f.b64), u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([u8], {type: 'application/pdf'})); a.download = f.nama;
    document.body.appendChild(a); a.click(); a.remove();
  });
}
