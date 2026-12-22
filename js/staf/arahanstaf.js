// PROSmile: Arahan staf (V36) · owner / Manager → staf, satu hala. Tiada chat.
// Page "Arahan staf" (owner / Manager, phone): atas tulis arahan + pilih staf (atau Semua) + tarikh akhir (pilihan) → Hantar.
//   Bawah: senarai arahan 60 hari, status setiap orang (Baru / Siap), gambar bukti, Buang.
// Utama staf: kad "Arahan untuk saya". Staf tekan Siap (boleh tambah gambar dan nota).
// Data: Pusat 38_ArahanStaf.gs (arahanStafSenarai, arahanStafHantar, arahanSaya, arahanSiap, arahanGambar, arahanStafBuang).
let AS = null, asPilih = [], asFoto = {}, AQ = null;
const asLht = async id => { try { const g = await psApi('pusat', 'arahanGambar', [id]), d = document.createElement('div'); d.className = 'lht modal'; d.innerHTML = '<img alt="Gambar bukti"><button class="btn gold">Tutup</button>'; d.querySelector('img').src = g; d.querySelector('button').onclick = () => d.remove(); document.body.appendChild(d); } catch (e) { toast(e.message, true); } };
V.arahanstaf = {tab: 'arahanstaf', async render() {
  if (!Sess.get().sids.pusat) return page(bar('Arahan staf') + '<div class="view"><div class="card">Log keluar dan log masuk semula.</div></div>');
  page(bar('Arahan staf', 'Arahan satu hala kepada staf') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  try { AS = await psApi('pusat', 'arahanStafSenarai', []); } catch (e) { return page(bar('Arahan staf') + '<div class="view"><div class="card">' + esc(e.message) + '</div></div>'); }
  asDraw();
}};
function asDraw() {
  const semua = asPilih.indexOf('semua') >= 0;
  page(bar('Arahan staf', 'Arahan satu hala kepada staf') + '<div class="view as">' +
    '<div class="card"><b>Arahan baru</b><div class="small" style="margin:2px 0 6px">Pilih staf, tulis arahan. Staf dapat Updates dan tekan Siap di Utama.</div>' +
    '<div class="pills"><button class="pill' + (semua ? ' on' : '') + '" data-ap="semua">Semua staf</button>' + AS.staf.map(s => '<button class="pill' + (!semua && asPilih.indexOf(s.e) >= 0 ? ' on' : '') + '" data-ap="' + esc(s.e) + '">' + esc(s.n) + '</button>').join('') + '</div>' +
    '<textarea class="in" id="asT" rows="3" maxlength="600" placeholder="Contoh: Kemas rak ubat dan buang yang expired"></textarea>' +
    '<div class="rtf"><label class="small">Sebelum (pilihan) <input class="in" type="date" id="asD"></label></div>' +
    '<button class="btn gold" id="asH" style="width:100%">Hantar arahan</button></div>' +
    (AS.list.length ? AS.list.map(g => { const siap = g.orang.filter(o => o.status === 'Siap').length;
      return '<div class="card asi"><div class="rth"><b>' + esc(g.teks) + '</b><i class="ub ' + (siap === g.orang.length ? 'c' : 'a') + '">' + siap + '/' + g.orang.length + ' siap</i></div>' +
        '<div class="small">' + esc(String(g.masa).slice(0, 16)) + ' · ' + esc(g.oleh) + (g.akhir ? ' · sebelum ' + esc(String(g.akhir).slice(0, 10)) : '') + '</div>' +
        '<ul class="aso">' + g.orang.map(o => '<li><span>' + esc(o.n) + (o.nota ? ' <small>· ' + esc(o.nota) + '</small>' : '') + '</span><span>' + (o.status === 'Siap' ? '<i class="ub c">Siap ' + esc(String(o.siap).slice(11, 16)) + '</i>' : '<i class="ub">Baru</i>') + (o.foto ? ' <button class="btn ghost sm" data-ag="' + esc(o.id) + '">Gambar</button>' : '') + '</span></li>').join('') + '</ul>' +
        '<div class="rtb"><button class="btn ghost sm" data-ab="' + esc(g.kump) + '">Buang</button></div></div>'; }).join('') : '<div class="card muted">Belum ada arahan.</div>') + '</div>');
  const on = (s, fn) => document.querySelectorAll('.view ' + s).forEach(b => b.onclick = () => fn(b));
  on('[data-ap]', b => { const e = b.dataset.ap; if (e === 'semua') asPilih = semua ? [] : ['semua']; else { asPilih = asPilih.filter(x => x !== 'semua'); const i = asPilih.indexOf(e); i >= 0 ? asPilih.splice(i, 1) : asPilih.push(e); }
    const t = $('asT').value, d = $('asD').value; asDraw(); $('asT').value = t; $('asD').value = d; });
  on('[data-ag]', b => asLht(b.dataset.ag));
  on('[data-ab]', async b => { if (!confirm('Buang arahan ni untuk semua penerima?')) return; try { AS = await psApi('pusat', 'arahanStafBuang', [b.dataset.ab]); asDraw(); } catch (e) { toast(e.message, true); } });
  $('asH').onclick = async () => {
    const teks = $('asT').value.trim(); if (!asPilih.length) return toast('Pilih staf dulu', true); if (!teks) return toast('Tulis arahan dulu', true);
    $('busy').classList.add('on');
    try { AS = await psApi('pusat', 'arahanStafHantar', [{untuk: asPilih, teks, akhir: $('asD').value}]); asPilih = []; toast('Arahan dihantar'); asDraw(); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  };
}
/* ---------- Kad Utama staf: Arahan untuk saya ---------- */
function aqKotak() { return '<div id="aqBox"></div>'; }
async function aqMuat() { if (!Sess.get().sids.pusat) return; AQ = await psApi('pusat', 'arahanSaya', []).catch(() => null); aqDraw(); }
function aqDraw() {
  const b = $('aqBox'); if (!b) return; if (!AQ || !AQ.length) { b.innerHTML = ''; return; }
  const baru = AQ.filter(a => a.status !== 'Siap');
  b.innerHTML = '<div class="card aq"><div class="usn"><b>📌 Arahan untuk saya</b>' + (baru.length ? '<i class="ub a">' + baru.length + ' belum</i>' : '<i class="ub c">Semua siap</i>') + '</div>' +
    AQ.map(a => '<div class="aqi' + (a.status === 'Siap' ? ' ok' : '') + '"><div>' + esc(a.teks) + '</div><div class="small">' + esc(a.oleh) + ' · ' + esc(String(a.masa).slice(0, 10)) + (a.akhir ? ' · <b>sebelum ' + esc(String(a.akhir).slice(0, 10)) + '</b>' : '') + '</div>' +
      (a.status === 'Siap' ? '<div class="small">✓ Siap ' + esc(String(a.siap).slice(0, 16)) + (a.nota ? ' · ' + esc(a.nota) : '') + '</div>' :
        '<input class="in" id="aqN' + esc(a.id) + '" maxlength="300" placeholder="Nota (pilihan)"><input type="file" id="aqF' + esc(a.id) + '" accept="image/*" capture="environment" hidden><div id="aqB' + esc(a.id) + '"></div>' +
        '<div class="rtb"><button class="btn ghost sm" onclick="$(\'aqF' + esc(a.id) + '\').click()">📷 Gambar (pilihan)</button><button class="btn gold sm" data-aq="' + esc(a.id) + '">Siap</button></div>') + '</div>').join('') + '</div>';
  baru.forEach(a => pickPhoto('aqF' + a.id, 'aqB' + a.id, u => { asFoto[a.id] = u; }));
  b.querySelectorAll('[data-aq]').forEach(x => x.onclick = async () => {
    const id = x.dataset.aq; x.disabled = true;
    try { AQ = await psApi('pusat', 'arahanSiap', [{id, nota: $('aqN' + id).value, foto: asFoto[id] || ''}]); delete asFoto[id]; toast('Arahan ditanda siap'); aqDraw(); } catch (e) { toast(e.message, true); x.disabled = false; }
  });
}
