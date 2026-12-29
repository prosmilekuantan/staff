// PROSmile · Dokumen syarikat (V103): dikongsi Admin laptop (Ruby tambah / ubah) dan Owner app (tengok, muat turun, kongsi).
// Data: Pusat 73_Dokumen.gs. Fail dalam Drive › Claude › Dokumen syarikat.
const DK = {z: null, pilih: {}, ed: null, k: ''};
const dkSaiz = n => n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
const dkTk = d => d ? Number(d.slice(8, 10)) + ' ' + ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'][Number(d.slice(5, 7)) - 1] + ' ' + d.slice(0, 4) : '';
const dkP = (a, ...g) => { document.getElementById('busy').classList.add('on'); return psApi('pusat', a, g).catch(e => { toast(e.message, true); throw e; }).finally(() => document.getElementById('busy').classList.remove('on')); };
function dkBlob(f) { const b = atob(f.data), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new File([u], f.nama.indexOf('.') > 0 ? f.nama : f.nama + ({'application/pdf': '.pdf', 'image/jpeg': '.jpg', 'image/png': '.png'}[f.jenis] || ''), {type: f.jenis}); }
function dkBaca(f) { return new Promise((ok, no) => { const r = new FileReader(); r.onerror = no; r.onload = () => ok(r.result); r.readAsDataURL(f); }); }
/** urus = Ruby / owner di Admin laptop (boleh tambah, ubah, buang). Tanpa urus = Owner app (tengok, muat turun, kongsi). */
function dkLukis(el, urus) {
  const z = DK.z, L = z.list.filter(d => !DK.k || d.kat === DK.k), n = Object.keys(DK.pilih).filter(k => DK.pilih[k]).length, ed = DK.ed;
  const form = urus ? '<section class="card"><h3>' + (ed && ed.id ? 'Ubah dokumen' : 'Tambah dokumen') + '</h3><div class="dkf"><input class="in" id="dkT" placeholder="Tajuk (contoh: SSM Form 9)" value="' + esc(ed ? ed.tajuk : '') + '">' +
    '<select class="in" id="dkK">' + z.kat.map(k => '<option' + (ed && ed.kat === k ? ' selected' : '') + '>' + esc(k) + '</option>').join('') + '</select><label class="small">Tamat (kalau ada)<input class="in" type="date" id="dkE" value="' + esc(ed ? ed.tamat || '' : '') + '"></label>' +
    '<input type="file" id="dkF" accept="application/pdf,image/*"><button class="btn sm gold" id="dkS">Simpan</button>' + (ed && ed.id ? '<button class="lnk" id="dkX">Batal</button>' : '') + '</div><div class="small">' + (ed && ed.id ? 'Pilih fail baru hanya kalau nak ganti fail lama.' : 'PDF atau gambar, max 15MB. Fail disimpan dalam Drive › Claude › Dokumen syarikat.') + '</div></section>' : '';
  el.innerHTML = form + '<section class="card"><div class="row" style="gap:6px;flex-wrap:wrap"><button class="pill' + (!DK.k ? ' on' : '') + '" data-dk="">Semua</button>' + z.kat.map(k => '<button class="pill' + (DK.k === k ? ' on' : '') + '" data-dk="' + esc(k) + '">' + esc(k) + '</button>').join('') + '</div>' +
    (L.length ? L.map(d => '<div class="dkr"><label><input type="checkbox" data-pl="' + esc(d.id) + '"' + (DK.pilih[d.id] ? ' checked' : '') + '></label><span style="flex:1"><b>' + esc(d.tajuk) + '</b><br><small class="muted">' + esc(d.kat) + ' · ' + esc(dkSaiz(d.saiz)) + (d.tamat ? ' · tamat ' + esc(dkTk(d.tamat)) : '') + '</small>' +
      (d.hari != null && d.hari <= 60 ? ' <span class="chip ' + (d.hari < 0 ? 'red' : '') + '">' + (d.hari < 0 ? 'Dah tamat' : d.hari + ' hari lagi') + '</span>' : '') + '</span><button class="lnk" data-lh="' + esc(d.id) + '">Lihat</button>' + (urus ? '<button class="lnk" data-ub="' + esc(d.id) + '">Ubah</button><button class="lnk" data-bg="' + esc(d.id) + '">Buang</button>' : '') + '</div>').join('') : '<div class="muted" style="padding:10px 0">Belum ada dokumen.</div>') +
    '<div class="dkb"><span>' + n + ' dipilih</span><button class="btn sm ghost" id="dkD"' + (n ? '' : ' disabled') + '>⬇ Muat turun</button><button class="btn sm gold" id="dkSh"' + (n ? '' : ' disabled') + '>Kongsi</button></div><div class="small">Tanda fail yang supplier minta (contoh SSM + borang cukai), kemudian Kongsi terus ke WhatsApp / email.</div></section>';
  const on = (s, f) => el.querySelectorAll(s).forEach(x => x.onclick = () => f(x));
  on('[data-dk]', b => { DK.k = b.dataset.dk; dkLukis(el, urus); });
  el.querySelectorAll('[data-pl]').forEach(c => c.onchange = () => { DK.pilih[c.dataset.pl] = c.checked; DK.siap = null; dkLukis(el, urus); });
  on('[data-lh]', async b => { const w = window.open(''), [f] = await dkP('dokAmbil', [b.dataset.lh]); const u = URL.createObjectURL(dkBlob(f)); if (w) w.location = u; else location.href = u; });
  const ambil = async () => (await dkP('dokAmbil', Object.keys(DK.pilih).filter(k => DK.pilih[k]))).map(dkBlob);
  const dl = F => F.forEach((f, i) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }, i * 400));
  const d = el.querySelector('#dkD'); if (d) d.onclick = async () => dl(await ambil());
  // Kongsi 2 langkah: ambil fail dulu, kemudian tekan sekali lagi (phone hanya benarkan kongsi terus selepas tekan butang)
  const sh = el.querySelector('#dkSh'); if (sh) { if (DK.siap) sh.textContent = 'Kongsi sekarang (' + DK.siap.length + ' fail)';
    sh.onclick = async () => { if (!DK.siap) { const F = await ambil(); if (navigator.canShare && navigator.canShare({files: F})) { DK.siap = F; sh.textContent = 'Kongsi sekarang (' + F.length + ' fail)'; toast('Fail sedia. Tekan Kongsi sekarang.'); } else { dl(F); toast('Browser ni tak boleh kongsi terus. Fail dimuat turun: lampirkan dalam WhatsApp / email.'); } return; }
      const F = DK.siap; DK.siap = null; sh.textContent = 'Kongsi'; try { await navigator.share({files: F, title: 'Dokumen PROSmile'}); } catch (e) {} }; }
  if (!urus) return;
  on('[data-ub]', b => { DK.ed = Object.assign({}, z.list.find(x => x.id === b.dataset.ub)); dkLukis(el, urus); window.scrollTo(0, 0); });
  on('[data-bg]', async b => { if (!confirm('Buang dokumen ni dari senarai? (Fail kekal dalam Drive)')) return; DK.z = await dkP('dokBuang', b.dataset.bg); dkLukis(el, urus); });
  const x = el.querySelector('#dkX'); if (x) x.onclick = () => { DK.ed = null; dkLukis(el, urus); };
  el.querySelector('#dkS').onclick = async () => { const f = el.querySelector('#dkF').files[0];
    DK.z = await dkP('dokSimpan', {id: ed && ed.id || '', tajuk: el.querySelector('#dkT').value, kat: el.querySelector('#dkK').value, tamat: el.querySelector('#dkE').value, fail: f ? await dkBaca(f) : '', nama: f ? f.name : ''});
    DK.ed = null; dkLukis(el, urus); toast('Dokumen disimpan'); };
}
