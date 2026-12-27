// V76: Claim list + Petty cash (Owner app › Resit). Data: Pusat 37_Resit.gs (claim) + 63_PettyCash.gs.
// Company hutang owner = claim belum diambil + petty cash negatif (mula dari kosong).
const PC = {j: 'Keluar', fail: null, sel: {}};
const rmF = n => 'RM ' + (Number(n) || 0).toFixed(2);
const tkS = d => d ? Number(d.slice(8, 10)) + ' ' + RT_BLN[Number(d.slice(5, 7)) - 1].slice(0, 3) : '';

// ---------- Claim list ----------
V.claim = {tab: 'resit', async render() {
  page(bar('Claim', 'Resit guna duit sendiri') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  try { RT = await psApi('pusat', 'resitSenarai', []); } catch (e) { return page(bar('Claim') + '<div class="view"><div class="card">' + esc(e.message) + '</div></div>'); }
  clLukis();
}};
function clLukis() {
  const C = (RT.claimBelum || []).slice().sort((a, b) => a.tarikh < b.tarikh ? -1 : 1), jum = C.reduce((s, r) => s + r.amaun, 0);
  Object.keys(PC.sel).forEach(k => { if (!C.some(r => r.id === k)) delete PC.sel[k]; });
  const pilih = C.filter(r => PC.sel[r.id]), jp = pilih.reduce((s, r) => s + r.amaun, 0), ambil = (RT.list || []).filter(r => r.claimAmbil).slice(0, 30);
  page(bar('Claim', 'Resit guna duit sendiri') + '<div class="view pcv">' +
    '<div class="card pcbig"><small>Claim belum diambil (company hutang bang)</small><b>' + rmF(jum) + '</b><small>' + C.length + ' resit · dibawa ke bulan depan sampai diambil</small></div>' +
    (C.length ? '<div class="card"><div class="pcrow pch"><label><input type="checkbox" id="clAll"' + (pilih.length === C.length ? ' checked' : '') + '> Pilih semua</label><span>' + pilih.length + ' dipilih · ' + rmF(jp) + '</span></div>' +
      C.map(r => '<label class="pcrow"><input type="checkbox" data-c="' + esc(r.id) + '"' + (PC.sel[r.id] ? ' checked' : '') + '><span class="pct"><b>' + esc(r.kedai) + '</b><small>' + tkS(r.tarikh) + (r.oleh ? ' · ' + esc(String(r.oleh).split(' ')[0]) : '') + '</small></span><b>' + rmF(r.amaun) + '</b></label>').join('') +
      '<div class="pcact"><label class="lb">Tarikh ambil<input class="in" type="date" id="clT" value="' + LAJU.hari() + '"></label><button class="btn gold" id="clGo"' + (pilih.length ? '' : ' disabled') + '>✓ Tanda dah claim · ' + rmF(jp) + '</button></div></div>'
      : '<div class="card muted">Tiada claim tertunggak. Tick <b>Claim (duit saya)</b> pada resit Paid untuk masukkan ke sini.</div>') +
    (ambil.length ? '<details class="card"><summary><b>Dah diambil</b></summary>' + ambil.map(r => '<div class="pcrow"><span class="pct"><b>' + esc(r.kedai || 'Resit') + '</b><small>Diambil ' + tkS(r.claimAmbil) + '</small></span><b>' + rmF(r.amaun) + '</b></div>').join('') + '</details>' : '') +
    PC_CSS + '</div>');
  document.querySelectorAll('[data-c]').forEach(c => c.onchange = () => { if (c.checked) PC.sel[c.dataset.c] = 1; else delete PC.sel[c.dataset.c]; clLukis(); });
  if ($('clAll')) $('clAll').onchange = e => { PC.sel = {}; if (e.target.checked) C.forEach(r => { PC.sel[r.id] = 1; }); clLukis(); };
  if ($('clGo')) $('clGo').onclick = async () => {
    if (!confirm('Tanda ' + pilih.length + ' resit (' + rmF(jp) + ') sebagai dah claim?')) return; $('busy').classList.add('on');
    try { RT = await psApi('pusat', 'resitClaimAmbil', [Object.keys(PC.sel), $('clT').value]); PC.sel = {}; toast('Claim ditanda diambil'); } catch (e) { toast(e.message, true); }
    $('busy').classList.remove('on'); clLukis();
  };
}

// ---------- Petty cash ----------
V.petty = {tab: 'resit', async render() {
  page(bar('Petty cash', 'Duit petty cash dalam akaun owner') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  try { PC.d = await psApi('pusat', 'pcSenarai', []); } catch (e) { return page(bar('Petty cash') + '<div class="view"><div class="card">' + esc(/Fungsi tiada/.test(e.message) ? 'Petty cash perlukan Pusat v65 (deploy di laptop).' : e.message) + '</div></div>'); }
  pcLukis();
}};
function pcLukis() {
  const d = PC.d, own = PS.real() === 'owner', hutPc = d.baki < 0 ? -d.baki : 0, hut = hutPc + (d.claim || 0), keluar = PC.j === 'Keluar';
  if (!own) PC.j = 'Masuk';
  const bul = {}; d.list.forEach(x => { const k = (x.tarikh || '').slice(0, 7); (bul[k] = bul[k] || []).push(x); });
  page(bar('Petty cash', 'Duit petty cash dalam akaun owner') + '<div class="view pcv">' +
    // Borang di atas (ikut pattern upload / claim)
    '<form class="card pcf" id="pcF"><b>Rekod baru</b>' +
      (own ? '<div class="pcj">' + [['Keluar', '− Keluar (bayar / beli)'], ['Masuk', '+ Masuk (top-up)']].map(o => '<button type="button" data-j="' + o[0] + '" class="' + (PC.j === o[0] ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div>'
        : '<div class="small">Top-up petty cash ke akaun owner.</div>') +
      '<div class="pc2"><label class="lb">RM<input class="in" id="pcRM" inputmode="decimal" placeholder="0.00"></label><label class="lb">Tarikh<input class="in" type="date" id="pcT" value="' + LAJU.hari() + '"></label></div>' +
      (PC.j === 'Keluar' ? '<label class="lb">Kepada<input class="in" id="pcK" maxlength="60" placeholder="Contoh: Wana"></label><label class="lb">Tujuan<input class="in" id="pcU" maxlength="160" placeholder="Contoh: beli refreshment"></label>'
        : '<label class="lb">Nota (pilihan)<input class="in" id="pcU" maxlength="160" placeholder="Contoh: top-up Disember"></label>') +
      '<input type="file" id="pcS" accept="image/*,application/pdf" hidden><button type="button" class="btn" id="pcSB">' + (PC.fail ? '✓ ' + esc(PC.fail.name) : '📎 Slip (pilihan)') + '</button>' +
      '<button class="btn gold" id="pcGo">Simpan</button></form>' +
    '<div class="card pcbig' + (d.baki < 0 ? ' neg' : '') + '"><small>Baki petty cash</small><b>' + rmF(d.baki) + '</b><small>Masuk ' + rmF(d.masuk) + ' · Keluar ' + rmF(d.keluar) + '</small></div>' +
    (own ? '<div class="card pchut"><b>Company hutang bang: ' + rmF(hut) + '</b><div class="small">Claim belum diambil ' + rmF(d.claim) + ' + petty cash terlebih guna ' + rmF(hutPc) + '</div><a href="#claim" class="small">Buka Claim list ›</a></div>' : '') +
    (d.list.length ? Object.keys(bul).sort().reverse().map(k => '<div class="card"><b>' + RT_BLN[Number(k.slice(5, 7)) - 1] + ' ' + k.slice(0, 4) + '</b>' + bul[k].map(x =>
      '<div class="pcrow"><span class="pct"><b>' + (x.jenis === 'Masuk' ? '+ Top-up' : esc(x.kepada || 'Keluar')) + '</b><small>' + tkS(x.tarikh) + (x.tujuan ? ' · ' + esc(x.tujuan) : '') + ' · ' + esc(String(x.oleh).split(' ')[0]) + '</small></span>' +
      '<b class="' + (x.jenis === 'Masuk' ? 'pcin' : 'pcout') + '">' + (x.jenis === 'Masuk' ? '+' : '−') + rmF(x.rm).slice(3) + '</b>' + (x.slip ? '<button class="rti2" data-sl="' + esc(x.id) + '" aria-label="Slip">👁</button>' : '') + '<button class="rti2" data-x="' + esc(x.id) + '" aria-label="Buang">×</button></div>').join('') + '</div>').join('')
      : '<div class="card muted">Belum ada rekod. Mula dari kosong.</div>') + PC_CSS + '</div>');
  document.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { PC.j = b.dataset.j; pcLukis(); });
  $('pcSB').onclick = () => $('pcS').click();
  $('pcS').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { PC.fail = {name: f.name, data: r.result}; $('pcSB').textContent = '✓ ' + f.name; }; r.readAsDataURL(f); };
  $('pcF').onsubmit = async e => {
    e.preventDefault(); const rm = Number(($('pcRM').value || '').replace(/[^\d.]/g, '')); if (!(rm > 0)) return toast('Isi jumlah RM', true);
    if (PC.j === 'Keluar' && !$('pcK').value.trim()) return toast('Isi kepada siapa', true);
    $('busy').classList.add('on');
    try { PC.d = await psApi('pusat', 'pcTambah', [{jenis: PC.j, rm: rm, tarikh: $('pcT').value, kepada: $('pcK') ? $('pcK').value : '', tujuan: $('pcU').value, fail: PC.fail ? PC.fail.data : ''}]); PC.fail = null; toast('Disimpan'); }
    catch (er) { toast(er.message, true); }
    $('busy').classList.remove('on'); pcLukis();
  };
  document.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => { if (!confirm('Buang rekod ni?')) return; try { PC.d = await psApi('pusat', 'pcBuang', [b.dataset.x]); pcLukis(); } catch (e) { toast(e.message, true); } });
  document.querySelectorAll('[data-sl]').forEach(b => b.onclick = async () => { try { const u = await psApi('pusat', 'pcSlip', [b.dataset.sl]); const w = window.open(); if (w) w.document.write(/^data:application\/pdf/.test(u) ? '<iframe src="' + u + '" style="border:0;width:100%;height:100vh"></iframe>' : '<img src="' + u + '" style="max-width:100%">'); } catch (e) { toast(e.message, true); } });
}
const PC_CSS = '<style>.pcv .card{margin-bottom:10px}.pcbig{text-align:center}.pcbig small{display:block;color:#666;font-size:12px}.pcbig b{display:block;font-size:26px;margin:2px 0}.pcbig.neg b{color:#b91c1c}' +
  '.pchut{border:1.5px solid #d4af37}.pchut a{display:inline-block;margin-top:6px;color:#7a5f00;font-weight:800;text-decoration:none}' +
  '.pcrow{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid #f2f2f2}.pcrow input[type=checkbox]{width:20px;height:20px;accent-color:#111;flex:none}.pct{flex:1;min-width:0}.pct small{display:block;color:#777;font-size:12px}.pch{border-top:0;justify-content:space-between;font-size:13px;font-weight:800}.pch label{display:flex;gap:8px;align-items:center}' +
  '.pcact{display:flex;gap:8px;align-items:flex-end;margin-top:8px}.pcact .lb{flex:0 0 140px}.pcact .btn{flex:1;margin:0}.pcin{color:#166534}.pcout{color:#b91c1c}' +
  '.pcf{display:flex;flex-direction:column;gap:8px}.pcj{display:grid;grid-template-columns:1fr 1fr;gap:6px}.pcj button{min-height:40px;border-radius:10px;border:1.5px solid #ddd;background:#fff;font-weight:800;font-size:13px;cursor:pointer;font-family:inherit}.pcj button.on{border-color:#111;background:#111;color:#d4af37}.pc2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pcf .btn{margin:0}</style>';
