// PROSmile Marketing: Archive — Bank soalan · Footage (belum edit) · Video (dah edit: ⏳ tunggu post / ✓ dah post).
const VD = {konsep: 'Clinical', consent: false, open: ''};
const isMkt = () => B.me.role === 'Owner' || B.me.role === 'Marketing';

V['archive.soalan'] = function () {
  const Q = PT.soalan;
  return soalanForm() + '<div class="card"><h3>Bank soalan<span class="chip">' + Q.length + '</span></h3>' +
    (Q.length ? Q.slice(0, 60).map(q => '<div class="kv"><span class="ocr" style="flex:1">' + esc(q.Teks || '(teks tak dapat dibaca)') + '</span><a class="lnk2" target="_blank" href="' + esc(q.Gambar) + '">🖼</a></div>').join('') : '<div class="small">Belum ada.</div>') +
    (B.me.role === 'Owner' && Q.length ? '<button class="btn ghost" onclick="copySoalan()">📋 Salin untuk Claude susun</button><div class="small">Tampal dalam chat Claude: buang yang sama & susun jadi senarai "Dr jawab".</div>' : '') + '</div>';
};
function copySoalan() {
  const t = 'Ni bank soalan pesakit dari komen (teks OCR, mungkin bersepah). Buang yang sama/tak berkaitan, betulkan ejaan, dan susun jadi senarai soalan "Dr jawab" ikut tema:\n\n' +
    PT.soalan.map((q, i) => (i + 1) + '. ' + String(q.Teks || '').replace(/\s+/g, ' ').trim()).join('\n');
  navigator.clipboard.writeText(t).then(() => toast('Disalin. Tampal dalam Claude.'), () => toast('Tak dapat salin', true));
}

V['archive.footage'] = function () {
  const D = PT.video;
  if (D.perluUpgrade) return '<div class="empty">Tab Video belum wujud. Dr perlu run upgrade dalam Apps Script.</div>';
  const F = D.list.filter(v => v.Status === 'Footage masuk');
  const form = isMkt() ? '<div class="card"><h3>+ Hantar footage</h3><div class="pills">' +
    ['Clinical', 'Promo', 'Trending'].map(k => '<button class="pill dk' + (VD.konsep === k ? ' on' : '') + '" onclick="VD.konsep=\'' + k + '\';vKeep()">' + k + '</button>').join('') + '</div>' +
    (VD.konsep === 'Trending' ? '<input class="in" id="vf_r" placeholder="Link video reference (TikTok)">' : '') +
    '<input class="in" id="vf_n" placeholder="Nota: rawatan apa, part penting">' +
    '<label class="tick" style="background:#fff8e1;cursor:pointer" onclick="VD.consent=!VD.consent;vKeep()"><span class="bx" style="' + (VD.consent ? 'background:#18794e;border-color:#18794e;color:#fff' : '') + '">' + (VD.consent ? '✓' : '') + '</span><span><span class="v">Pesakit dah bagi consent rakaman</span><br><span class="k">atau tiada pesakit dalam video</span></span></label>' +
    '<button class="btn gold" onclick="vAdd()">Buat permintaan & folder</button><div class="small">Lepas tu tekan 📁 Folder dan upload video dari phone (Google Drive).</div></div>' : '';
  return form + '<div class="lb">Belum diedit (' + F.length + ')</div>' + (F.map(v => {
    const o = VD.open === v.ID;
    return '<div class="card" style="gap:6px"><div class="kv"><b>' + esc(v.Konsep) + ' · ' + bila(v.Tarikh) + '</b><span class="st w">Belum edit</span></div>' +
      (v.Nota ? '<div>' + esc(v.Nota) + '</div>' : '') + '<div class="small">Oleh ' + esc(v.Oleh) + ' · consent ✓</div>' +
      '<div class="row" style="gap:12px"><a class="lnk2" target="_blank" href="' + esc(v.Folder) + '">📁 Folder</a>' + (v.Ref ? '<a class="lnk2" target="_blank" href="' + esc(v.Ref) + '">🔗 Reference</a>' : '') + '</div>' +
      (B.me.role === 'Owner' ? (o ? '<label class="lb">Link video siap (Drive)</label><input class="in" id="vs_l" placeholder="https://drive.google.com/..."><label class="lb">Caption</label><textarea class="in" id="vs_c" rows="4"></textarea>' +
        '<div class="acts"><button class="btn gold" onclick="vSiap(\'' + v.ID + '\')">✓ Siap & approve</button><button class="btn ghost" onclick="VD.open=\'\';draw()">Tutup</button></div>'
        : '<button class="btn ghost" onclick="VD.open=\'' + v.ID + '\';draw()">✎ Letak video siap</button>') : '') +
      '<button class="lnk" onclick="if(confirm(\'Batal permintaan ni?\'))pact(\'batalVideo\',\'' + v.ID + '\')">Batal</button></div>';
  }).join('') || '<div class="empty">Tiada footage menunggu.</div>');
};

V['archive.video'] = function () {
  const D = PT.video;
  if (D.perluUpgrade) return '<div class="empty">Tab Video belum wujud.</div>';
  const L = D.list.filter(v => VD.f ? v.Status === VD.f : v.Status === 'Siap' || v.Status === 'Dah post');   // V53: Marketing app tapis Dijadual / Arkib
  return L.map(v => {
    const posted = v.Status === 'Dah post';
    let h = '<div class="card" style="gap:6px;position:relative"><span class="vtick st ' + (posted ? 'ok' : 'run') + '">' + (posted ? '✓ Dah post' : '⏳ Tunggu post') + '</span>' +
      '<b>' + esc(v.Konsep) + ' · ' + bila(v.SiapTarikh || v.Tarikh) + '</b>' + (v.Nota ? '<div>' + esc(v.Nota) + '</div>' : '') +
      '<a class="lnk2" target="_blank" href="' + esc(v.Siap) + '">▶ Video siap</a>' +
      (v.Caption ? '<div class="ocr" style="max-height:none">' + esc(v.Caption) + '</div><button class="btn ghost" onclick="copyCap(\'' + v.ID + '\')">📋 Salin caption</button>' : '');
    if (!posted && isMkt()) h += '<label class="lb">Link post (isi yang dah dipost)</label>' +
      ['IG', 'FB', 'TT'].map(k => '<input class="in" id="vp_' + k + '_' + v.ID + '" placeholder="Link ' + {IG: 'Instagram', FB: 'Facebook', TT: 'TikTok'}[k] + '">').join('') +
      '<button class="btn gold" onclick="vPost(\'' + v.ID + '\')">✓ Dah post</button>';
    if (posted) h += '<div class="row" style="gap:10px">' + ['IG', 'FB', 'TT'].filter(k => v[k]).map(k => '<a class="lnk2" target="_blank" href="' + esc(v[k]) + '">' + k + ' ↗</a>').join('') + '</div>';
    return h + '</div>';
  }).join('') || '<div class="empty">Belum ada video siap.</div>';
};

function vKeep() { const n = ($('vf_n') || {}).value || '', r = ($('vf_r') || {}).value || ''; draw(); if ($('vf_n')) $('vf_n').value = n; if ($('vf_r')) $('vf_r').value = r; }
async function vAdd() {
  await pact('addFootage', {konsep: VD.konsep, nota: $('vf_n').value, ref: ($('vf_r') || {}).value || '', consent: VD.consent});
  VD.consent = false; draw(); toast('Folder dibuat. Tekan 📁 Folder untuk upload video.');
}
async function vSiap(id) { await pact('setSiap', id, {link: $('vs_l').value, caption: $('vs_c').value}); VD.open = ''; toast('Video siap. Masuk Archive → Video.'); }
async function vPost(id) {
  const g = k => $('vp_' + k + '_' + id).value.trim();
  await pact('markPosted', id, {ig: g('IG'), fb: g('FB'), tt: g('TT')}); toast('Ditanda dah post ✓');
}
function copyCap(id) {
  const v = PT.video.list.find(x => x.ID === id);
  navigator.clipboard.writeText(v.Caption || '').then(() => toast('Caption disalin'), () => toast('Tak dapat salin', true));
}
