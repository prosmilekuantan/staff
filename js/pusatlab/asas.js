// Pusat Lab (laptop) · rangka: menu ikut turutan kerja, suis Lab | Aligner, muat & simpan.
// Data: server Pusat Lab (labMuat / labSimpan). Kes sama dengan app Lab di phone.
const PLB = {d: null, sisi: 'lab', menu: 'in', pil: {}, pilih: '', tanda: {}, V: {}};
PLB.say = m => { const t = document.getElementById('plT'); t.textContent = m; clearTimeout(PLB._t); PLB._t = setTimeout(() => { t.textContent = ''; }, 3200); };
const plAl = k => !!k.aligner || !!k.plan || /aligner|refinement/i.test(k.sum || '');
const plLuar = k => /cocr|zirconia|e\.?max|pfm|pfz|ceramic/i.test(k.sum || '');   // kerja partner lab
const PL_LKH = {Fixed: ['Design', 'Print / mill', 'Finishing'], Removable: ['Setup', 'Processing', 'Finishing'], Ortho: ['Model', 'Forming', 'Trim & polish'], Luar: ['STL sent', 'Partner making', 'Back at lab']};
const PL_ALS = ['Download STL', 'Print model', 'Thermoform', 'Trim', 'Polish'];
PLB.kes = f => PLB.d.kes.filter(k => plAl(k) === (PLB.sisi === 'al') && f(k));
PLB.menuL = function () {
  const me = PLB.d.me, al = PLB.sisi === 'al', n = st => PLB.kes(k => k.st === st).length, M = [['in', 'Case in', n('in')]];
  if (al) M.push(['plan', 'Planning', 0]); M.push(['prod', 'Production', 0]); if (al) M.push(['track', 'Patient tracking', 0, 1]);
  M.push(['ship', 'Shipment', PLB.d.kes.filter(k => k.st === 'out').length], ['inv', 'Invoices', PLB.nInv || 0], ['klien', 'Clients', 0], ['stock', 'Stock ↗', 0]);
  if (me.urus) M.push(['akaun', 'Accounting ↗', 0]); if (me.owner) M.push(['set', 'Settings', 0]); return M;
};
PLB.lukis = function () {
  const d = PLB.d, me = d.me, M = PLB.menuL(); if (!M.some(m => m[0] === PLB.menu)) PLB.menu = 'in';
  const T = {in: ['Case in', PLB.sisi === 'al' ? 'Aligner forms from doctors' : 'Lab forms from doctors, except aligner'], plan: ['Planning', 'Follows the Planner app. View only here.'], prod: ['Production', ''], ship: ['Shipment', 'Lab and aligner cases go out from one list'], inv: ['Invoices', 'One case, one invoice, no matter who issues it'], klien: ['Clients', 'Outside doctors and clinics: who owes, and who can send cases'], set: ['Settings', 'Change any number here']}[PLB.menu];
  document.getElementById('pl').innerHTML = '<nav class="pl-m"><h1><small>BDL</small>Pusat Lab</h1>' + M.map((m, i) => (m[0] === 'ship' ? '<h3>Shared by Lab and Aligner</h3>' : '') + '<button data-m="' + m[0] + '"' + (PLB.menu === m[0] ? ' class="on"' : '') + (m[3] ? ' disabled title="Next phase"' : '') + '><i>' + (i + 1) + '</i><span>' + m[1] + (m[3] ? ' (next)' : '') + '</span>' + (m[2] ? '<em>' + m[2] + '</em>' : '') + '</button>').join('') +
    '<footer>' + labE(me.nama) + (labLatihOn() ? '<br>Practice as' + [['owner', 'Owner'], ['ruby', 'Ruby'], ['staf', 'Daus']].map(w => '<button data-w="' + w[0] + '"' + (LabInv.watak === w[0] ? ' class="on"' : '') + '>' + w[1] + '</button>').join('') : '') + '</footer></nav>' +
    '<main class="pl-v">' + (labLatihOn() ? '<div class="pl-lt"><span>PRACTICE MODE · sample cases on this device only. Nothing is sent to the lab.</span><button class="pl-b" data-lr>Reset</button><button class="pl-b k" data-lk>Go live</button></div>' : '') +
    '<div class="pl-h"><div><h2>' + T[0] + '</h2><p>' + T[1] + '</p></div><div class="pl-w">' + [['lab', 'Lab'], ['al', 'Aligner']].map(s => '<button data-s="' + s[0] + '"' + (PLB.sisi === s[0] ? ' class="on"' : '') + '>' + s[1] + '</button>').join('') + '</div></div><div id="plI" style="display:flex;flex-direction:column;gap:16px"></div></main>';
  PLB.on('[data-m]', b => { const m = b.dataset.m; if (m === 'stock') { location.href = 'stock.html#inv'; return; } if (m === 'akaun') { localStorage.setItem('akBiz', 'lab'); location.href = 'akaun.html#lab'; return; } PLB.menu = m; PLB.pilih = ''; PLB.lukis(); });
  PLB.on('[data-s]', b => { PLB.sisi = b.dataset.s; PLB.menu = 'in'; PLB.pilih = ''; try { localStorage.setItem('plSisi', PLB.sisi); } catch (e) {} PLB.lukis(); });
  PLB.on('[data-w]', async b => { LabInv.watak = b.dataset.w; await PLB.muat(); }); PLB.on('[data-lr]', async () => { (await labEnjin()).semula(); PLB.muat(); }); PLB.on('[data-lk]', () => { localStorage.setItem('psLabLatih', '0'); location.reload(); });
  const I = document.getElementById('plI'); PLB.V[PLB.menu](I);
};
PLB.on = (s, f, akar) => (akar || document.getElementById('pl')).querySelectorAll(s).forEach(b => b.onclick = () => f(b));
PLB.pills = (k, L) => '<div class="pl-p">' + L.map(x => '<button data-pil="' + x[0] + '"' + (PLB.pil[k] === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>').join('') + '</div>';
PLB.pilOn = k => PLB.on('[data-pil]', b => { PLB.pil[k] = b.dataset.pil; PLB.pilih = ''; PLB.lukis(); });
PLB.terima = d => { PLB.d = d; PLB.lukis(); };
/** Bilangan invois yang perlu tindakan (nombor merah di menu). */
PLB.segar = async () => { try { const u = LI.lubang(LI.d && PLB.menu === 'inv' ? LI.d : await labApi('invSenarai')); PLB.nInv = u.belum.length + u.lewat.length + u.slip.length; const b = document.querySelector('[data-m="inv"]'); if (b) { const e = b.querySelector('em'); if (e) e.remove(); if (PLB.nInv) b.insertAdjacentHTML('beforeend', '<em>' + PLB.nInv + '</em>'); } } catch (e) {} };
PLB.muat = async function () { try { PLB.terima(await labApi('labMuat')); PLB.segar(); } catch (e) { PLB.gagal(e.message); } };
/** Simpan perubahan satu kes. Skrin bertukar terus, server disahkan di belakang. */
PLB.simpan = async function (k, o, kata) {
  const n = Object.assign({}, k, o); PLB.d.kes = PLB.d.kes.map(x => x.kod === k.kod ? n : x); PLB.lukis(); if (kata) PLB.say(kata);
  try { const d = await labApi('labSimpan', {kes: [n]}); PLB.terima(d); (d.notis || []).forEach(labKaunter); if (o.st) PLB.segar(); return true; } catch (e) { PLB.say('Not saved: ' + e.message); await PLB.muat(); return false; }
};
PLB.gagal = m => { document.getElementById('pl').innerHTML = '<div class="pl-c" style="max-width:460px;margin:60px auto"><h3>Pusat Lab</h3><p>' + labE(m) + '</p><div class="pl-x"><button class="pl-b" onclick="labLoginSemula()">Log in again</button><button class="pl-b k" onclick="localStorage.setItem(\'psLabLatih\',\'1\');location.reload()">Try Practice mode</button></div></div>'; };
PLB.mula = async function () {
  if (labPcKaunter()) return PLB.gagal(LAB_PC_TEKS);
  if (!LabInv.ada()) return PLB.gagal(APP_CONFIG.LAB_UJI ? 'Pusat Lab is open to the owner first. Owner: log in again once to connect.' : 'The Pusat Lab server is not installed yet. You can try everything in Practice mode first.');
  try { PLB.sisi = localStorage.getItem('plSisi') || 'lab'; } catch (e) {} const h = location.hash.slice(1); if (h === 'inv' || h === 'klien') PLB.menu = h;
  await PLB.muat(); if (PLB.d && PLB.d.me.owner && !labLatihOn()) labAksesHari();
  setInterval(() => { if (!document.hidden && !document.querySelector('.lbL') && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName) && ['set', 'inv', 'klien'].indexOf(PLB.menu) < 0) PLB.muat(); }, 60000);
};
