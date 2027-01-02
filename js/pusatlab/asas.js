// Pusat Lab (laptop) · rangka: menu ikut turutan kerja, suis Lab | Aligner, muat & simpan.
// Data: server Pusat Lab (labMuat / labSimpan). Kes sama dengan app Lab di phone.
const PLB = {d: null, sisi: 'lab', menu: 'in', pil: {}, pilih: '', tanda: {}, V: {}};
PLB.say = m => { const t = document.getElementById('plT'); t.textContent = m; clearTimeout(PLB._t); PLB._t = setTimeout(() => { t.textContent = ''; }, 3200); };
const plAl = k => !!k.aligner || !!k.plan || /aligner|refinement/i.test(k.sum || '');
const plLuar = k => /cocr|zirconia|e\.?max|pfm|pfz|ceramic/i.test(k.sum || '');   // kerja partner lab
const PL_LKH = {Fixed: ['Design', 'Print / mill', 'Finishing'], Removable: ['Setup', 'Processing', 'Finishing'], Ortho: ['Model', 'Forming', 'Trim & polish'], Others: ['Design', 'Print', 'Finishing'], Luar: ['STL sent', 'Partner making', 'Back at lab']};
const PL_ALS = ['Download STL', 'Print model', 'Thermoform', 'Trim', 'Polish'];
PLB.kes = f => PLB.d.kes.filter(k => plAl(k) === (PLB.sisi === 'al') && f(k));
/** Sidebar ikut bahagian. [bahagian, [[menu, nama, nombor merah, sisi]]]. Tiada suis: setiap benda ada tempat sendiri. */
PLB.menuL = function () {
  const me = PLB.d.me, K = PLB.d.kes, al = K.filter(plAl), n = f => K.filter(f).length;
  return [['Lab', [['in', 'Case in', n(k => k.st === 'in'), 'lab'], ['prod', 'Production', 0, 'lab']]],
    ['Aligner', [['plan', 'Planning', PLN.senarai().filter(x => x.s[0] === 'kau').length, 'al'], ['prod', 'Production', 0, 'al'], ['track', 'Patient tracking', ALN.perlu(K).length, 'al']]],
    ['Lab + Aligner', [['label', 'Labels', 0], ['ship', 'Shipment', n(k => k.st === 'out')], ['inv', 'Invoices', PLB.nInv || 0], ['klien', 'Clients', 0]]],
    ['Opens another app', [['stock', 'Stock ↗', 0], ['station', 'Print station ↗', 0]].concat(me.urus ? [['akaun', 'Accounting ↗', 0]] : [])]].concat(me.owner ? [['', [['set', 'Settings', 0], ['buang', 'Delete data ↗', 0]]]] : []);
};
PLB.lukis = function () {
  const d = PLB.d, me = d.me, G = PLB.menuL(), semua = [].concat(...G.map(g => g[1])); if (!semua.some(m => m[0] === PLB.menu && (!m[3] || m[3] === PLB.sisi))) { PLB.menu = 'in'; PLB.sisi = 'lab'; }
  const al = PLB.sisi === 'al', T = {in: ['Case in', 'Lab forms from doctors. Aligner forms go to Planning.'], plan: ['Aligner · Planning', 'Plan, upload the simulation and STL, send to the doctor and to production'], prod: al ? ['Aligner · Production', 'By batch'] : ['Production', 'Lab cases, except aligner'], track: ['Aligner · Patient tracking', 'Which set each patient is on, and what to do next'], label: ['Labels', 'Case labels, aligner labels and the job ticket'], ship: ['Shipment', 'Lab and aligner cases go out from one list'], inv: ['Invoices', 'One case, one invoice, no matter who issues it'], klien: ['Clients', 'Who pays, and which doctors are under each payor'], set: ['Settings', 'Change any number here']}[PLB.menu];
  document.getElementById('pl').innerHTML = '<nav class="pl-m"><h1><small>BDL</small>Pusat Lab</h1>' + G.map(g => (g[0] ? '<h3>' + g[0] + '</h3>' : '<hr>') + g[1].map(m => '<button data-m="' + m[0] + '"' + (m[3] ? ' data-sd="' + m[3] + '"' : '') + (PLB.menu === m[0] && (!m[3] || m[3] === PLB.sisi) ? ' class="on" aria-current="page"' : '') + '><span>' + m[1] + '</span>' + (m[2] ? '<em>' + m[2] + '</em>' : '') + '</button>').join('')).join('') +
    '<footer>' + labE(me.nama) + (labLatihOn() ? '<br>Practice as' + [['owner', 'Owner'], ['ruby', 'Ruby'], ['staf', 'Daus']].map(w => '<button data-w="' + w[0] + '"' + (LabInv.watak === w[0] ? ' class="on"' : '') + '>' + w[1] + '</button>').join('') : '') + '</footer></nav>' +
    '<main class="pl-v">' + (labLatihOn() ? '<div class="pl-lt"><span>PRACTICE MODE · sample cases on this device only. Nothing is sent to the lab.</span><button class="pl-b" data-lr>Reset</button><button class="pl-b k" data-lk>Go live</button></div>' : '') +
    '<div class="pl-h"><div><h2>' + T[0] + '</h2><p>' + T[1] + '</p></div></div><div id="plI" style="display:flex;flex-direction:column;gap:16px"></div></main>';
  PLB.on('[data-m]', b => { const m = b.dataset.m; if (m === 'buang' && labLatihOn()) return PLB.say('Practice data: press Reset at the top to clear it'); if (m === 'buang') { location.href = 'buang.html#lab'; return; } if (m === 'station') { window.open('print.html', '_blank'); return; } if (m === 'stock') { location.href = 'stock.html#inv'; return; } if (m === 'akaun') { localStorage.setItem('akBiz', 'lab'); location.href = 'akaun.html#lab'; return; } PLB.menu = m; if (b.dataset.sd) { PLB.sisi = b.dataset.sd; try { localStorage.setItem('plSisi', PLB.sisi); } catch (e) {} } PLB.pilih = ''; PLB.lukis(); });
  PLB.on('[data-w]', async b => { LabInv.watak = b.dataset.w; await PLB.muat(); }); PLB.on('[data-lr]', async () => { (await labEnjin()).semula(); PLB.muat(); }); PLB.on('[data-lk]', () => { localStorage.setItem('psLabLatih', '0'); location.reload(); });
  const I = document.getElementById('plI'); PLB.V[PLB.menu](I);
  // Owner juga seorang Dr: page ni untuk lab terima kes, jadi tunjuk di mana dia hantar kes sendiri.
  if (me.owner && PLB.menu === 'in') I.insertAdjacentHTML('beforebegin', '<p class="pl-ke"><b>Sending your own case?</b> This page is where the lab receives cases. Doctors send them from <b>BDL Dr › Submit</b>. <a href="' + (window.PS_DIR ? '../' : '') + 'bdldr/lab.html">Go to Submit</a></p>');
};
PLB.on = (s, f, akar) => (akar || document.getElementById('pl')).querySelectorAll(s).forEach(b => b.onclick = () => f(b));
PLB.pills = (k, L) => '<div class="pl-p">' + L.map(x => '<button data-pil="' + x[0] + '"' + (PLB.pil[k] === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>').join('') + '</div>';
PLB.pilOn = k => PLB.on('[data-pil]', b => { PLB.pil[k] = b.dataset.pil; PLB.pilih = ''; PLB.lukis(); });
/* Simpan ikut giliran. PLB.asli = jawapan terakhir server, PLB.tunggu = perubahan yang belum sampai server.
   Jawapan lambat dari tekanan sebelum ni tak boleh undurkan skrin. */
PLB.tunggu = []; PLB.tulis = 0; PLB.q = Promise.resolve();
PLB.letak = d => { PLB.asli = d; PLB.d = PLB.tunggu.length ? Object.assign({}, d, {kes: d.kes.map(k => PLB.tunggu.reduce((a, p) => p.kod === k.kod ? Object.assign({}, a, p.o) : a, k))}) : d; };
PLB.terima = d => { PLB.letak(d); PLB.lukis(); };
/** Bilangan invois yang perlu tindakan (nombor merah di menu). */
PLB.segar = async () => { try { const u = LI.lubang(LI.d && PLB.menu === 'inv' ? LI.d : await labApi('invSenarai')); PLB.nInv = u.belum.length + u.lewat.length + u.slip.length; const b = document.querySelector('[data-m="inv"]'); if (b) { const e = b.querySelector('em'); if (e) e.remove(); if (PLB.nInv) b.insertAdjacentHTML('beforeend', '<em>' + PLB.nInv + '</em>'); } } catch (e) {} };
PLB.muat = async function () { try { await PLB.q; const w = PLB.tulis, d = await labApi('labMuat'); if (w !== PLB.tulis) return; PLB.terima(d); PLB.segar(); } catch (e) { PLB.gagal(e.message); } };
/** Simpan perubahan satu kes. Skrin bertukar terus, server disahkan di belakang. */
PLB.simpan = async function (k, o, kata) {
  const p = {kod: k.kod, o: o}, buang = () => { PLB.tunggu = PLB.tunggu.filter(x => x !== p); }; PLB.tunggu.push(p); PLB.tulis++; PLB.d.kes = PLB.d.kes.map(x => x.kod === k.kod ? Object.assign({}, x, o) : x); PLB.lukis(); if (kata) PLB.say(kata);
  const r = PLB.q.then(async () => {
    if (p.batal) return false;
    try { const d = await labApi('labSimpan', {kes: [Object.assign({}, PLB.asli.kes.find(x => x.kod === k.kod) || k, o)]}); buang(); PLB.terima(d); (d.notis || []).forEach(labKaunter); return true; }
    catch (e) { buang(); PLB.tunggu = PLB.tunggu.filter(x => x.kod !== k.kod || !(x.batal = true)); PLB.say('Not saved: ' + e.message); return false; }   // langkah seterusnya untuk kes ni dibatalkan
  }); PLB.q = r; const ok = await r; if (!ok) await PLB.muat(); else if (o.st) PLB.segar(); return ok;
};
PLB.gagal = m => { document.getElementById('pl').innerHTML = '<div class="pl-c" style="max-width:460px;margin:60px auto"><h3>Pusat Lab</h3><p>' + labE(m) + '</p><div class="pl-x"><button class="pl-b" onclick="labLoginSemula()">Log in again</button><button class="pl-b k" onclick="localStorage.setItem(\'psLabLatih\',\'1\');location.reload()">Try Practice mode</button></div></div>'; };
PLB.mula = async function () {
  if (labPcKaunter()) return PLB.gagal(LAB_PC_TEKS);
  if (!LabInv.ada()) return PLB.gagal(APP_CONFIG.LAB_UJI ? 'Pusat Lab is open to the owner first. Owner: log in again once to connect.' : 'The Pusat Lab server is not installed yet. You can try everything in Practice mode first.');
  try { PLB.sisi = localStorage.getItem('plSisi') || 'lab'; } catch (e) {} const h = location.hash.slice(1); if (h === 'inv' || h === 'klien' || h === 'label') PLB.menu = h; if (h === 'tiket') { PLB.menu = 'label'; LBL.kat = LBL.jenis = 'tix'; LBL.pil = 'edit'; } if (h === 'plan') { PLB.menu = h; PLB.sisi = 'al'; }
  await PLB.muat(); if (PLB.d && PLB.d.me.owner && !labLatihOn()) labAksesHari();
  setInterval(() => { if (!document.hidden && !document.querySelector('.lbL') && !PLN.n && !STL.sibuk() && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName) && ['set', 'inv', 'klien', 'label'].indexOf(PLB.menu) < 0) PLB.muat(); }, 60000);
};
/** Versi baru dah sampai di belakang: muat semula sendiri bila selamat. Tengah upload, menaip, dialog terbuka atau design belum simpan: tunjuk jalur, pengguna tekan sendiri. */
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  const selamat = () => !document.querySelector('.lbL') && !PLN.n && !STL.sibuk() && !Object.keys(LBL.draf).length && !Object.keys(PLB.tanda).length && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName); let dah = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (dah) return; dah = true; if (selamat()) return location.reload();
    const b = document.createElement('div'); b.id = 'plBaru'; b.innerHTML = '<span><b>New version ready.</b> Finish what you are doing, then refresh.</span><button class="pl-b k">Refresh</button>'; b.querySelector('button').onclick = () => location.reload(); document.body.appendChild(b); });
  setInterval(() => navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}), 9e5);   // page yang dibiar terbuka: semak setiap 15 minit
}
