// Gaji saya (Dr): tekan tarikh → tick pesakit yang betul → Hantar. Yang tak ditick = dispute (sebab wajib). 48 jam, lepas tu auto-Approved.
const GS = {bln: '', d: null, buka: '', h: null, x: {}};
/** Owner sebagai Dr: minta kiraan dia sendiri, bukan Dr pertama dalam senarai. */
const gsAku = () => PS.real() === 'owner' ? String((Sess.get() || {}).email || '').toLowerCase() : '';
AV.saya = async () => { GS.d = await api('drBulan', gsAku(), GS.bln); GS.bln = GS.d.bln; if (GS.buka) GS.h = await api('drHari', GS.d.dr, GS.buka); gsLukis(); };
function gsLukis() {
  const d = GS.d;
  const nav = '<div class="aknav"><button class="btn sm" id="gsP">‹</button><b>' + akBln(d.bln) + '</b><button class="btn sm" id="gsN">›</button></div>';
  const ring = '<section class="card"><div class="akk"><span>Sales</span><b>' + akRM(d.jum.sale) + '</b></div><div class="akk"><span>Deduction</span><b>' + akRM(d.jum.tolak) + '</b></div><div class="akk g"><span>Earning bulan ni</span><b>' + akRM(d.jum.earn) + '</b></div></section>';
  const nota = '<div class="card" style="background:#fff8e1;font-size:13px;display:block">Tekan <span style="font-weight:800">tarikh</span> untuk tengok pesakit. Tick yang betul, buang tick yang nak dispute, kemudian Hantar. Ada <span style="font-weight:800">48 jam</span>, lepas tu auto-Approved.</div>';
  const L = '<section class="card" style="padding:0;overflow:hidden"><div class="akhd"><span>Tarikh</span><span class="r">Sales</span><span class="r">Deduction</span><span class="r">Status</span></div>' +
    (d.D.length ? d.D.map(x => '<button class="akrow' + (GS.buka === x.t ? ' on' : '') + '" data-t="' + x.t + '"><b>' + akHari(x.t) + ' ' + (GS.buka === x.t ? '▴' : '▾') + '</b><span class="r">' + akRM(x.sale) + '</span><span class="r" style="color:#b42318">' + akRM(x.tolak) + '</span><span class="r">' + akSt(x.status) + '</span></button>' + (GS.buka === x.t && GS.h ? gsButir(GS.h) : '')).join('') : '<div class="empty">Belum ada hari yang dihantar untuk bulan ni.' + (gsAku() ? '<br><br>Kalau patutnya ada, nama kau mungkin belum dipadankan. Semak di laptop: <b>PROSmile Accounting › Setting Gaji Dr › Senarai Dr</b>.' : '') + '</div>') + '</section>';
  page('<div class="view" style="max-width:820px">' + akKp('Gaji saya', d.nama) + nav + ring + nota + L + gsBayaran() + '</div>');
  if (!GS.pv) api('pvSenarai', {}).then(r => { GS.pv = r; const el = $('gsPV'); if (el) el.outerHTML = gsBayaran(); }).catch(() => {});
  $('gsP').onclick = () => { GS.bln = akGeser(GS.bln, -1); GS.buka = ''; AV.saya(); }; $('gsN').onclick = () => { GS.bln = akGeser(GS.bln, 1); GS.buka = ''; AV.saya(); };
  akOn('[data-t]', async b => { if (GS.buka === b.dataset.t) { GS.buka = ''; GS.h = null; return gsLukis(); } GS.buka = b.dataset.t; GS.x = {}; GS.h = await api('drHari', GS.d.dr, GS.buka); gsLukis(); });
  akOn('[data-x]', b => { const so = b.dataset.x; GS.x[so] = !GS.x[so]; gsLukis(); });
  if ($('gsH')) $('gsH').onclick = async () => { const dis = Object.keys(GS.x).filter(k => GS.x[k]); try { GS.h = await api('drJawab', GS.h.t, dis, $('gsS') ? $('gsS').value : ''); toast(dis.length ? 'Dispute dihantar kepada owner' : 'Approved ✓'); GS.d = await api('drBulan', gsAku(), GS.bln); gsLukis(); } catch (e) { toast(e.message); } };
}
function gsButir(h) {
  const boleh = h.status === 'Hantar', dis = boleh ? Object.keys(GS.x).filter(k => GS.x[k]) : h.dispute;
  const P = h.P.map(p => { const x = dis.indexOf(p.so) >= 0; return '<div' + (x ? ' style="background:#fff5f4"' : '') + '>' + akPesakit(p, '<button class="akbox' + (x ? ' x' : '') + '"' + (boleh ? ' data-x="' + esc(p.so) + '"' : ' disabled') + ' aria-label="' + (x ? 'Dispute' : 'Betul') + '">' + (x ? '✕' : '✓') + '</button>') + '</div>'; }).join('');
  const n = h.P.length - dis.length;
  const aksi = boleh ? (dis.length ? '<input class="in" id="gsS" placeholder="Sebab dispute (wajib)" style="margin-top:8px">' : '') + '<button class="btn ' + (dis.length ? '' : 'gold') + '" id="gsH" style="margin-top:8px;width:100%">' + (dis.length ? 'Hantar · Approve ' + n + ', Dispute ' + dis.length : 'Approve semua (' + h.P.length + ' pesakit)') + '</button>' :
    '<div class="small" style="margin-top:8px">' + (h.status === 'Dispute' ? 'Dispute dihantar: ' + esc(h.sebab) + '. Menunggu owner.' : h.status === 'Approved' ? 'Dah approve.' + (h.sebab ? ' (' + esc(h.sebab) + ')' : '') : h.status === 'Closed' ? 'Selesai. ' + esc(h.putus) : '') + '</div>';
  return '<div class="akdet">' + P + akStaging(h.K) + aksi + '</div>';
}

// V131: Sejarah bayaran (Payment voucher) + penyata bulanan untuk loan / cukai
function gsBayaran() {
  const L = ((GS.pv || {}).list || []).filter(x => x.st === 'Dah bayar');
  return '<section class="card" id="gsPV" style="display:block"><h3>💰 Sejarah bayaran</h3>' +
    (GS.pv ? (L.length ? '<div class="bbj"><table><thead><tr><th>Tarikh bayar</th><th>No PV</th><th>Tempoh</th><th class="r">Jumlah</th></tr></thead><tbody>' + L.map(x => '<tr><td>' + esc(x.bayar) + '</td><td>' + esc(x.no) + '</td><td>' + (x.mula ? esc(x.mula.slice(8) + '/' + x.mula.slice(5, 7) + '–' + x.akhir.slice(8) + '/' + x.akhir.slice(5, 7)) : '-') + '</td><td class="r"><b>' + akRM(x.rm) + '</b></td></tr>').join('') + '</tbody></table></div>' : '<div class="small">Belum ada bayaran direkod.</div>') : '<div class="small">Memuatkan…</div>') +
    '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><input class="in" type="month" id="gsPm" value="' + (GS.bln || '') + '" style="width:170px"><button class="btn" onclick="gsPenyata(false)">⬇ Penyata asas</button><button class="btn" onclick="gsPenyata(true)">⬇ Penyata terperinci</button></div>' +
    '<div class="small" style="margin-top:6px">Asas: tarikh kerja + bayaran. Terperinci: termasuk sales, deduction dan komisen setiap hari. Tekan, kemudian pilih Save as PDF.</div></section>';
}
async function gsPenyata(detail) {
  const b = ($('gsPm') || {}).value || GS.bln, w = window.open('', '_blank'); if (w) w.document.write('<p style="font-family:sans-serif">Menyediakan penyata…</p>');
  try {
    const p = await api('pvPenyata', (GS.d || {}).dr || '', b, detail), R = v => Number(v || 0).toLocaleString('en-MY', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    const rows = p.pv.map(x => '<tr><td>' + x.bayar + '</td><td>' + x.no + '</td><td>' + (x.mula ? x.mula + ' hingga ' + x.akhir : '-') + '</td><td>' + x.n + '</td><td class="r">' + R(x.rm) + '</td></tr>' +
      (detail && x.hari ? '<tr><td colspan="5"><table class="d"><tr><th>Tarikh</th><th class="r">Sales</th><th class="r">Deduction</th><th class="r">Nett</th><th class="r">Komisen</th><th class="r">Basic</th><th class="r">Earning</th></tr>' + x.hari.map(h => '<tr><td>' + h.t + '</td><td class="r">' + R(h.sale) + '</td><td class="r">' + R(h.tolak) + '</td><td class="r">' + R(h.ns) + '</td><td class="r">' + R(h.kom) + ' (' + h.rate + '%)</td><td class="r">' + R(h.basic) + '</td><td class="r">' + R(h.earn) + '</td></tr>').join('') + '</table></td></tr>' : '')).join('');
    const html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Penyata ' + p.nama + ' ' + p.bln + '</title><style>body{font-family:Arial,sans-serif;padding:28px;color:#111}h1{font-size:20px;margin:0}table{width:100%;border-collapse:collapse;margin-top:14px;font-size:13px}th,td{border-bottom:1px solid #ddd;padding:6px;text-align:left}.r{text-align:right}.d{margin:4px 0 8px;font-size:11px;background:#fafafa}.t td{font-weight:800;border-top:2px solid #111}@media print{button{display:none}}</style></head><body>' +
      '<button onclick="print()">Save as PDF / Print</button><h1>' + p.klinik + '</h1><div>Penyata bayaran bulanan · ' + p.bln + '</div><div style="margin-top:6px"><b>' + p.nama + '</b></div>' +
      '<table><tr><th>Tarikh bayar</th><th>No PV</th><th>Tempoh kerja</th><th>Hari</th><th class="r">Jumlah (RM)</th></tr>' + (rows || '<tr><td colspan="5">Tiada bayaran dalam bulan ni.</td></tr>') + '<tr class="t"><td colspan="4">Jumlah dibayar</td><td class="r">' + R(p.jum) + '</td></tr></table>' +
      '<p style="font-size:11px;color:#666;margin-top:24px">Dijana dari sistem PROSmile pada ' + new Date().toLocaleDateString('ms-MY') + '.</p></body></html>';
    if (w) { w.document.open(); w.document.write(html); w.document.close(); } else toast('Benarkan pop-up untuk muat turun penyata', true);
  } catch (e) { if (w) w.close(); toast(e.message, true); }
}
