// Accounting › Gaji (laptop · owner & Ruby). Gaji Dr: hari approved → Tutup bulan → Dibayar · ledger. Gaji staf: ringkasan + pautan ke modul Gaji staf.
const GJ2 = {bln: '', d: null, tab: 'dr'};
AV.gaji = async () => { GJ2.d = await api('akGaji', GJ2.bln); GJ2.bln = GJ2.d.bln; gjLukis(); };
function gjLukis() {
  const d = GJ2.d, nav = '<div class="ds-tkh"><button class="btn sm" id="gjP">‹</button><b>' + akBln(d.bln) + '</b><button class="btn sm" id="gjN"' + (d.bln >= d.ini ? ' disabled' : '') + '>›</button></div>';
  const pills = '<div class="pills"><button class="pill dk' + (GJ2.tab === 'dr' ? ' on' : '') + '" data-gt="dr">Gaji Dr · ' + d.drs.length + '</button><button class="pill dk' + (GJ2.tab === 'staf' ? ' on' : '') + '" data-gt="staf">Gaji staf</button></div>';
  let isi;
  if (GJ2.tab === 'dr') {
    const jum = d.drs.reduce((a, x) => a + (x.status ? x.jumlah : x.earn), 0), hut = d.drs.filter(x => x.status !== 'Dibayar').reduce((a, x) => a + (x.status ? x.jumlah : x.earn), 0);
    isi = '<div class="ds-kad"><div><small>GAJI DR ' + akBln(d.bln).toUpperCase() + '</small><b>' + akRM(jum) + '</b><span>' + d.drs.length + ' Dr</span></div><div class="kw"><small>BELUM DIBAYAR</small><b>' + akRM(hut) + '</b><span>' + d.drs.filter(x => x.status !== 'Dibayar').length + ' Dr</span></div></div>' +
      '<section class="card ds-s"><h2>' + akBln(d.bln) + '</h2><div class="small">Hari approved masuk sendiri dari Daily sale. Tutup bulan bila semua hari approved, kemudian bayar. Dibayar terus masuk Ledger (Gaji Dr).</div>' +
      '<div class="ds-g ds-gj ds-h"><span>Dr</span><span>Hari approved</span><span>Dispute</span><span class="r">Earning</span><span>Langkah</span><span></span></div>' +
      (d.drs.map(x => { const i = x.status === 'Dibayar' ? 2 : x.status === 'Tutup' ? 1 : 0, siap = x.hari && x.ok === x.hari;
        return '<div class="ds-g ds-gj"><b>' + esc(x.nama) + '</b><span><span class="ds-bar"><i style="width:' + (x.hari ? Math.round(x.ok / x.hari * 100) : 0) + '%"></i></span><small>' + x.ok + '/' + x.hari + ' hari approved' + (x.belum ? ' · ' + x.belum + ' belum publish' : '') + '</small></span><span>' + (x.dispute ? '<span class="akst r">' + x.dispute + '</span>' : '—') + '</span><b class="r">' + akRM(x.status ? x.jumlah : x.earn) + '</b>' +
          xpFlow(['Bulan berjalan', 'Tutup bulan · payslip', 'Dibayar · ledger'], i) + '<span class="ds-ak">' +
          (i === 0 ? '<button class="btn sm dark" data-tp="' + esc(x.dr) + '"' + (siap ? '' : ' disabled title="Semua hari mesti approved dulu"') + '>Tutup bulan</button>' : i === 1 ? '<select class="in ds-cr" data-gc="' + esc(x.dr) + '"><option>Transfer</option><option>Tunai</option></select><button class="btn sm gold" data-gb="' + esc(x.dr) + '">Tanda dibayar</button>' : '<span class="small">' + esc(x.cara) + ' · ' + akHari(x.bayar) + '</span>') +
          (d.owner && i > 0 ? '<a data-gk="' + esc(x.dr) + '">buka</a>' : '') + '</span></div>'; }).join('') || '<div class="empty">Belum ada hari Gaji Dr untuk bulan ni. Mula dari Daily sale.</div>') +
      '<div class="small">Dispute satu hari tak halang hari lain, tapi Tutup bulan tunggu semua selesai (owner putuskan di Gaji Dr). Director fee dan kadar Dr diubah di Setting.</div></section>';
  } else {
    const s = d.staf, i = !s ? 0 : s.bayar ? 2 : s.status === 'SAH' || s.status === 'BAYAR' ? 1 : 0;
    isi = !s ? '<div class="empty">Modul Gaji staf belum ada data.</div>' : '<div class="ds-kad"><div><small>NET GAJI STAF</small><b>' + akRM(s.net) + '</b><span>' + s.n + ' payslip</span></div><div><small>CARUMAN (KWSP, PERKESO, SIP, PCB)</small><b>' + akRM(s.caruman) + '</b><span>' + (s.carumanPada ? 'dibayar ' + esc(String(s.carumanPada).slice(0, 10)) : 'belum dibayar') + '</span></div><div class="kg"><small>TRANSFER</small><b>' + s.transfer + '/' + s.n + '</b><span>staf dah terima</span></div></div>' +
      '<section class="card ds-s"><h2>Gaji staf · ' + akBln(d.bln) + '</h2>' + xpFlow(['Draf', 'Payslip (sah)', 'Dibayar · ledger'], i) + '<div class="small">Basic + elaun tetap + OT − advance. Kiraan, payslip dan transfer dibuat dalam modul Gaji staf.</div><div class="row">' +
      (d.owner ? '<a class="btn sm dark" href="gaji.html#bulan">Buka Gaji staf (sah & payslip)</a>' : '') + '<a class="btn sm gold" href="gaji.html#transfer">Transfer gaji</a></div></section>';
  }
  page('<div class="view gj ds">' + akKp('Gaji', 'Tutup bulan Gaji Dr dan gaji staf: payslip, bayar, masuk ledger.', nav) + pills + isi + '</div>');
  const ulang = async p => { try { GJ2.d = await p; gjLukis(); } catch (e) { toast(e.message, true); } };
  $('gjP').onclick = () => { GJ2.bln = akGeser(d.bln, -1); AV.gaji(); }; $('gjN').onclick = () => { GJ2.bln = akGeser(d.bln, 1); AV.gaji(); };
  akOn('[data-gt]', b => { GJ2.tab = b.dataset.gt; gjLukis(); });
  akOn('[data-tp]', b => { if (confirm('Tutup bulan ' + akBln(d.bln) + ' untuk Dr ni? Payslip akan sedia.')) ulang(api('akGajiTutup', b.dataset.tp, d.bln)); });
  akOn('[data-gb]', b => { const c = document.querySelector('[data-gc="' + b.dataset.gb + '"]'); ulang(api('akGajiBayar', b.dataset.gb, d.bln, '', c ? c.value : 'Transfer')); });
  akOn('[data-gk]', b => { if (confirm('Buka semula satu langkah?')) ulang(api('akGajiBuka', b.dataset.gk, d.bln)); });
}
