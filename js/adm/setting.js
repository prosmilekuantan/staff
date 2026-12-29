// Admin › Setting: item checklist (Mingguan / Bulanan / Tahunan), preset masa kerja, daily task (priority), template surat (tengok sahaja; edit oleh owner).
const ASt = {kump: 'minggu'};
AV2.setting = async function () {
  const [it, pr, mg, sr] = await Promise.all([api('admSemak', ASt.kump, Number(admKini().slice(0, 4))), api('admPreset'), psApi('pusat', 'rosterMinggu', [admKini()]), api('suratSenarai').catch(() => ({jenis: []}))]);
  ASt.it = it.item.map(x => Object.assign({}, x)); ASt.pr = pr.slice(); ASt.tg = (mg.tugas || []).map(t => { const p = t.t.split(' | '); return {r: p[0] === '-' ? '' : p[0], c: (p[1] || '') === '-' ? '' : p[1] || '', u: t.u}; }); ASt.sr = sr;
  asetLukis();
};
function asetLukis() {
  const K = {minggu: 'Mingguan', bulan: 'Bulanan', tahun: 'Tahunan'};
  page('<div class="view ad">' + admKp('Setting', 'Senarai kerja, preset masa dan daily task. Ubah dan tekan Simpan pada setiap kotak.') + '<div class="adg">' +
    '<section class="card" style="grid-column:1/-1"><div class="row" style="gap:6px"><h3 style="flex:1;margin:0">Item checklist</h3>' + Object.keys(K).map(k => '<button class="btn sm' + (ASt.kump === k ? '' : ' ghost') + '" data-k="' + k + '">' + K[k] + '</button>').join('') + '</div>' +
      '<div class="ast hd"><span>Nama kerja</span><span>Penerangan</span><span>Deadline</span><span>Accounting?</span><span></span></div>' +
      ASt.it.map((x, i) => '<div class="ast"><input class="in" data-f="nama" data-i="' + i + '" value="' + esc(x.nama) + '"><input class="in" data-f="nota" data-i="' + i + '" value="' + esc(x.nota) + '"><input class="in" data-f="bila" data-i="' + i + '" value="' + esc(x.bila) + '" placeholder="Jumaat / 5hb / 15 Feb"><label class="small"><input type="checkbox" data-app="' + i + '"' + (x.app ? ' checked' : '') + '> peringatan</label><button class="lnk" data-del="' + i + '">Buang</button></div>').join('') +
      '<div class="row" style="gap:6px;margin-top:8px"><button class="btn sm ghost" data-add>+ Tambah kerja</button><span style="flex:1"></span><button class="btn sm" data-svi>Simpan ' + K[ASt.kump] + '</button></div><div class="small">"Accounting?" = kerja dibuat dalam app Accounting; di sini jadi peringatan sahaja.</div></section>' +
    '<section class="card"><h3>Preset masa kerja</h3><div class="small">Butang preset dalam Kalendar klinik. Satu masa satu baris. Contoh 9.00-6.00</div><textarea class="in" id="asPr" rows="5">' + esc(ASt.pr.join('\n')) + '</textarea><button class="btn sm" data-svp>Simpan preset</button></section>' +
    '<section class="card"><h3>Daily task · ikut priority</h3><div class="small">Turutan = priority (atas paling penting). Setiap set: Responsibility + Cleaning.</div>' +
      ASt.tg.map((t, i) => '<div class="row" style="gap:6px;margin-top:6px"><b style="width:20px">' + (i + 1) + '</b><input class="in" data-r="' + i + '" value="' + esc(t.r) + '" placeholder="Responsibility" style="flex:1"><input class="in" data-c="' + i + '" value="' + esc(t.c) + '" placeholder="Cleaning" style="flex:1"><select class="in" data-u="' + i + '" style="width:90px"><option' + (t.u === 'Klinik' ? ' selected' : '') + '>Klinik</option><option' + (t.u === 'Lab' ? ' selected' : '') + '>Lab</option></select><button class="lnk" data-up="' + i + '">↑</button><button class="lnk" data-tdel="' + i + '">✕</button></div>').join('') +
      '<div class="row" style="gap:6px;margin-top:8px"><button class="btn sm ghost" data-tadd>+ Tambah set</button><span style="flex:1"></span><button class="btn sm" data-svt>Simpan daily task</button></div></section>' +
    '<section class="card"><h3>Template surat</h3><div class="small">Ruby boleh tengok & jana surat. Edit template: owner sahaja (Owner app › Employee › Surat & T&C › Setting).</div>' + ((ASt.sr && ASt.sr.jenis) || []).map(j => '<div class="adr"><span>' + esc(j) + '</span></div>').join('') + '</section>' +
    '<section class="card"><h3>Timeline staf & cuti umum</h3><div class="small">Tempoh probation dan cuti umum ikut Setting owner (Owner app › Setting). Klinik tutup satu hari: toggle dalam Kalendar klinik.</div></section>' +
    '</div></div>');
  const ambil = () => { document.querySelectorAll('#root [data-f]').forEach(e => { ASt.it[e.dataset.i][e.dataset.f] = e.value; }); document.querySelectorAll('#root [data-app]').forEach(e => { ASt.it[e.dataset.app].app = e.checked ? 'Accounting' : ''; });
    document.querySelectorAll('#root [data-r]').forEach(e => { ASt.tg[e.dataset.r].r = e.value; }); document.querySelectorAll('#root [data-c]').forEach(e => { ASt.tg[e.dataset.c].c = e.value; }); document.querySelectorAll('#root [data-u]').forEach(e => { ASt.tg[e.dataset.u].u = e.value; }); };
  admOn('[data-k]', async b => { ASt.kump = b.dataset.k; ASt.it = (await api('admSemak', ASt.kump, Number(admKini().slice(0, 4)))).item.map(x => Object.assign({}, x)); asetLukis(); });
  admOn('[data-add]', () => { ambil(); ASt.it.push({id: '', nama: '', nota: '', bila: '', app: ''}); asetLukis(); });
  admOn('[data-del]', b => { ambil(); ASt.it.splice(Number(b.dataset.del), 1); asetLukis(); });
  admOn('[data-svi]', async () => { ambil(); ASt.it = (await api('admItemSimpan', ASt.kump, ASt.it)).map(x => Object.assign({}, x)); asetLukis(); toast('Senarai disimpan'); });
  admOn('[data-svp]', async () => { ASt.pr = await api('admPresetSimpan', $('asPr').value.split('\n')); asetLukis(); toast('Preset disimpan'); });
  admOn('[data-tadd]', () => { ambil(); ASt.tg.push({r: '', c: '', u: 'Klinik'}); asetLukis(); });
  admOn('[data-tdel]', b => { ambil(); ASt.tg.splice(Number(b.dataset.tdel), 1); asetLukis(); });
  admOn('[data-up]', b => { ambil(); const i = Number(b.dataset.up); if (i > 0) { const t = ASt.tg[i]; ASt.tg[i] = ASt.tg[i - 1]; ASt.tg[i - 1] = t; } asetLukis(); });
  admOn('[data-svt]', async () => { ambil(); await api('tugasHarianSimpan', ASt.tg); toast('Daily task disimpan'); });
}
