// Link Install (?pasang=1) yang ditekan dari WhatsApp boleh ditangkap oleh app PROSmile lain yang dah ada di phone (cth. Owner lama, skop /staff/).
// Dalam app lain, butang install tak akan keluar. Jadi: beritahu, dan buka semula dalam Chrome.
function psKeChrome(u) { return 'intent://' + u.replace(/^https?:\/\//, '').replace(/#.*$/, '') + '#Intent;scheme=https;package=com.android.chrome;end'; }
(function () {
  if (!window.PS_DIR || !/[?&]pasang=1/.test(location.search) || !(matchMedia('(display-mode: standalone)').matches || navigator.standalone)) return;
  const n = {owner: 'PROSmile Owner', dr: 'PROSmile Dr', mkt: 'Pusat Marketing', plan: 'BDL Planner', admin: 'Pusat Admin', akaun: 'Pusat Accounting', bdl: 'Pusat Lab', bdldr: 'BDL Dr'}[window.PS_DIR], en = /^(bdl|plan)/.test(window.PS_DIR), and = /Android/i.test(navigator.userAgent), u = location.href.replace(/#.*$/, '');
  window.stop();
  document.documentElement.innerHTML = '<head><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + n + '</title></head><body style="margin:0;background:#f4f4f4;color:#111;font:16px/1.5 system-ui,sans-serif"><main style="max-width:380px;margin:14vh auto 0;padding:24px;text-align:center"><h1 style="font-size:24px;margin:0 0 8px">' + (en ? 'Install ' + n + ' from Chrome' : 'Install ' + n + ' dari Chrome') + '</h1><p>' +
    (en ? 'This link opened inside another app on your phone, so it cannot be installed from here.' : 'Link ni terbuka dalam app lain di phone anda, jadi tak boleh install dari sini.') + '</p>' + (and ? '<a href="' + psKeChrome(u) + '" style="display:block;margin-top:18px;line-height:52px;border-radius:14px;background:#d4af37;color:#111;font-weight:800;text-decoration:none">' + (en ? 'Open in Chrome' : 'Buka dalam Chrome') + '</a>' : '<p style="user-select:all;word-break:break-all;background:#fff;border-radius:12px;padding:12px">' + u + '</p>') + '</main></body>';
})();
