// PROSmile: sambungkan sidebar dengan page modul sedia ada (CS, Stock, Bayaran, Marketing, COGS, SOP).
// Fungsi modul tak berubah; hanya pilihan tab datang dari sidebar (#hash), bukan dari menu lama.
(function () {
  const h = () => decodeURIComponent(location.hash.slice(1)).split('|')[0], setH = k => { if (h() !== k) history.replaceState(null, '', '#' + k); };
  const M = {
    cs() {
      const N = {dashboard: 'Daily Dashboard', leads: 'Leads', fta: 'FTA', quote: 'Quotation', queue: 'Queue manager', settings: 'Settings'}, r0 = render;
      if (N[h()]) page = h();
      render = function () { if (!isMgr() && (page === 'queue' || page === 'settings')) page = 'dashboard'; r0(); setH(page); PS.setRole('cs', S.me.role); PS.draw(); };
      window.addEventListener('hashchange', () => { if (S && N[h()]) { page = h(); render(); } });
      return () => ['cs', N[page] || N.dashboard];
    },
    stock() {
      const N = {inv: 'Inventory', buy: 'Buying List', bought: 'Bought List', rcv: 'Receival', set: 'Setting'}, r0 = render;
      if (N[h()]) S.tab = h();
      render = function () { r0(); setH(S.tab); PS.setStock({me: S.me, perms: S.perms}); PS.draw(); };
      window.addEventListener('hashchange', () => { if (S.me && N[h()]) { S.tab = h(); render(); } });
      return () => ['stock', N[S.tab] || ''];
    },
    marketing() {
      const dlmCs = k => k === 'lapor' || k === 'semak' || (k === 'prestasi' && B && B.me.role === 'Kaunter'), ada = k => k && B && ((MAIN[B.me.role] || MAIN.Kaunter).indexOf(k) >= 0 || (k === 'semak' && B.me.role === 'Owner')), d0 = draw, s0 = start, mula = h();
      draw = function () {
        d0(); setH(T);
        // Live & review (dalam menu CS): pill atas ikut peranan
        const P = {Manager: [['semak', 'Semak claim'], ['lapor', 'Lapor']], Kaunter: [['lapor', 'Lapor'], ['prestasi', 'Prestasi saya']]}[B.me.role];
        if (P && P.some(x => x[0] === T)) document.querySelector('.tabs2').insertAdjacentHTML('afterend', '<div class="sub2 c">' + P.map(x => '<button class="' + (T === x[0] ? 'on' : '') + '" onclick="tab(\'' + x[0] + '\')">' + x[1] + '</button>').join('') + '</div>');
        const b = document.querySelector('.bar b'); if (b && dlmCs(T)) b.textContent = 'Live & review';
        PS.setRole('marketing', B.me.role); PS.draw(); };
      start = async function () { await s0(); if (ada(mula) && mula !== T) await tab(mula); };
      window.addEventListener('hashchange', () => { if (ada(h()) && h() !== T) tab(h()); });
      return () => dlmCs(T || mula) ? ['cs', PS.info().role.cs || PS.win() === 'owner' || Sess.get().sids.cs ? 'Live & review' : ''] : ['marketing', PS.win() === 'manager' ? '' : NAMA[T || mula] || ''];
    },
    bayaran() {
      const dr = () => PS.win() === 'dr';
      return () => ['bayaran', PS.win() === 'owner' || dr() ? ({owner: 'Tutup bulan', slip: dr() ? 'Statement & payslip' : 'Payslip Dr', setting: 'Settings'}[h()] || 'Semakan harian') : ''];
    },
    cogs() { return () => ['cogs', '']; },
    sop() {
      window.addEventListener('hashchange', () => { if (typeof tab === 'function') tab(h() === 's' ? 's' : 'p'); });
      return () => ['sop', h() === 's' ? 'SOP klinik' : 'Panduan app'];
    }
  };
  // Data baru sampai (js/laju.js) → lukis semula tanpa tukar tempat user.
  const SG = {
    cs: (a, d) => { S = d; render(); },
    stock: (a, d) => { S.me = d.me; S.perms = d.perms; S.data = d.data; render(); },
    marketing: (a, d) => { if (a === 'getBoot') B = d; else { PT = d; PM = d.bulan; } draw(); },
    bayaran: (a, d) => { if (a === 'getBoot') Object.assign(BOOT, d); else route(); }
  };
  LAJU.segar = (m, a, d) => { if (SG[m] && m === PS.page) SG[m](a, d); };
  PS.modul = m => PS.start(m, M[m]());
})();
