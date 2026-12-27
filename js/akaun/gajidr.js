// Gaji Dr (Owner & Ruby): upload CSV → semak setiap hari → isi deduction manual & jam → Hantar ke Dr (48 jam) → putus dispute.
const GD = {dr: '', bln: '', d: null, buka: '', h: null, fail: {}};
AV.gajidr = async () => { GD.d = await api('drBulan', GD.dr, GD.bln); GD.dr = GD.d.dr; GD.bln = GD.d.bln; if (GD.buka) { GD.h = await api('drHariLab', GD.dr, GD.buka); GD.lab = GD.h.labFee || []; } gdLukis(); };
function gdLukis() {
  const d = GD.d, f = GD.fail;
  const up = '<section class="card bt"><h2 style="font-size:17px">Upload sales harian (Kumodent)</h2><div class="small">Pilih 2 fail CSV sekali gus: <b>Payment Detailed</b> dan <b>Service Sales</b> (tarikh sama).</div>' +
    '<label class="up" for="gdF" style="margin-top:8px">' + (f.bayar ? '✓ Payment Detailed (' + f.bayar.length + ' bayaran)' : '+ Payment Detailed') + ' · ' + (f.servis ? '✓ Service Sales' : '+ Service Sales') + '</label><input type="file" id="gdF" accept=".csv,text/csv" multiple hidden>' +
    '<button class="btn gold" id="gdU"' + (f.bayar ? '' : ' disabled') + '>Upload & kira</button>' + (d.tiadaPeta.length ? '<div class="small" style="color:#b42318;margin-top:6px">Sales Person belum dipadankan dengan Dr: ' + d.tiadaPeta.map(esc).join(', ') + '. <a href="#setting">⚙ Setting</a></div>' : '') + '</section>';
  const pil = d.drs.length ? '<div class="pills" style="margin:8px 0">' + d.drs.map(x => '<button class="pill' + (x.email === GD.dr ? ' on' : '') + '" data-dr="' + esc(x.email) + '">' + esc(x.nama) + '</button>').join('') + '</div>' : '';
  const nav = '<div class="aknav"><button class="btn sm" id="gdP">‹</button><b>' + esc(d.nama) + ' · ' + akBln(d.bln) + '</b><button class="btn sm" id="gdN">›</button></div>';
  const ring = '<section class="card"><div class="akk"><span>Sales</span><b>' + akRM(d.jum.sale) + '</b></div><div class="akk"><span>Deduction</span><b>' + akRM(d.jum.tolak) + '</b></div><div class="akk g"><span>Earning bulan ni</span><b>' + akRM(d.jum.earn) + '</b></div></section>';
  const senarai = '<section class="card" style="padding:0;overflow:hidden"><div class="akhd"><span>Tarikh</span><span class="r">Sales</span><span class="r">Deduction</span><span class="r">Status</span></div>' +
    (d.D.length ? d.D.map(x => '<button class="akrow' + (GD.buka === x.t ? ' on' : '') + '" data-t="' + x.t + '"><b>' + akHari(x.t) + ' ' + (GD.buka === x.t ? '▴' : '▾') + '</b><span class="r">' + akRM(x.sale) + '</span><span class="r" style="color:#b42318">' + akRM(x.tolak) + '</span><span class="r">' + akSt(x.status) + '</span></button>' + (GD.buka === x.t && GD.h ? gdButir(GD.h) : '')).join('') : '<div class="empty">Belum ada sales untuk bulan ni. Upload CSV di atas.</div>') + '</section>';
  page('<div class="view" style="max-width:820px">' + akKp('Gaji Dr', 'Upload → semak → Hantar ke Dr. Dr ada 48 jam untuk approve / dispute.', d.owner ? '<a class="btn sm" href="#setting">⚙ Setting</a>' : '') + up + pil + nav + ring + senarai + '</div>');
  $('gdF').onchange = async e => { GD.fail = {}; try { for (const fl of e.target.files) { const r = akBacaFail(await fl.text()); GD.fail[r.jenis] = r.baris; } if (!GD.fail.bayar) toast('Payment Detailed belum dipilih'); } catch (er) { toast(er.message); } gdLukis(); };
  $('gdU').onclick = async () => { try { const L = akGabung(GD.fail.bayar, GD.fail.servis); const r = await api('drUpload', L); toast(r.baru + ' bayaran · ' + r.hari.join(', ')); GD.fail = {}; GD.bln = r.hari[r.hari.length - 1].slice(0, 7); GD.buka = ''; if (!GD.d.D.length) GD.dr = ''; GD.h = null; AV.gajidr(); } catch (er) { toast(er.message); } };
  akOn('[data-dr]', b => { GD.dr = b.dataset.dr; GD.buka = ''; GD.h = null; AV.gajidr(); });
  $('gdP').onclick = () => { GD.bln = akGeser(GD.bln, -1); GD.buka = ''; AV.gajidr(); }; $('gdN').onclick = () => { GD.bln = akGeser(GD.bln, 1); GD.buka = ''; AV.gajidr(); };
  akOn('[data-t]', async b => { if (GD.buka === b.dataset.t) { GD.buka = ''; GD.h = null; return gdLukis(); } GD.buka = b.dataset.t; GD.h = await api('drHariLab', GD.dr, GD.buka); GD.lab = GD.h.labFee || []; gdLukis(); });
  gdPasang();
}
function gdButir(h) {
  const ubah = /Calculating|Dispute/.test(h.status), dis = h.dispute;
  const borang = p => ubah ? '<details class="akmini-d"><summary class="small" style="cursor:pointer;color:#7a5a00;font-weight:700">+ deduction</summary><div class="akmini" data-so="' + esc(p.so) + '"><select class="in" data-j>' + h.jenis.map(j => '<option>' + esc(j) + '</option>').join('') + '</select><input class="in" data-p placeholder="perkara (cth. printed try-in)"><input class="in" data-rm inputmode="decimal" placeholder="RM" style="max-width:80px"><button class="btn sm gold" data-tambah>Tambah</button></div>' +
    p.tolak.filter(x => x[2] === 'manual').map(x => '<div class="small">' + esc(x[0]) + ' <button class="btn sm" data-buang="' + esc(x[3]) + '">buang</button></div>').join('') + '</details>' : '';
  const P = h.P.map(p => '<div' + (dis.indexOf(p.so) >= 0 ? ' style="background:#fff5f4"' : '') + '>' + akPesakit(p, dis.indexOf(p.so) >= 0 ? '<span class="akst r">dispute</span>' : '') + borang(p) + '</div>').join('');
  const jam = h.status === 'Calculating' ? '<div class="akmini"><label class="small" style="align-self:center">Jam kerja (clock in)</label><input class="in" id="gdJam" inputmode="decimal" value="' + h.K.jam + '" style="max-width:80px"><button class="btn sm" id="gdJS">Simpan jam</button></div>' : '';
  const aksi = h.status === 'Calculating' ? '<button class="btn gold" id="gdH">Hantar ke Dr (48 jam)</button>' :
    h.status === 'Hantar' ? '<div class="small">Dihantar ' + esc(h.hantar) + '. Menunggu Dr. Lepas 48 jam auto-Approved.</div>' :
    h.status === 'Dispute' ? '<div class="small" style="color:#b42318"><b>Sebab dispute:</b> ' + esc(h.sebab) + '</div><div class="small">Betulkan deduction di atas (kalau perlu), kemudian owner tekan Selesai.</div>' : h.putus ? '<div class="small">Owner: ' + esc(h.putus) + '</div>' : '';
  const own = GD.d.owner ? (/Dispute|Approved/.test(h.status) ? '<div class="akmini"><input class="in" id="gdNota" placeholder="nota untuk Dr (pilihan)"><button class="btn sm gold" id="gdPu">Selesai · Closed</button></div>' : '') + (h.status !== 'Calculating' ? '<button class="btn sm" id="gdBk" style="margin-top:6px">Buka semula (owner)</button>' : '') : '';
  // V59: kos lab BDL (kes PROSmile) yang belum ditolak · pilih pesakit hari ni, tekan Tolak
  const nmK = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  const lab = ubah && (GD.lab || []).length ? '<div class="card" style="border:1.5px solid #d4af37;margin-bottom:8px"><b>Kos lab BDL belum ditolak · ' + GD.lab.length + '</b><div class="small">Pilih pesakit hari ni, tekan Tolak. Ditolak sebelum kira komisen.</div>' +
    GD.lab.map(f => { const cadang = h.P.find(p => nmK(p.n).indexOf(nmK(f.p).slice(0, 5)) >= 0 || nmK(f.p).indexOf(nmK(p.n).slice(0, 5)) >= 0);
      return '<div class="akmini" data-lab="' + esc(f.kod) + '" style="flex-wrap:wrap"><div class="small" style="flex:1 1 100%"><b>' + esc(f.kod) + '</b> · ' + esc(f.p) + ' · ' + esc(f.sum) + ' · <b>' + akRM(f.rm) + '</b>' + (f.t ? ' · hantar ' + esc(f.t) : '') + '</div>' +
        '<select class="in" data-labso>' + (h.P.length ? h.P.map(p => '<option value="' + esc(p.so) + '"' + (cadang && cadang.so === p.so ? ' selected' : '') + '>' + esc(p.n) + '</option>').join('') : '<option value="">Tiada pesakit hari ni</option>') + '</select>' +
        '<button class="btn sm gold" data-labtolak="1">Tolak</button><button class="btn sm" data-lababai="1" title="Dah diurus cara lain">Dah urus</button></div>'; }).join('') + '</div>' : '';
  return '<div class="akdet">' + lab + P + akStaging(h.K) + jam + '<div style="margin-top:8px">' + aksi + own + '</div></div>';
}
function gdPasang() {
  const h = GD.h; if (!h) return; const ulang = async p => { try { GD.h = await p; GD.d = await api('drBulan', GD.dr, GD.bln); gdLukis(); } catch (e) { toast(e.message); } };
  const labUlang = async p => { try { GD.h = await p; GD.lab = GD.h.labFee || []; GD.d = await api('drBulan', GD.dr, GD.bln); gdLukis(); toast('Kos lab dikemas kini'); } catch (e) { toast(e.message); } };
  akOn('[data-labtolak]', b => { const w = b.closest('[data-lab]'), so = w.querySelector('[data-labso]').value; if (!so) return toast('Tiada pesakit untuk ditolak hari ni'); labUlang(api('labFeeTolak', w.dataset.lab, GD.dr, h.t, so)); });
  akOn('[data-lababai]', b => { const w = b.closest('[data-lab]'); if (confirm('Tanda kos lab ' + w.dataset.lab + ' sebagai dah diurus tanpa tolak di sini?')) labUlang(api('labFeeAbai', w.dataset.lab, GD.dr, h.t)); });
  akOn('[data-tambah]', b => { const w = b.closest('[data-so]'); ulang(api('drTolakTambah', GD.dr, h.t, w.dataset.so, w.querySelector('[data-j]').value, w.querySelector('[data-p]').value, w.querySelector('[data-rm]').value)); });
  akOn('[data-buang]', b => ulang(api('drTolakBuang', GD.dr, h.t, b.dataset.buang)));
  if ($('gdJS')) $('gdJS').onclick = () => ulang(api('drJam', GD.dr, h.t, $('gdJam').value));
  if ($('gdH')) $('gdH').onclick = () => ulang(api('drHantar', GD.dr, h.t));
  if ($('gdPu')) $('gdPu').onclick = () => ulang(api('drPutus', GD.dr, h.t, $('gdNota').value));
  if ($('gdBk')) $('gdBk').onclick = () => confirm2('Buka semula hari ni? Status jadi Calculating, Dr kena semak semula.', () => ulang(api('drBuka', GD.dr, h.t)));
}
function confirm2(t, fn) { if (window.confirm(t)) fn(); }
