// PROSmile: lukis sidebar dan kepala page. Laptop: sidebar sentiasa buka. Phone: jalur ikon sahaja, submenu jadi pills di atas (js/shell/phone.js).
PS.page = '';                  // modul page ini: staf / cs / stock …
PS.at = () => [PS.page, ''];   // [kunci menu, nama sub] yang sedang dibuka. Setiap page ganti fungsi ini.
PS.exp = null;                 // drop down yang dibuka
PS.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
PS.svg = (d, z) => '<svg width="' + z + '" height="' + z + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';

PS.bil = (o, n) => o.subs ? o.subs[n] || 0 : o.sub === n ? o.b || 0 : 0;   // nombor pada submenu
PS.url = u => /^(https?:|\.\.\/)/.test(u) ? u : PS.base + u;
PS.state = function () {
  const s = Sess.get() || {sids: {}}, i = PS.info(), n = PS.noti || {};
  return {sid: s.sids, role: i.role, me: i.me, stock: i.stock, baru: n.baru || 0, quote: n.quote || 0, balas: n.balas || 0, mohon: n.mohon || 0, trf: n.trf || 0, trfOn: !!n.trfOn, ld: n.ld || '', ldT: n.ldT || 0, kesB: n.kesB || 0, gantiB: n.gantiB || 0, cutiDr: n.cutiDr || 0, undiB: n.undiB || 0, lesenB: n.lesenB || 0, gerakB: n.gerakB || 0, balikB: n.balikB || 0, chatT: n.chatT || 0, chatB: n.chatB || 0, pend: Number(localStorage.getItem('psPend') || 0), slip: n.slip && n.slip > (localStorage.getItem('psSlip') || '') ? 1 : 0, contoh: PS.real() === 'owner' && PS.win() !== 'owner'};
};
PS.draw = function () {
  if (!document.body || !Sess.get()) return;
  let side = document.getElementById('psSide');
  if (!side) {
    document.body.classList.add('ps', 'pg-' + PS.page);
    document.body.insertAdjacentHTML('afterbegin', '<nav id="psSide" class="ps-side" aria-label="Menu"></nav><header class="ps-top"><b id="psCrumb"></b><div id="psHd" class="ps-hd"></div></header><div id="psPl" class="ps-pl"></div><div id="psBan"></div><div id="psAk"></div>');
    side = document.getElementById('psSide');
    side.onclick = PS.click;
    document.getElementById('psAk').onclick = PS.click;
  }
  const s = Sess.get(), x = PS.state(), w = PS.win(), real = PS.real(), at = PS.at(), E = PS.esc, G = PS.menu(w, x);
  if (PS.exp === null) PS.exp = at[0];
  const nama = x.me.nama || s.name || '', tajuk = {owner: 'Owner', manager: 'Manager', dr: 'Doktor', staf: 'Staf' + (x.me.bahagian && !x.contoh ? ' · ' + x.me.bahagian : ''), pc: 'Akaun klinik'}[w];
  const bdg = (n, red) => n > 0 ? '<span class="ps-b' + (red ? ' red' : '') + '">' + n + '</span>' : '';
  const soon = '<small>akan datang</small>', chev = '<em>' + PS.svg('M6 9l6 6 6-6', 16) + '</em>';
  let nm = '', sn = '', W2 = '';
  const item = i => {
    const o = i[5] || {}, cur = at[0] === i[0], has = i[4].length > 0, op = has && PS.exp === i[0];
    if (cur) { nm = i[1]; sn = at[1] || ''; }
    return '<div class="ps-i' + (cur ? ' on' : '') + (op ? ' op' : '') + '"><a href="' + E(PS.url(i[3])) + '"' + (/^http/.test(i[3]) ? ' target="_blank" rel="noopener"' : '') + ' data-k="' + i[0] + '"' + (has ? ' data-sub="1"' : '') + (cur ? ' aria-current="page"' : '') + '>' +
      PS.svg(PS.ICON[i[0]] || PS.ICON.utama, 19) + '<span class="ps-l">' + E(i[1]) + ((PS.LAP || []).indexOf(i[0]) >= 0 ? '<i class="ps-lap" title="Lebih sesuai di laptop">' + PS.svg('M4 5h16v10H4zM2 19h20', 12) + '</i>' : '') + '</span><span class="ps-r">' + E(i[2]) + '</span>' + bdg(o.b, o.red) + (o.soon ? soon : '') + (has ? chev : '') + '</a>' +
      (has ? '<div class="ps-s">' + i[4].map(z => '<a href="' + E(PS.url(z[1])) + '" data-z="1" class="' + (cur && at[1] === z[0] ? 'on' : '') + '"><span>' + E(z[0]) + '</span>' + (PS.bil(o, z[0]) ? bdg(PS.bil(o, z[0]), o.red) : '') + (z[2] ? soon : '') + '</a>').join('') + '</div>' : '') + '</div>';
  };
  const W = [['owner', 'Window Owner'], ['manager', 'Window Manager'], ['dr', 'Window Dr'], ['staf', 'Window Staf']].filter(z => real === 'owner' && z[0] !== w && typeof psLatihOn === 'function' && psLatihOn())   /* V161: satu app satu kerja. Tukar window hanya dalam Mode latihan */, lab = real === 'owner' || x.me.lab;
  const y = side.scrollTop;
  side.innerHTML = '<div class="ps-logo"><img src="' + PS.root + 'icon-192.png" alt=""><b>PRO<i>Smile</i></b></div>' +
    '<div class="ps-me"><span>' + E((nama.replace(/^Dr /, '') || '?')[0]) + '</span><div><b>' + E(nama) + '</b><small>' + E(tajuk) + '</small></div></div>' +
    G.filter(g => g[1].length).map(g => '<div class="ps-g">' + (g[0] ? '<h6>' + g[0] + '</h6>' : '') + g[1].map(item).join('') + '</div>').join('') +
    '<div class="ps-w">' + (W2 = '<button data-app="1">Setting app: kunci dan noti</button>' + (PS.qr() ? '<button data-qr="1" class="qr">Papar QR clock in</button>' : '') + (W.length ? '<h6>TUKAR WINDOW</h6>' : '') + W.map(z => '<button data-w="' + z[0] + '">' + z[1] + '</button>').join('') + '' +
    (real === 'owner' ? '<button data-v2="1">Layout baru (Staff / Dr): ' + (PS.v2pref() === '1' ? 'ON' : 'OFF') + '</button>' : '') + '<button data-out="1" class="out">Log keluar</button>') + '</div>';
  side.scrollTop = y;
  const u = {nama: nama, tajuk: tajuk, win: 'Window ' + {owner: 'Owner', manager: 'Manager', dr: 'Dr', staf: 'Staf', pc: 'Laptop kaunter'}[w], gambar: s.picture, aksi: W2};
  PS.phone(G.reduce((a, g) => a.concat(g[1]), []).find(i => i[0] === at[0]), at[1], u);
  if (PS.v2 && PS.v2()) PS.bawah(x, u); else { document.body.classList.remove('v2'); const b = document.getElementById('psBot'); if (b) b.remove(); }   // V51: layout bottom menu
  document.getElementById('psCrumb').textContent = ('Window ' + {owner: 'Owner', manager: 'Manager', dr: 'Dr', staf: 'Staf', pc: 'Laptop kaunter'}[w] + (nm ? ' / ' + nm : '') + (sn ? ' / ' + sn : '')).toUpperCase();
};
PS.v2pref = () => { try { return localStorage.getItem('psV2') || ''; } catch (e) { return ''; } };
PS.click = function (e) {
  const a = e.target.closest('a,button'); if (!a) return;
  if (a.dataset.out) return PS.logout();
  if (a.dataset.app) { location.href = PS.base + 'app.html'; return; }
  if (a.dataset.v2) { try { localStorage.setItem('psV2', PS.v2pref() === '1' ? '0' : '1'); } catch (x) {} document.getElementById('psAk').innerHTML = ''; PS.draw(); if (typeof toast === 'function') toast(PS.v2pref() === '1' ? 'Layout baru ON (Owner, Staf, Dr, Marketing)' : 'Layout lama'); return; }
  if (a.dataset.qr) { window.open(PS.base + 'qr.html', 'psQrTab'); return; }
  if (a.dataset.w) return PS.setWin(a.dataset.w);
  if (a.dataset.lab) { const u = PS.info().labUrl || 'https://bobbydentallab.github.io/bdl-app/app/'; location.href = u; return; }   // LAB_URL dalam Config HR menang; kosong = link default portal BDL
  const full = window.innerWidth > 820, k = a.dataset.k;
  // Laptop: menu yang sedang aktif buka / tutup drop down. Phone: terus buka, submenu ada dalam pills.
  if (k && a.dataset.sub && full && (PS.at()[0] === k || PS.exp === k)) { e.preventDefault(); PS.exp = PS.exp === k ? '' : k; PS.draw(); return; }
  if (k) PS.exp = k;
};
/** Panggil dalam setiap page: PS.start('cs', () => ['cs', 'Leads']) */
PS.start = function (page, at) {
  PS.page = page; if (at) PS.at = at;
  const go = () => { PS.draw(); PS.learn(); if (PS.poll) PS.poll(); if (window.requestIdleCallback) setTimeout(() => requestIdleCallback(LAJU.panas), 1800); else setTimeout(LAJU.panas, 2500); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.addEventListener('hashchange', () => setTimeout(() => { PS.exp = PS.at()[0]; PS.lagi = false; PS.draw(); window.scrollTo(0, 0); }, 0));
};
