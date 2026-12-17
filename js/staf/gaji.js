// PROSmile Staf: Saya › Gaji & payslip, dan Advance & claim. Data dari server Pusat (gajiSaya).
let GS = null; const MH = {j: 'Advance', kali: 1, foto: ''};
const gsApi = async (fn, ...a) => { $('busy').classList.add('on'); try { return await psApi('pusat', fn, a); } catch (e) { toast(e.message, true); throw e; } finally { $('busy').classList.remove('on'); } };
async function gsMuat() {
  if (PS.state().contoh) { page('<div class="view"><div class="card"><b>Contoh window</b><div class="muted">Setiap staf nampak gaji, payslip dan permohonan sendiri di sini.</div></div></div>'); return false; }
  if (!Sess.get().sids.pusat) { page('<div class="view"><div class="card"><div class="muted">Log keluar dan login semula sekali untuk buka bahagian ni.</div></div></div>'); return false; }
  if (!GS) page('<div class="view"><div class="empty">Memuatkan…</div></div>');
  try { GS = await psApi('pusat', 'gajiSaya', []); return true; } catch (e) { page('<div class="view"><div class="empty">' + esc(e.message) + '</div></div>'); return false; }
}
V.gaji = {tab: 'saya', async render() {
  if (!await gsMuat()) return; const t = GS.tetap, l = GS.slip; if (l[0]) { localStorage.setItem('psSlip', l[0].bulan); PS.draw(); }
  page('<div class="view gj"><h1 class="h1">Gaji & payslip</h1>' + (t ? '<div class="card"><h3>Pendapatan tetap sebulan</h3><div class="sl"><div><span>Gaji pokok</span><b>' + rm(t.basic) + '</b></div>' + (t.elaun ? '<div><span>Elaun tetap</span><b>' + rm(t.elaun) + '</b></div>' : '') + (t.hadir ? '<div><span>Elaun kedatangan</span><b>' + rm(t.hadir) + '</b></div>' : '') + '<div class="j"><span>Jumlah</span><b>' + rm(t.basic + t.elaun + t.hadir) + '</b></div></div></div>' : '') +
    (l.length ? l.map((x, i) => '<details class="card"' + (i ? '' : ' open') + '><summary class="row"><b style="flex:1;font-size:16px">' + blnNama(x.bulan) + '</b><b>' + rm(x.k.net) + '</b></summary><div class="small">Dibayar ' + tkhP(x.bayar) + '</div>' + slipHtml(x.k, false) + '<button class="btn" data-p="' + x.bulan + '">Download payslip PDF</button></details>').join('') : '<div class="card"><div class="muted">Payslip keluar di sini bila gaji dah dibayar.</div></div>') + '</div>');
  document.querySelectorAll('#root [data-p]').forEach(b => b.onclick = async () => { b.disabled = true; try { slipSimpan(await gsApi('payslipPdf', b.dataset.p, '')); } catch (e) {} b.disabled = false; });
}};

V.mohon = {tab: 'saya', async render() { if (await gsMuat()) mhLukis(); }};
function mhLukis() {
  const adv = MH.j === 'Advance', v = $('mhA') ? $('mhA').value : '', x = $('mhX') ? $('mhX').value : '';
  const pl = (l, on, k) => '<div class="pills">' + l.map(o => '<button type="button" class="pill dk' + (o[0] === on ? ' on' : '') + '" data-' + k + '="' + o[0] + '">' + o[1] + '</button>').join('') + '</div>';
  page('<div class="view gj"><div><h1 class="h1">Advance & claim</h1><div class="muted" style="font-size:14px;margin-top:3px">Permohonan terus pergi kepada owner.</div></div><form class="card" id="mhF" style="gap:12px">' + pl([['Advance', 'Advance'], ['Claim', 'Claim medical']], MH.j, 'j') +
    '<label class="lb">Jumlah (RM)<input class="in" id="mhA" inputmode="decimal" placeholder="0.00"></label><div class="small" id="mhH"></div>' + (adv ? '<div><div class="lb" style="margin-bottom:6px">Potong gaji dalam</div>' + pl(Array.from({length: GS.kali}, (_, i) => [i + 1, (i + 1) + ' bulan']), MH.kali, 'n') + '</div>' : '<label class="btn ghost" style="text-align:center">' + (MH.foto ? 'Resit dipilih. Tekan untuk tukar' : 'Upload gambar resit') + '<input type="file" id="mhG" accept="image/*" hidden></label>') +
    '<label class="lb">Sebab<input class="in" id="mhX" maxlength="200"></label><button class="btn gold">Hantar kepada owner</button></form>' +
    (GS.mohon.length ? '<h2 style="margin:6px 0 0;font-size:17px">Permohonan saya</h2>' + GS.mohon.map(m => '<div class="card"><div class="row"><b style="flex:1">' + (m.jenis === 'Claim' ? 'Claim medical' : m.jenis) + '</b><b>' + (m.jenis === 'OT' ? m.amaun + ' jam' : rm(m.amaun)) + '</b></div><div class="muted" style="font-size:13.5px">' + esc([m.sebab, m.jenis === 'Advance' ? 'potong ' + m.kali + ' bulan' : '', m.bulan && m.status !== 'Ditolak' ? (m.jenis === 'Advance' ? 'mula ' : 'gaji ') + blnNama(m.bulan) : ''].filter(Boolean).join(' · ')) + '</div><div class="row">' + chipM(m.status) + (m.status === 'Menunggu' ? '<button class="lnk" style="margin-left:auto" data-b="' + esc(m.id) + '">Batal</button>' : '') + '</div></div>').join('') : '') + '</div>');
  $('mhA').value = v; $('mhX').value = x;
  const had = () => { const n = Number($('mhA').value); $('mhH').textContent = adv ? (n > 0 && n <= GS.hadAdv ? 'Gaji akan dipotong ' + rm(n / MH.kali) + ' sebulan, ' + MH.kali + ' bulan.' : 'Boleh mohon sampai ' + rm(GS.hadAdv) + '.') : 'Baki claim tahun ni ' + rm(GS.bakiClaim) + ' daripada ' + rm(GS.hadClaim) + '.'; };
  had(); $('mhA').oninput = had;
  document.querySelectorAll('#root [data-j]').forEach(b => b.onclick = () => { MH.j = b.dataset.j; mhLukis(); }); document.querySelectorAll('#root [data-n]').forEach(b => b.onclick = () => { MH.kali = Number(b.dataset.n); mhLukis(); });
  if ($('mhG')) pilihGambar($('mhG'), u => { MH.foto = u; mhLukis(); });
  document.querySelectorAll('#root [data-b]').forEach(b => b.onclick = async () => { if (confirm('Batal permohonan ni?')) try { GS = await gsApi('batalMohon', b.dataset.b); mhLukis(); } catch (e) {} });
  $('mhF').onsubmit = async e => { e.preventDefault(); try { GS = await gsApi('hantarMohon', {jenis: MH.j, amaun: $('mhA').value, kali: MH.kali, sebab: $('mhX').value, foto: adv ? '' : MH.foto}); MH.foto = ''; $('mhA').value = ''; $('mhX').value = ''; mhLukis(); toast('Dihantar kepada owner'); } catch (x) {} };
}
