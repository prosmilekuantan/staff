// Bayaran Dr: skrin kaunter / manager / owner — upload CSV, senarai hari, betulkan sesi + lab fee BDL.
let K_DR = '';   // tapis doktor ('' = semua)

async function kUtama() {
  const b = await api('getBulan', BULAN, K_DR);
  const dis = b.hari.filter(h => h.status === 'DISPUTE');
  const mgr = BOOT.me.peranan !== 'KAUNTER';
  page('<div class="top"><div class="row"><a href="staf.html">← Menu</a></div><h1>Bayaran Dr</h1><small>' +
    esc(BOOT.me.peranan.toLowerCase()) + ' · ' + esc(BOOT.me.email) + '</small></div><div class="pad">' +
    '<div class="card"><b>Upload CSV Kumodent</b><div class="small">Report "Service Sales (full report)" sahaja. Fail sama terupload dua kali tak apa, row ulang diabaikan.</div>' +
    '<label class="file"><input type="file" id="f" accept=".csv,text/csv"><span id="fn">Pilih fail CSV</span></label>' +
    '<button class="btn gold off" id="up">Upload</button><div id="hasil"></div></div>' +
    (dis.length ? '<div class="card red"><b class="red">' + dis.length + ' hari dispute' + (mgr ? ', perlu manager semak' : '') + '</b>' +
      dis.map(h => '<div class="small">' + hariLabel(h.tarikh) + ' · ' + esc(h.doktor) + ' · "' + esc(h.sebab) + '"</div>').join('') + '</div>' : '') +
    (BOOT.me.peranan === 'OWNER' ? '<div class="g2b"><button class="btn" onclick="go(\'owner\')">Tutup bulan & payslip ›</button>' +
      '<button class="btn redo" style="color:#111;border-color:#D4D4D8" onclick="S_DATA=null;go(\'setting\',\'TETAPAN\')">Settings ›</button></div>' : '') +
    monNav() +
    '<div class="pills"><button class="' + (K_DR ? '' : 'on') + '" data-dr="">Semua</button>' +
    BOOT.doktor.map(d => '<button class="' + (K_DR === d ? 'on' : '') + '" data-dr="' + esc(d) + '">' + esc(d) + '</button>').join('') + '</div>' +
    '<div class="list">' + (b.hari.length ? b.hari.slice().reverse().map(h =>
      '<div class="it"><button class="main" data-h="' + esc(h.tarikh) + '|' + esc(h.doktor) + '"><span><b>' + hariLabel(h.tarikh) + ' · ' + esc(h.doktor) +
      '</b><span class="sub">' + esc(ringkas(h)) + '</span></span><span class="amt">' + rm(h.dibayar) + chip(h.status) + '</span></button></div>').join('')
      : '<div class="empty">Tiada data bulan ni. Upload CSV dulu.</div>') + '</div></div>');

  document.querySelectorAll('[data-dr]').forEach(x => x.onclick = () => { K_DR = x.dataset.dr; kUtama(); });
  document.querySelectorAll('[data-h]').forEach(x => x.onclick = () => { const p = x.dataset.h.split('|'); go('hari', p[0], p[1]); });
  $('f').onchange = () => { const f = $('f').files[0]; $('fn').textContent = f ? f.name : 'Pilih fail CSV'; $('up').classList.toggle('off', !f); };
  $('up').onclick = kUpload;
}

async function kUpload() {
  const f = $('f').files[0]; if (!f) return;
  const r = await api('uploadCsv', await f.text(), f.name);
  toast('Upload berjaya');
  if (r.tarikh[0]) BULAN = r.tarikh[0].slice(3);
  await kUtama();
  $('hasil').innerHTML = '<div class="res"><b>' + r.tarikh.map(hariLabel).join(', ') + '</b>' +
    '<span>' + r.baru + ' row baru · ' + r.ulang + ' row ulang (diabaikan)</span>' +
    r.hari.map(h => '<span>' + esc(h.doktor) + ' · ' + esc(SESI[h.sesi] || h.sesi) + ' · net ' + rm(h.net) + ' → <b>' + rm(h.dibayar) + '</b></span>').join('') +
    (r.tiadaPadanan.length ? '<span class="red"><b>Nama doktor tak dikenali:</b> ' + r.tiadaPadanan.map(esc).join(', ') +
      '. Minta owner tambah dalam tab Doktor, kemudian upload semula.</span>' : '') +
    '<span class="small">Semak sesi setiap doktor & key in lab fee BDL (tekan hari di bawah).</span></div>';
}

async function kHari(tarikh, doktor) {
  const d = await api('getHari', tarikh, doktor), h = d.hari;
  if (!h) { page('<div class="pad"><div class="card">Hari tak dijumpai. <a href="#">← Kembali</a></div></div>'); return; }
  const kunci = h.status === 'APPROVED', mgr = BOOT.me.peranan !== 'KAUNTER';
  page('<div class="top"><div class="row"><button class="bk" onclick="history.back()">← Kembali</button></div><h1>' + hariLabel(tarikh) + ' · ' + esc(doktor) +
    '</h1><small>' + d.items.length + ' row sales · ' + ikutPesakit(d.items).length + ' pesakit</small></div><div class="pad">' +
    '<div class="card"><div style="display:flex;align-items:center;gap:8px"><b style="flex-grow:1">Status</b>' + chip(h.status) + '</div>' +
    (h.sebab ? '<div class="small">Sebab: ' + esc(h.sebab) + '</div>' : '') +
    (kunci ? '<div class="small">Doktor dah approve. Muktamad, hanya owner boleh buat pelarasan.</div>' : '') +
    '<label class="small" for="ses">Sesi</label><select id="ses"' + (kunci ? ' disabled' : '') + '>' +
    BOOT.sesi.map(s => '<option value="' + s + '"' + (s === h.sesi ? ' selected' : '') + '>' + esc(SESI[s] || s) + '</option>').join('') + '</select></div>' +
    '<div class="card"><b style="font-size:14px">Pesakit & lab fee BDL</b><div class="small">Isi lab fee hanya untuk kes ada invois BDL.</div>' +
    d.items.map(x => '<div class="pt"><span><b>' + esc(x.pesakit) + '</b><span class="small">' + esc(x.rawatan) + '</span>' +
      '<span class="lab"><input class="in" type="number" inputmode="decimal" min="0" step="0.01" placeholder="Lab fee RM" data-fee="' + esc(x.id) + '" value="' + (x.labFee || '') + '"' + (kunci ? ' disabled' : '') + '>' +
      '<input class="in" placeholder="Kod BDL" data-kod="' + esc(x.id) + '" value="' + esc(x.kodBdl) + '"' + (kunci ? ' disabled' : '') + '></span></span>' +
      '<span class="r"><b>' + rm(x.nett) + '</b></span></div>').join('') + '</div>' +
    kiraanHtml(h, d.jam, d.kadar) +
    (kunci ? '' : '<button class="btn gold" id="sv">' + (h.status === 'DISPUTE' && mgr ? 'Simpan & selesai dispute' : 'Simpan & kira semula') + '</button>' +
      (h.status === 'DISPUTE' && !mgr ? '<div class="small" style="text-align:center">Dispute diselesaikan oleh manager. Kaunter boleh betulkan lab fee / sesi dulu.</div>' : '')) +
    '</div>');
  if (kunci) return;
  $('sv').onclick = async () => {
    const lab = [...document.querySelectorAll('[data-fee]')].map(i => ({id: i.dataset.fee, fee: i.value, kod: document.querySelector('[data-kod="' + CSS.escape(i.dataset.fee) + '"]').value.trim()}));
    await api('saveHari', tarikh, doktor, $('ses').value, lab);
    toast('Disimpan & dikira semula'); kHari(tarikh, doktor);
  };
}
