// PROSmile: Resit (V35) · owner simpan resit terus bila dapat, Manager proses kemudian.
// Atas: ambil gambar / pilih gambar / pilih fail PDF → pilih jenis (Petty cash / Claim / Medical / Lain) → amaun & nota (pilihan) → Simpan.
// Bawah: senarai resit. Pill Baru / Dah proses / Semua. Manager tekan "Dah proses" bila dah masuk claim / ledger.
// Data: Pusat 37_Resit.gs (resitSenarai, resitHantar, resitLihat, resitProses, resitBuang). Fail dalam Drive "PROSmile Resit".
let RT = null, rtFail = '', rtJenis = 'Claim', rtPil = 'Baru';
V.resit = {tab: 'resit', async render() {
  if (!Sess.get().sids.pusat) return page(bar('Resit') + '<div class="view"><div class="card">Log keluar dan log masuk semula.</div></div>');
  page(bar('Resit', 'Simpan resit, buang yang fizikal') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  try { RT = await psApi('pusat', 'resitSenarai', []); } catch (e) { return page(bar('Resit') + '<div class="view"><div class="card">' + esc(e.message) + '</div></div>'); }
  rtDraw();
}};
function rtDraw() {
  const own = PS.win() === 'owner', L = RT.list.filter(r => rtPil === 'Semua' || (rtPil === 'Baru' ? r.status === 'Baru' : r.status !== 'Baru'));
  const baru = RT.list.filter(r => r.status === 'Baru').length;
  page(bar('Resit', 'Simpan resit, buang yang fizikal') + '<div class="view rt">' +
    '<div class="card"><b>Resit baru</b>' +
    '<input type="file" id="rtCam" accept="image/*" capture="environment" hidden><input type="file" id="rtGal" accept="image/*,application/pdf" hidden>' +
    '<div class="rtb"><button class="btn ghost" onclick="$(\'rtCam\').click()">📷 Ambil gambar</button><button class="btn ghost" onclick="$(\'rtGal\').click()">📁 Pilih fail / PDF</button></div>' +
    '<div id="rtPv" class="rtpv">' + (rtFail ? (rtFail.startsWith('data:application/pdf') ? '📄 PDF dipilih' : '<img src="' + rtFail + '" alt="Resit">') : '<span class="muted">Belum pilih resit</span>') + '</div>' +
    '<div class="pills">' + RT.jenis.map(j => '<button class="pill' + (j === rtJenis ? ' on' : '') + '" data-rj="' + esc(j) + '">' + esc(j) + '</button>').join('') + '</div>' +
    '<div class="rtf"><input class="in" id="rtA" inputmode="decimal" placeholder="Amaun RM (pilihan)"><input class="in" id="rtN" maxlength="200" placeholder="Nota (pilihan), contoh: Petrol, Shopee"></div>' +
    '<button class="btn gold" id="rtS" style="width:100%">Simpan resit</button><div class="small" style="margin-top:6px">Lepas simpan, resit fizikal boleh dibuang. Manager akan proses bila sesuai.</div></div>' +
    '<div class="pills">' + ['Baru', 'Dah proses', 'Semua'].map(p => '<button class="pill' + (p === rtPil ? ' on' : '') + '" data-rp="' + p + '">' + p + (p === 'Baru' && baru ? ' ' + baru : '') + '</button>').join('') + '</div>' +
    (L.length ? L.map(r => '<div class="card rti"><div class="rth"><b>' + esc(r.jenis) + (r.amaun ? ' · RM' + r.amaun.toFixed(2) : '') + '</b><i class="ub ' + (r.status === 'Baru' ? 'a' : 'c') + '">' + esc(r.status) + '</i></div>' +
      '<div class="small">' + esc(r.tarikh) + ' · ' + esc(r.oleh) + (r.nota ? ' · ' + esc(r.nota) : '') + (r.proses ? ' · diproses ' + esc(r.proses) : '') + '</div>' +
      '<div class="rtb"><button class="btn ghost sm" data-rl="' + esc(r.id) + '">Lihat ' + (r.format === 'pdf' ? 'PDF' : 'gambar') + '</button>' +
      '<button class="btn sm ' + (r.status === 'Baru' ? 'gold' : 'ghost') + '" data-rk="' + esc(r.id) + '/' + (r.status === 'Baru' ? 1 : 0) + '">' + (r.status === 'Baru' ? 'Dah proses' : 'Buka semula') + '</button>' +
      (own ? '<button class="btn ghost sm" data-rb="' + esc(r.id) + '">Buang</button>' : '') + '</div></div>').join('') : '<div class="card muted">Tiada resit.</div>') + '</div>');
  pickPhoto('rtCam', 'rtPv', u => { rtFail = u; });
  $('rtGal').onchange = e => { const f = e.target.files[0]; if (!f) return; if (f.type === 'application/pdf') { if (f.size > 10e6) return toast('PDF terlalu besar (maksimum 10MB)', true); const r = new FileReader(); r.onload = () => { rtFail = r.result; $('rtPv').innerHTML = '📄 ' + esc(f.name); }; r.readAsDataURL(f); } else { const dt = new DataTransfer(); dt.items.add(f); $('rtCam').files = dt.files; $('rtCam').dispatchEvent(new Event('change')); } };
  const on = (s, fn) => document.querySelectorAll('.view ' + s).forEach(b => b.onclick = () => fn(b));
  on('[data-rj]', b => { rtJenis = b.dataset.rj; document.querySelectorAll('[data-rj]').forEach(x => x.classList.toggle('on', x === b)); });
  on('[data-rp]', b => { rtPil = b.dataset.rp; rtDraw(); });
  $('rtS').onclick = async () => {
    if (!rtFail) return toast('Ambil gambar atau pilih fail resit dulu', true);
    $('busy').classList.add('on');
    try { RT = await psApi('pusat', 'resitHantar', [{fail: rtFail, jenis: rtJenis, amaun: $('rtA').value, nota: $('rtN').value}]); rtFail = ''; toast('Resit disimpan. Resit fizikal boleh dibuang.'); rtPil = 'Baru'; rtDraw(); }
    catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  };
  on('[data-rl]', async b => {
    $('busy').classList.add('on');
    try { const u = await psApi('pusat', 'resitLihat', [b.dataset.rl]);
      if (u.startsWith('data:application/pdf')) { const bin = atob(u.split(',')[1]), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); window.open(URL.createObjectURL(new Blob([a], {type: 'application/pdf'})), '_blank'); }
      else { const d = document.createElement('div'); d.className = 'lht modal'; d.innerHTML = '<img alt="Resit"><button class="btn gold">Tutup</button>'; d.querySelector('img').src = u; d.querySelector('button').onclick = () => d.remove(); document.body.appendChild(d); }
    } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  });
  on('[data-rk]', async b => { const [id, v] = b.dataset.rk.split('/'); try { RT = await psApi('pusat', 'resitProses', [id, v === '1']); rtDraw(); } catch (e) { toast(e.message, true); } });
  on('[data-rb]', async b => { if (!confirm('Buang resit ni? Gambar / fail dalam Drive pun dibuang.')) return; try { RT = await psApi('pusat', 'resitBuang', [b.dataset.rb]); toast('Dibuang'); rtDraw(); } catch (e) { toast(e.message, true); } });
}
