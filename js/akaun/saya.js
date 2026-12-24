// Gaji saya (Dr): tekan tarikh → tick pesakit yang betul → Hantar. Yang tak ditick = dispute (sebab wajib). 48 jam, lepas tu auto-Approved.
const GS = {bln: '', d: null, buka: '', h: null, x: {}};
AV.saya = async () => { GS.d = await api('drBulan', '', GS.bln); GS.bln = GS.d.bln; if (GS.buka) GS.h = await api('drHari', GS.d.dr, GS.buka); gsLukis(); };
function gsLukis() {
  const d = GS.d;
  const nav = '<div class="aknav"><button class="btn sm" id="gsP">‹</button><b>' + akBln(d.bln) + '</b><button class="btn sm" id="gsN">›</button></div>';
  const ring = '<section class="card"><div class="akk"><span>Sales</span><b>' + akRM(d.jum.sale) + '</b></div><div class="akk"><span>Deduction</span><b>' + akRM(d.jum.tolak) + '</b></div><div class="akk g"><span>Earning bulan ni</span><b>' + akRM(d.jum.earn) + '</b></div></section>';
  const nota = '<div class="card" style="background:#fff8e1;font-size:13px;display:block">Tekan <span style="font-weight:800">tarikh</span> untuk tengok pesakit. Tick yang betul, buang tick yang nak dispute, kemudian Hantar. Ada <span style="font-weight:800">48 jam</span>, lepas tu auto-Approved.</div>';
  const L = '<section class="card" style="padding:0;overflow:hidden"><div class="akhd"><span>Tarikh</span><span class="r">Sales</span><span class="r">Deduction</span><span class="r">Status</span></div>' +
    (d.D.length ? d.D.map(x => '<button class="akrow' + (GS.buka === x.t ? ' on' : '') + '" data-t="' + x.t + '"><b>' + akHari(x.t) + ' ' + (GS.buka === x.t ? '▴' : '▾') + '</b><span class="r">' + akRM(x.sale) + '</span><span class="r" style="color:#b42318">' + akRM(x.tolak) + '</span><span class="r">' + akSt(x.status) + '</span></button>' + (GS.buka === x.t && GS.h ? gsButir(GS.h) : '')).join('') : '<div class="empty">Belum ada hari yang dihantar untuk bulan ni.</div>') + '</section>';
  page('<div class="view" style="max-width:820px">' + akKp('Gaji saya', d.nama) + nav + ring + nota + L + '</div>');
  $('gsP').onclick = () => { GS.bln = akGeser(GS.bln, -1); GS.buka = ''; AV.saya(); }; $('gsN').onclick = () => { GS.bln = akGeser(GS.bln, 1); GS.buka = ''; AV.saya(); };
  akOn('[data-t]', async b => { if (GS.buka === b.dataset.t) { GS.buka = ''; GS.h = null; return gsLukis(); } GS.buka = b.dataset.t; GS.x = {}; GS.h = await api('drHari', GS.d.dr, GS.buka); gsLukis(); });
  akOn('[data-x]', b => { const so = b.dataset.x; GS.x[so] = !GS.x[so]; gsLukis(); });
  if ($('gsH')) $('gsH').onclick = async () => { const dis = Object.keys(GS.x).filter(k => GS.x[k]); try { GS.h = await api('drJawab', GS.h.t, dis, $('gsS') ? $('gsS').value : ''); toast(dis.length ? 'Dispute dihantar kepada owner' : 'Approved ✓'); GS.d = await api('drBulan', '', GS.bln); gsLukis(); } catch (e) { toast(e.message); } };
}
function gsButir(h) {
  const boleh = h.status === 'Hantar', dis = boleh ? Object.keys(GS.x).filter(k => GS.x[k]) : h.dispute;
  const P = h.P.map(p => { const x = dis.indexOf(p.so) >= 0; return '<div' + (x ? ' style="background:#fff5f4"' : '') + '>' + akPesakit(p, '<button class="akbox' + (x ? ' x' : '') + '"' + (boleh ? ' data-x="' + esc(p.so) + '"' : ' disabled') + ' aria-label="' + (x ? 'Dispute' : 'Betul') + '">' + (x ? '✕' : '✓') + '</button>') + '</div>'; }).join('');
  const n = h.P.length - dis.length;
  const aksi = boleh ? (dis.length ? '<input class="in" id="gsS" placeholder="Sebab dispute (wajib)" style="margin-top:8px">' : '') + '<button class="btn ' + (dis.length ? '' : 'gold') + '" id="gsH" style="margin-top:8px;width:100%">' + (dis.length ? 'Hantar · Approve ' + n + ', Dispute ' + dis.length : 'Approve semua (' + h.P.length + ' pesakit)') + '</button>' :
    '<div class="small" style="margin-top:8px">' + (h.status === 'Dispute' ? 'Dispute dihantar: ' + esc(h.sebab) + '. Menunggu owner.' : h.status === 'Approved' ? 'Dah approve.' + (h.sebab ? ' (' + esc(h.sebab) + ')' : '') : h.status === 'Closed' ? 'Selesai. ' + esc(h.putus) : '') + '</div>';
  return '<div class="akdet">' + P + akStaging(h.K) + aksi + '</div>';
}
