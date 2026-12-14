// PROSmile Marketing: ringkasan bulan ni — siapa live berapa kali, mata, komisen. Untuk motivasi.
V.ringkasan = function () {
  const all = B.me.role === 'Owner' || B.me.role === 'Manager';
  const S = B.sum.slice().sort((a, b) => b.mata - a.mata);
  const me = S.find(s => s.nama === B.me.nama);
  const next = (n, unit) => n ? '<div class="small">' + n.lagi + ' ' + unit + ' lagi → ' + rm(n.rm) + '</div>' : '<div class="small">Tier tertinggi ✓</div>';
  const mine = me ? '<div class="card"><h3>Saya · bulan ni<span class="chip dark">' + rm(me.rm) + '</span></h3>' +
    '<div class="kv"><span>Live disahkan</span><b>' + me.live + ' · ' + me.mata + ' mata</b></div>' + next(me.nextLive, 'mata') +
    '<div class="kv"><span>Google review disahkan</span><b>' + me.review + '</b></div>' + next(me.nextReview, 'review') + '</div>' : '';
  const tb = '<div class="card"><h3>Live TikTok · ' + bulanNama(B.bulan) + '</h3><table class="t"><tr><th>Host</th><th>Live</th><th>Purata viewers</th><th>Mata</th>' + (all ? '<th>Komisen</th>' : '') + '</tr>' +
    S.map(s => '<tr class="' + (s.nama === B.me.nama ? 'me' : '') + '"><td>' + esc(s.nama) + '</td><td>' + s.live + '</td><td>' + s.viewers + '</td><td>' + s.mata + '</td>' +
      (all ? '<td><b>' + rm(s.rmLive) + '</b></td>' : '') + '</tr>').join('') + '</table>' +
    '<div class="small">Hanya live yang disahkan Manager dikira.</div></div>';
  const rv = '<div class="card"><h3>Google review</h3><table class="t"><tr><th>Staf</th><th>Disahkan</th>' + (all ? '<th>Komisen</th>' : '') + '</tr>' +
    S.slice().sort((a, b) => b.review - a.review).map(s => '<tr class="' + (s.nama === B.me.nama ? 'me' : '') + '"><td>' + esc(s.nama) + '</td><td>' + s.review + '</td>' +
      (all ? '<td><b>' + rm(s.rmReview) + '</b></td>' : '') + '</tr>').join('') + '</table></div>';
  const tier = (t, unit) => t.map(x => x.min + ' ' + unit + ' = ' + rm(x.rm)).join(' · ');
  return mine + tb + rv + '<div class="card"><h3>Tier komisen</h3><div class="small">Live: ' + esc(tier(B.tiers.Live, 'mata')) +
    '<br>Review: ' + esc(tier(B.tiers.Review, 'review')) + '</div></div>';
};

function bulanNama(m) { const B2 = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember']; const p = m.split('-'); return B2[Number(p[1]) - 1] + ' ' + p[0]; }
