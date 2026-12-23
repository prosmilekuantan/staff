// PROSmile: Chat (V43) · Dr / Manager / Owner ↔ Staf dan CS.
// Pills: Semua / Staf / CS. Mesej biasa = update. Suis "To-do" (Dr, manager, owner) → staf tekan Siap.
// Jalur atas: to-do belum siap (tekan untuk tapis) + pautan Arahan ke CS / Arahan staf yang belum siap.
// Laju: mesej disimpan dalam phone (psChat), hantar terus keluar dengan ⏱ lalu ✓, semak mesej baru setiap 8 saat bila page dibuka.
// Data: Pusat 52_Chat.gs (chat, chatHantar, chatSiap, chatPadam, chatBaca).
const CH_K = 'psChat';
const CH_IMG = {};   // gambar yang dah dimuat (id → dataURL)
let chFoto = '', chHasil = null, chQ = '';
let CH = null, chBilik = localStorage.getItem('psChatB') || 'semua', chTodo = false, chT = null, chSibuk = false, chKe = 'staf';
const chAku = () => String(PS.info().email || (Sess.get() || {}).email || '').toLowerCase();
const chMuat = () => { try { const o = JSON.parse(localStorage.getItem(CH_K) || 'null'); if (o && o.u === chAku()) return o; } catch (e) {} return null; };
const chSimpan = () => { try { CH.mesej = CH.mesej.slice(-300); localStorage.setItem(CH_K, JSON.stringify(CH, (k, v) => k === 'lfoto' ? undefined : v)); } catch (e) {} };
const chJam = w => { const s = String(w || ''); return s.slice(11, 16); };
const chHari = w => { const d = String(w || '').slice(0, 10), t = new Date(Date.now() + 288e5).toISOString().slice(0, 10), y = new Date(Date.now() + 288e5 - 864e5).toISOString().slice(0, 10); return d === t ? 'Hari ni' : d === y ? 'Semalam' : d.split('-').reverse().join('/'); };
function chGabung(L) {
  const M = {}; CH.mesej.forEach(m => M[m.id] = m);
  (L || []).forEach(m => { if (m.cid) CH.mesej = CH.mesej.filter(x => x.id !== m.cid); M[m.id] = m; const i = CH.mesej.findIndex(x => x.id === m.id); i >= 0 ? CH.mesej[i] = m : CH.mesej.push(m); if ((m.k || m.w) > (CH.lepas || '')) CH.lepas = m.k || m.w; });
  CH.mesej.sort((a, b) => String(a.w).localeCompare(String(b.w)));
}
V.chat = {tab: 'chat', async render() {
  if (!Sess.get().sids.pusat) return page(bar('Chat') + '<div class="view"><div class="card">Log keluar dan log masuk semula.</div></div>');
  CH = chMuat() || {u: chAku(), lepas: '', mesej: [], bilik: ['staf'], ketua: false, lama: {}};
  chDraw(true);
  await chTarik(true);
  clearInterval(chT); chT = setInterval(() => { if (document.visibilityState === 'visible' && location.hash.indexOf('#chat') === 0) chTarik(); }, 8000);
  leaving = () => clearInterval(chT);
}};
async function chTarik(awal) {
  if (chSibuk) return; chSibuk = true;
  try {
    const d = await psApi('pusat', 'chat', [{lepas: awal && !CH.mesej.length ? '' : CH.lepas}]);
    const ada = d.mesej.length; CH.bilik = d.bilik; CH.ketua = d.ketua; if (d.lama) CH.lama = d.lama;
    if (awal && !CH.lepas) CH.mesej = [];
    chGabung(d.mesej); chSimpan();
    if (ada || awal) { chDraw(awal || chBawah()); chBacaKini(); }
  } catch (e) { if (awal) toast(e.message, true); } finally { chSibuk = false; }
}
const chBawah = () => window.innerHeight + window.scrollY >= document.body.scrollHeight - 120;
let chBacaT = 0;
function chBacaKini() { if (Date.now() - chBacaT < 20000) return; chBacaT = Date.now(); (chBilik === 'semua' ? CH.bilik : [chBilik]).forEach(b => psApi('pusat', 'chatBaca', [b]).catch(() => {})); if (PS.noti) { PS.noti.chatB = 0; PS.draw && PS.draw(); } }
function chDraw(keBawah) {
  if (chBilik === 'cs' && CH.bilik.indexOf('cs') < 0) chBilik = 'semua';
  const me = chAku(), B = CH.bilik, pills = [['semua', 'Semua'], ['staf', 'Staf']].concat(B.indexOf('cs') >= 0 ? [['cs', 'CS']] : []);
  const L = CH.mesej.filter(m => (chBilik === 'semua' ? B.indexOf(m.b) >= 0 : m.b === chBilik)), T = L.filter(m => m.todo && !m.siap);
  const papar = chHasil ? chHasil.slice().reverse() : chTodo ? T : L, lama = CH.lama || {};
  let hariLepas = '';
  const html = papar.map(m => {
    const aku = m.e === me, h = chHari(m.w), sep = h !== hariLepas ? '<div class="chd"><span>' + h + '</span></div>' : ''; hariLepas = h;
    const padam = m.t === '(mesej dipadam)', baru = (Date.now() - new Date(String(m.w).slice(0, 19) + '+08:00').getTime()) < 15 * 6e4;
    return sep + '<div class="chm' + (aku ? ' me' : '') + (m.todo ? ' td' : '') + (m.siap ? ' ok' : '') + (padam ? ' del' : '') + '" data-id="' + esc(m.id) + '">' +
      (!aku ? '<b class="chn">' + esc(m.n) + '</b>' : '') + (chBilik === 'semua' ? '<i class="chb">' + (m.b === 'cs' ? 'CS' : 'Staf') + '</i>' : '') +
      (m.todo ? '<div class="cht">' + (m.siap ? '✓ To-do siap' : '☐ To-do') + '</div>' : '') +
      (m.foto ? (m.lfoto || CH_IMG[m.id] ? '<img class="chim" data-ci="' + esc(m.id) + '" src="' + (m.lfoto || CH_IMG[m.id]) + '" alt="Gambar">' : '<button class="chgb" data-cg="' + esc(m.id) + '">📷 Lihat gambar</button>') : '') +
      (m.t ? '<div class="chx">' + esc(m.t).replace(/\n/g, '<br>') + '</div>' : '') +
      (m.todo ? (m.siap ? '<div class="chs">Siap · ' + esc(m.so) + ' · ' + esc(String(m.siap).slice(11, 16)) + (aku || CH.ketua ? ' <button class="lnk2" data-cs="' + esc(m.id) + '">Batal</button>' : '') + '</div>' : (m.pending ? '' : '<button class="btn sm chok" data-cs="' + esc(m.id) + '">Siap</button>')) : '') +
      '<span class="chw">' + chJam(m.w) + (aku ? (m.pending ? ' ⏱' : m.gagal ? ' ⚠' : ' ✓') : '') + (aku && baru && !padam && !m.pending ? ' <button class="lnk2" data-cp="' + esc(m.id) + '">Padam</button>' : '') + '</span></div>';
  }).join('');
  const jalur = (T.length ? '<button class="chj' + (chTodo ? ' on' : '') + '" id="chTd">' + (chTodo ? 'Tunjuk semua mesej' : T.length + ' to-do belum siap') + '</button>' : '') +
    (lama.cs && chBilik !== 'staf' ? '<a class="chj l" href="arahan.html#' + (CH.ketua && !PS.info().role ? 'saya' : 'saya') + '">Arahan ke CS: ' + lama.cs + ' belum siap ›</a>' : '') +
    (lama.staf && chBilik !== 'cs' ? '<a class="chj l" href="staf.html#arahanstaf">Arahan staf: ' + lama.staf + ' belum siap ›</a>' : '');
  const kePilih = chBilik === 'semua' && B.indexOf('cs') >= 0 ? '<select class="in chke" id="chKe"><option value="staf"' + (chKe === 'staf' ? ' selected' : '') + '>ke Staf</option><option value="cs"' + (chKe === 'cs' ? ' selected' : '') + '>ke CS</option></select>' : '';
  const draf = $('chIn') ? $('chIn').value : '';
  page(bar('Chat', chBilik === 'cs' ? 'Dr ↔ CS' : chBilik === 'staf' ? 'Semua staf' : 'Staf dan CS') + '<div class="view chv">' +
    '<div class="pills chp">' + pills.map(p => '<button class="pill' + (chBilik === p[0] ? ' on' : '') + '" data-cb="' + p[0] + '">' + p[1] + '</button>').join('') + '<button class="pill chq" id="chQb" aria-label="Cari">🔍</button></div>' +
    (chHasil !== null || chQ === ' ' ? '<div class="chcr"><input class="in" id="chQ" placeholder="Cari mesej…" value="' + esc(chQ.trim()) + '"><button class="btn sm" id="chQg">Cari</button><button class="btn ghost sm" id="chQx">Tutup</button></div>' + (chHasil ? '<div class="small" style="margin:4px 0">' + chHasil.length + ' padanan' + (chHasil.length >= 60 ? ' (60 terbaru)' : '') + '</div>' : '') : '') +
    (jalur && !chHasil ? '<div class="chjl">' + jalur + '</div>' : '') +
    '<div class="chl">' + (html || '<div class="card muted">' + (chTodo ? 'Tiada to-do terbuka.' : 'Belum ada mesej. Tulis di bawah.') + '</div>') + '</div>' +
    '<div class="chi">' + kePilih + (CH.ketua ? '<label class="chtg"><input type="checkbox" id="chTdo"> To-do</label>' : '') +
    '<label class="chcam" aria-label="Gambar">📷<input type="file" accept="image/*" id="chF" hidden></label>' + (chFoto ? '<span class="chpv"><img src="' + chFoto + '" alt=""><button id="chFx" aria-label="Buang gambar">×</button></span>' : '') + '<textarea class="in" id="chIn" rows="1" maxlength="1000" placeholder="Mesej…"></textarea><button class="btn gold" id="chH" aria-label="Hantar">➤</button></div></div>');
  $('chIn').value = draf;
  document.querySelectorAll('[data-cb]').forEach(b => b.onclick = () => { chBilik = b.dataset.cb; localStorage.setItem('psChatB', chBilik); chTodo = false; chBacaT = 0; chDraw(true); chBacaKini(); });
  $('chQb').onclick = () => { if (chHasil === null && chQ !== ' ') { chQ = ' '; chDraw(false); setTimeout(() => $('chQ') && $('chQ').focus(), 50); } else { chQ = ''; chHasil = null; chDraw(true); } };
  if ($('chQ')) { const cari = async () => { const q = $('chQ').value.trim(); if (q.length < 2) return toast('Taip sekurang-kurangnya 2 huruf', true); chQ = q; $('chQg').textContent = '…'; try { chHasil = await psApi('pusat', 'chatCari', [q]); } catch (e) { toast(e.message, true); } chDraw(false); }; $('chQg').onclick = cari; $('chQ').onkeydown = e => { if (e.key === 'Enter') cari(); }; $('chQx').onclick = () => { chQ = ''; chHasil = null; chDraw(true); }; }
  if ($('chTd')) $('chTd').onclick = () => { chTodo = !chTodo; chDraw(!chTodo); };
  if ($('chKe')) $('chKe').onchange = () => { chKe = $('chKe').value; };
  document.querySelectorAll('[data-cs]').forEach(b => b.onclick = () => chSiap(b.dataset.cs));
  document.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { if (confirm('Padam mesej ni?')) chPadam(b.dataset.cp); });
  const ta = $('chIn'); ta.oninput = () => { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; };
  ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && window.innerWidth > 700) { e.preventDefault(); chHantar(); } };
  $('chH').onclick = chHantar;
  $('chF').onchange = e => { const f = e.target.files[0]; if (!f) return; const img = new Image(); img.onload = () => { const k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); chFoto = c.toDataURL('image/jpeg', 0.72); URL.revokeObjectURL(img.src); chDraw(true); }; img.src = URL.createObjectURL(f); };
  if ($('chFx')) $('chFx').onclick = () => { chFoto = ''; chDraw(false); };
  document.querySelectorAll('[data-cg]').forEach(b => b.onclick = async () => { b.textContent = 'Memuat…'; try { CH_IMG[b.dataset.cg] = await psApi('pusat', 'chatGambar', [b.dataset.cg]); chDraw(false); } catch (e) { b.textContent = '📷 Lihat gambar'; toast(e.message, true); } });
  document.querySelectorAll('[data-ci]').forEach(i => i.onclick = () => { const d = document.createElement('div'); d.className = 'lht modal'; d.innerHTML = '<img alt="Gambar"><button class="btn gold">Tutup</button>'; d.querySelector('img').src = i.src; d.onclick = () => d.remove(); document.body.appendChild(d); });
  if (keBawah) setTimeout(() => window.scrollTo(0, document.body.scrollHeight), 30);
}
async function chHantar() {
  const t = $('chIn').value.trim(), foto = chFoto; if (!t && !foto) return; chFoto = '';
  const b = chBilik === 'semua' ? (CH.bilik.indexOf('cs') >= 0 ? chKe : 'staf') : chBilik, todo = !!($('chTdo') && $('chTdo').checked);
  const me = PS.info().me || {}, cid = 'tmp' + Date.now(), w = new Date(Date.now() + 288e5).toISOString().replace('Z', '');
  const m = {id: cid, w: w, k: '', b: b, e: chAku(), n: me.nama, t: t, todo: todo, siap: '', pending: true, foto: !!foto, lfoto: foto};
  CH.mesej.push(m); $('chIn').value = ''; chDraw(true);
  try { const r = await psApi('pusat', 'chatHantar', [{bilik: b, teks: t, todo: todo, cid: cid, foto: foto}]); if (foto) CH_IMG[r.id] = foto; chGabung([r]); chSimpan(); chDraw(true); }
  catch (e) { m.pending = false; m.gagal = true; chDraw(false); toast('Mesej tak dihantar: ' + e.message, true); $('chIn').value = t; chFoto = foto; CH.mesej = CH.mesej.filter(x => x.id !== cid); setTimeout(() => chDraw(true), 1500); }
}
async function chSiap(id) {
  const m = CH.mesej.find(x => x.id === id); if (!m) return; const lama = m.siap; m.siap = lama ? '' : new Date(Date.now() + 288e5).toISOString().slice(0, 16).replace('T', ' '); m.so = (PS.info().me || {}).nama; chDraw(false);
  try { const r = await psApi('pusat', 'chatSiap', [id]); chGabung([r]); chSimpan(); chDraw(false); if (PS.semak) PS.semak(); }
  catch (e) { m.siap = lama; chDraw(false); toast(e.message, true); }
}
async function chPadam(id) {
  try { const r = await psApi('pusat', 'chatPadam', [id]); chGabung([r]); chSimpan(); chDraw(false); } catch (e) { toast(e.message, true); }
}
