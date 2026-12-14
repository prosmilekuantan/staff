// PROSmile Marketing: Video — Ayu hantar footage (upload ke folder Drive) → Dr edit & letak video siap + caption → Ayu post & tampal link.
const VD = {konsep: 'Clinical', consent: false, open: ''};

V.video = function () {
  const D = PT.video, owner = B.me.role === 'Owner', mkt = owner || B.me.role === 'Marketing';
  if (D.perluUpgrade) return '<div class="empty">Tab Video belum wujud. Dr perlu run <b>upgradeV3</b> dalam Apps Script.</div>';
  const L = D.list, by = s => L.filter(v => v.Status === s);
  const kpi = D.kpi.map(k => '<div class="card"><h3>KPI ' + esc(k.nama) + ' · ' + bulanNama(PT.bulan) + '</h3>' +
    meter('Footage dihantar', k.footage, D.target.footage) + meter('Video dipost', k.post, D.target.post) +
    (owner ? '<div class="small">Ubah sasaran: <button class="lnk" onclick="kpiSet(\'KPIFootage\')">footage</button> · <button class="lnk" onclick="kpiSet(\'KPIPost\')">post</button></div>' : '') + '</div>').join('');
  const card = v => {
    const o = VD.open === v.ID;
    let h = '<div class="card" style="gap:6px"><div class="kv"><b>' + esc(v.Konsep) + ' · ' + bila(v.Tarikh) + '</b>' + vstat(v.Status) + '</div>' +
      (v.Nota ? '<div>' + esc(v.Nota) + '</div>' : '') + '<div class="small">Oleh ' + esc(v.Oleh) + ' · consent ✓</div>' +
      (v.Ref ? '<a class="lnk2" target="_blank" href="' + esc(v.Ref) + '">🔗 Video reference</a>' : '') +
      '<a class="lnk2" target="_blank" href="' + esc(v.Folder) + '">📁 Folder footage</a>';
    if (v.Status === 'Footage masuk') {
      if (owner) h += o ? '<label class="lb">Link video siap (Drive)</label><input class="in" id="vs_l" placeholder="https://drive.google.com/...">' +
        '<label class="lb">Caption</label><textarea class="in" id="vs_c" rows="4"></textarea><div class="acts"><button class="btn gold" onclick="vSiap(\'' + v.ID + '\')">✓ Siap & approve</button><button class="btn ghost" onclick="VD.open=\'\';draw()">Tutup</button></div>'
        : '<button class="btn ghost" onclick="VD.open=\'' + v.ID + '\';draw()">✎ Letak video siap</button>';
      else h += '<div class="small">Upload footage ke folder 📁 di atas. Dr akan edit.</div>';
      h += '<button class="lnk" onclick="if(confirm(\'Batal permintaan ni?\'))pact(\'batalVideo\',\'' + v.ID + '\')">Batal</button>';
    }
    if (v.Status === 'Siap' || v.Status === 'Dah post') {
      h += '<a class="lnk2" target="_blank" href="' + esc(v.Siap) + '">▶ Video siap</a>' +
        (v.Caption ? '<div class="ocr" style="max-height:none">' + esc(v.Caption) + '</div><button class="btn ghost" onclick="copyCap(\'' + v.ID + '\')">📋 Salin caption</button>' : '');
      if (v.Status === 'Siap' && mkt) h += '<label class="lb">Link post (isi yang dah dipost)</label>' +
        ['IG', 'FB', 'TT'].map(k => '<input class="in" id="vp_' + k + '_' + v.ID + '" placeholder="Link ' + {IG: 'Instagram', FB: 'Facebook', TT: 'TikTok'}[k] + '">').join('') +
        '<button class="btn gold" onclick="vPost(\'' + v.ID + '\')">✓ Dah post</button>';
      if (v.Status === 'Dah post') h += '<div class="row" style="gap:10px">' + ['IG', 'FB', 'TT'].filter(k => v[k]).map(k => '<a class="lnk2" target="_blank" href="' + esc(v[k]) + '">' + k + ' ↗</a>').join('') + '</div>';
    }
    return h + '</div>';
  };
  const form = mkt ? '<div class="card"><h3>Hantar footage</h3><label class="lb">Konsep</label><div class="pills">' +
    ['Clinical', 'Promo', 'Trending'].map(k => '<button class="pill dk' + (VD.konsep === k ? ' on' : '') + '" onclick="VD.konsep=\'' + k + '\';vKeep()">' + k + '</button>').join('') + '</div>' +
    (VD.konsep === 'Trending' ? '<input class="in" id="vf_r" placeholder="Link video reference (TikTok)">' : '') +
    '<input class="in" id="vf_n" placeholder="Nota: rawatan apa, part penting (cth reveal minit 2:10)">' +
    '<label class="tick" style="background:#fff8e1;cursor:pointer" onclick="VD.consent=!VD.consent;vKeep()"><span class="bx" style="' + (VD.consent ? 'background:#18794e;border-color:#18794e;color:#fff' : '') + '">' + (VD.consent ? '✓' : '') + '</span><span><span class="v">Pesakit dah bagi consent rakaman</span><br><span class="k">atau tiada pesakit dalam video</span></span></label>' +
    '<button class="btn gold" onclick="vAdd()">Buat permintaan & folder</button><div class="small">Lepas ni tekan 📁 Folder footage dan upload video dari phone (Google Drive).</div></div>' : '';
  const sec = (t, a) => a.length ? '<div class="lb">' + t + ' (' + a.length + ')</div>' + a.map(card).join('') : '';
  return kpi + form + sec('Video siap · tunggu post', by('Siap')) + sec('Footage masuk · tunggu edit', by('Footage masuk')) + sec('Dah post', by('Dah post').slice(0, 10)) +
    (L.length ? '' : '<div class="empty">Belum ada footage.</div>');
};

function meter(t, n, max) {
  const k = Math.min(10, Math.round(n / Math.max(1, max) * 10));
  return '<div class="kv"><span>' + t + '</span><b>' + n + ' / ' + max + '</b></div><div class="meter">' + Array.from({length: 10}, (_, i) => '<i class="' + (i < k ? 'on' : '') + '"></i>').join('') + '</div>';
}
function vstat(s) { return '<span class="st ' + ({'Footage masuk': 'w', 'Siap': 'run', 'Dah post': 'ok'}[s] || 'w') + '">' + esc(s) + '</span>'; }
function vKeep() { const n = ($('vf_n') || {}).value || '', r = ($('vf_r') || {}).value || ''; draw(); if ($('vf_n')) $('vf_n').value = n; if ($('vf_r')) $('vf_r').value = r; }
async function vAdd() {
  await pact('addFootage', {konsep: VD.konsep, nota: $('vf_n').value, ref: ($('vf_r') || {}).value || '', consent: VD.consent});
  VD.consent = false; draw(); toast('Folder dibuat. Tekan 📁 Folder footage untuk upload video.');
}
async function vSiap(id) { await pact('setSiap', id, {link: $('vs_l').value, caption: $('vs_c').value}); VD.open = ''; toast('Video siap. Ayu boleh post.'); }
async function vPost(id) {
  const g = k => $('vp_' + k + '_' + id).value.trim();
  await pact('markPosted', id, {ig: g('IG'), fb: g('FB'), tt: g('TT')}); toast('Ditanda dah post ✓');
}
function copyCap(id) {
  const v = PT.video.list.find(x => x.ID === id);
  navigator.clipboard.writeText(v.Caption || '').then(() => toast('Caption disalin'), () => toast('Tak dapat salin', true));
}
async function kpiSet(k) {
  const v = prompt(k === 'KPIFootage' ? 'Sasaran footage sebulan?' : 'Sasaran video dipost sebulan?'); if (!v) return;
  await pact('saveTetapan', k, v, PT.bulan);
}
