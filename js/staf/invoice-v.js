// V67: Invoice maker dalam app yang sama (Owner › Resit › Invoice). Tiada page/tetingkap baru.
// Guna template mockup yang sama (js/lab/invoice.js + inv-live.js), dipasang dalam staf.html.
const INV_JS = ['js/lab/dc.js', 'js/lab/invoice.js', 'js/lab/inv-live.js'];
function invMuatJs() {
  if (window._invJs) return window._invJs;
  return window._invJs = INV_JS.reduce((p, f) => p.then(() => new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = (typeof PS !== 'undefined' && PS.root || '') + f; s.onload = ok; s.onerror = () => no(new Error('Gagal muat ' + f)); document.head.appendChild(s);
  })), Promise.resolve());
}
V.invoice = {tab: 'resit', async render() {
  page('<style>#invMount>div{height:auto!important;max-width:none!important;overflow:visible!important}#invMount header{display:none!important}#invMount [style*="inset: 0"]{position:fixed!important;z-index:60!important}#invMount [role=status]{position:fixed!important;bottom:96px!important;z-index:61!important}#invMount label{min-width:0}#invMount input,#invMount select{min-width:0!important;max-width:100%!important;box-sizing:border-box!important}</style>' +
    '<div class="view" style="padding:0"><div id="invMount"><div class="card muted" style="margin:14px">Memuat…</div></div></div>');
  try { await invMuatJs(); } catch (e) { return $('invMount').innerHTML = '<div class="card" style="margin:14px">' + esc(e.message) + '</div>'; }
  if (!$('invMount')) return;
  class InvDalam extends InvLive {
    keResit() { go('resit'); }
    renderVals() { const v = super.renderVals(); v.pills = []; return v; }   // pill Resit/Invoice dah ada di atas
  }
  $('invMount').innerHTML = '';
  DC.pasang($('invMount'), LAB_TPL_INV, InvDalam, {});
}};
