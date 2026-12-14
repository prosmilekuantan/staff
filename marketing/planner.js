// PROSmile Marketing: Planner — 📤 posting (IG/FB ikut pola, tick platform) & 🎥 shooting (hari rakam).
const PL = {sub: 'post', edit: ''};
const HARI = ['', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'];
const PCOL = {ig: '#E1306C', fb: '#1877F2', tt: '#111'};

V.planner = function () {
  const sub = '<div class="pills" style="display:grid;grid-template-columns:1fr 1fr">' +
    [['post', '📤 Posting planner'], ['shoot', '🎥 Shooting planner']].map(x => '<button class="pill dk' + (PL.sub === x[0] ? ' on' : '') + '" onclick="PL.sub=\'' + x[0] + '\';draw()">' + x[1] + '</button>').join('') + '</div>';
  return bulanBar() + sub + (PL.sub === 'post' ? postView() : shootView());
};

function postView() {
  const P = PT.planner, owner = B.me.role === 'Owner', canTick = owner || B.me.role === 'Marketing';
  const today = B.today, kosong = P.slots.filter(s => !s.id && s.tarikh >= today).length;
  const chip = (s, k) => '<button class="pill' + (s[k] ? ' on' : '') + '" style="padding:6px 10px;font-size:12px;' + (s[k] ? 'background:' + PCOL[k] + ';color:#fff;border-color:transparent' : '') + '" ' +
    (canTick ? 'onclick="pact(\'tickPost\',\'' + s.id + '\',\'' + k + '\',' + !s[k] + ')"' : 'disabled') + '>' + (s[k] ? '✓ ' : '') + {ig: 'IG', fb: 'FB', tt: 'TikTok'}[k] + '</button>';
  const row = s => {
    const key = s.tarikh + '|' + (s.id || ''), ed = PL.edit === key;
    return '<div class="card" style="gap:6px;background:' + (s.id ? '#fff' : (s.tarikh < today ? '#f4f4f5' : '#fdecea')) + '">' +
      '<div class="kv"><b>' + HARI[s.wd] + ' ' + Number(s.tarikh.slice(8)) + '/' + Number(s.tarikh.slice(5, 7)) + '</b><span class="st w">' + esc(s.jenis) + '</span></div>' +
      (ed ? '<input class="in" id="pe_t" value="' + esc(s.tajuk) + '" placeholder="Tajuk content"><select class="in" id="pe_j">' + ['Edukasi', 'Before/after', 'Santai'].map(j => '<option' + (j === s.jenis ? ' selected' : '') + '>' + j + '</option>').join('') + '</select>' +
        '<div class="acts"><button class="btn gold" onclick="savePostE(\'' + s.tarikh + '\',\'' + s.id + '\')">Simpan</button><button class="btn ghost" onclick="PL.edit=\'\';draw()">Batal</button></div>' +
        (s.id ? '<button class="lnk" onclick="if(confirm(\'Padam content ni?\'))pact(\'delPost\',\'' + s.id + '\')">Padam</button>' : '')
        : '<div style="font-weight:700">' + (s.id ? esc(s.tajuk) : (s.tarikh < today ? '—' : '⚠️ Belum ada content')) + '</div>' +
        (s.id ? '<div class="row" style="gap:6px">' + ['ig', 'fb', 'tt'].map(k => chip(s, k)).join('') + '</div>' : '') +
        (owner ? '<button class="lnk" onclick="PL.edit=\'' + key + '\';draw()">' + (s.id ? '✎ Ubah' : '+ Isi content') + '</button>' : '')) + '</div>';
  };
  return '<div class="small">Tarikh untuk <b>POST</b> IG/FB. Tick platform bila dah post.' + (kosong ? ' <b style="color:#b42318">' + kosong + ' slot akan datang belum ada content.</b>' : '') + '</div>' +
    P.slots.filter(s => s.id || s.tarikh >= today).map(row).join('') +
    (owner ? '<details class="card"><summary style="font-weight:800;cursor:pointer">+ Post tambahan (luar pola)</summary><input class="in" type="date" id="px_d"><input class="in" id="px_t" placeholder="Tajuk content">' +
      '<select class="in" id="px_j"><option>Edukasi</option><option>Before/after</option><option>Santai</option></select><button class="btn ghost" onclick="addPostX()">Tambah</button>' +
      '<div class="lb">Pola posting</div><input class="in" id="px_pola" value="' + esc((PT.tetapan.find(t => t.Kunci === 'PolaPost') || {}).Nilai || '') + '">' +
      '<div class="small">Format: hari:jenis (1=Isnin … 7=Ahad), cth 1:Edukasi,3:Before/after,5:Santai</div><button class="btn ghost" onclick="pact(\'saveTetapan\',\'PolaPost\',$(\'px_pola\').value,PT.bulan)">Simpan pola</button></details>' : '');
}
async function savePostE(tarikh, id) {
  await pact('savePost', {tarikh: tarikh, id: id, tajuk: $('pe_t').value, jenis: $('pe_j').value}); PL.edit = ''; draw(); toast('Disimpan');
}
async function addPostX() {
  await pact('savePost', {tarikh: $('px_d').value, tajuk: $('px_t').value, jenis: $('px_j').value}); toast('Ditambah');
}

function shootView() {
  const P = PT.planner, owner = B.me.role === 'Owner';
  const cnt = j => P.shoot.filter(s => s.Jenis === j).length;
  return '<div class="card"><h3>Hari shoot · ' + bulanNama(PT.bulan) + '</h3><div class="kv"><span>Berat (edukasi)</span><b>' + cnt('Berat') + ' / ' + P.target.Berat + '</b></div>' +
    '<div class="kv"><span>Santai</span><b>' + cnt('Santai') + ' / ' + P.target.Santai + '</b></div><div class="small">Tarikh untuk <b>RAKAM</b>.</div></div>' +
    P.shoot.map(s => '<div class="card" style="gap:4px"><div class="kv"><b>' + HARI[(new Date(s.Tarikh + 'T12:00:00').getDay() || 7)] + ' ' + Number(String(s.Tarikh).slice(8)) + '/' + Number(String(s.Tarikh).slice(5, 7)) + ' · ' + esc(s.Masa) + '</b><span class="st ' + (s.Jenis === 'Berat' ? 'run' : 'w') + '">' + esc(s.Jenis) + '</span></div>' +
      '<div>' + esc(s.Rakam || '—') + '</div>' + (owner ? '<button class="lnk" onclick="if(confirm(\'Padam hari shoot ni?\'))pact(\'delShoot\',\'' + s.ID + '\',PT.bulan)">Padam</button>' : '') + '</div>').join('') +
    (owner ? '<div class="card"><h3>+ Pilih hari shoot</h3><div class="pills">' + ['Berat', 'Santai'].map((j, i) => '<button class="pill dk' + ((PL.sj || 'Berat') === j ? ' on' : '') + '" onclick="PL.sj=\'' + j + '\';draw()">' + j + '</button>').join('') + '</div>' +
      '<div class="g2"><input class="in" type="date" id="sh_d"><input class="in" id="sh_m" placeholder="Masa, cth 10:00–12:00"></div><input class="in" id="sh_r" placeholder="Apa nak rakam (cth 5 soalan Dr jawab)">' +
      '<button class="btn gold" onclick="addShoot()">Simpan hari shoot</button><div class="small">Block dalam roster Dr akan disambung bila window Owner/roster dikemas kini.</div></div>' : '');
}
async function addShoot() {
  await pact('saveShoot', {tarikh: $('sh_d').value, masa: $('sh_m').value, jenis: PL.sj || 'Berat', rakam: $('sh_r').value}); toast('Hari shoot disimpan');
}
