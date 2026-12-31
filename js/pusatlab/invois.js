// Senarai invois lab. Dipakai oleh Pusat Lab › Invoices dan Accounting › Lab › Billing (skrin yang sama).
const LI = {d: null, tab: 'merah', akar: null, cari: ''};
LI.papar = async function (akar) { LI.akar = akar; akar.innerHTML = '<div class="li-e">Loading…</div>'; await LI.muat(); };
LI.muat = async function () { try { LI.d = await labApi('invSenarai'); LI.lukis(); } catch (e) { LI.akar.innerHTML = '<div class="li-e"><b>Cannot load invoices</b><br>' + labE(e.message) + '</div>'; } };
/** Empat lubang duit. */
LI.lubang = d => ({
  belum: d.belum.filter(k => k.hantar && !k.dent), awal: d.belum.filter(k => !k.hantar || k.dent),
  lewat: d.list.filter(v => !v.dal && v.st === 'keluar' && v.hari > d.terms),
  tolak: d.list.filter(v => v.dal && v.st === 'keluar' && !v.tolak),
  bayar: d.list.filter(v => v.dal && v.st === 'keluar' && v.tolak), slip: d.list.filter(v => !v.dal && v.st === 'keluar' && v.slip)
});
LI.lukis = function () {
  const d = LI.d, u = LI.lubang(d), J = L => L.reduce((a, x) => a + (Number(x.jum !== undefined ? x.jum : x.rm) || 0), 0), me = d.me, bln = new Date(Date.now() + 288e5).toISOString().slice(0, 7);
  const T = [['merah', 'Needs action', u.belum.length + u.lewat.length + u.slip.length + u.tolak.filter(v => v.hari > (d.lambat || 7)).length + u.bayar.length], ['awal', 'Not dispatched yet', u.awal.length], ['semua', 'All invoices', d.list.length]];
  const kad = '<div class="li-k">' + [['Issued this month', J(d.list.filter(v => v.st !== 'batal' && v.t.slice(0, 7) === bln))], ['Paid this month', J(d.list.filter(v => v.st === 'bayar' && v.byr && v.byr.t.slice(0, 7) === bln))], ['PROSmile, not paid yet', J(d.list.filter(v => v.dal && v.st === 'keluar'))], ['Outside clinics, not paid', J(d.list.filter(v => !v.dal && v.st === 'keluar'))]].map(x => '<div><small>' + x[0] + '</small><b>' + labRM(x[1]) + '</b></div>').join('') + '</div>';
  const kes = k => LI.row(k.kod + ' · ' + k.p, k.dr + ' · ' + k.klinik + ' · ' + k.sum, k.rm, k.hantar ? ['Dispatched ' + labTk(k.t), '#fee2e2', '#991b1b'] : ['In the lab', '#f0f0f0', '#333'], 'jana', k.kod, 'Issue invoice');
  const inv = (v, b) => { const s = LabInv.status(v), lw = !v.dal && v.st === 'keluar' && v.hari > d.terms; return LI.row(v.no + ' · ' + v.baris.map(x => x.p).filter((x, i, a) => a.indexOf(x) === i).join(', '), v.dr + ' · ' + v.klinik + ' · ' + labTk(v.t) + (v.ingat ? ' · reminded ' + v.ingat + '×' : ''), v.jum, lw ? ['Overdue ' + (v.hari - d.terms) + ' days', '#fee2e2', '#991b1b'] : [s[0] + (v.st === 'keluar' ? ' · day ' + v.hari : ''), s[1], s[2]], b ? b[0] : 'buka', v.no, b ? b[1] : 'Open', v.no); };
  const S = (t, n, L, f) => L.length ? '<section class="li-s"><h2>' + t + ' · ' + L.length + '</h2><p>' + n + '</p>' + L.map(f).join('') + '</section>' : '';
  let isi = '';
  if (LI.tab === 'merah') isi = S('Sent out, no invoice', 'The work has left the lab but nobody has billed it.', u.belum, kes) + S('Slip to check', 'Check the bank first, then mark as paid. Owner only.', u.slip, v => inv(v)) + S('Outside clinic, overdue', 'More than ' + d.terms + ' days since the invoice.', u.lewat, v => inv(v, ['ingat', 'Copy reminder'])) +
    S('PROSmile, not deducted from Dr', 'Deduct it in Daily sale on the day the patient gets the work.', u.tolak, v => inv(v)) + S('Deducted, waiting for transfer', 'Transfer 8065 → 0244, then mark as paid.', u.bayar, v => inv(v, me.urus ? ['bayar', 'Mark paid'] : null)) || '<div class="li-e"><b>All clear</b><br>Every job is billed and nothing is overdue.</div>';
  if (LI.tab === 'awal') isi = S('Still in the lab', 'You can bill now (one-day cases) or wait for dispatch.', u.awal, kes) || '<div class="li-e">No case waiting.</div>';
  if (LI.tab === 'semua') { const q = LI.cari.toLowerCase(); isi = '<input class="li-c" placeholder="Search invoice, patient, doctor" value="' + labE(LI.cari) + '" aria-label="Search">' + (S('Invoices', 'Newest first, last 12 months.', d.list.filter(v => !q || (v.no + v.dr + v.klinik + v.baris.map(b => b.p + b.kod).join()).toLowerCase().indexOf(q) >= 0), v => inv(v)) || '<div class="li-e">Nothing found.</div>'); }
  LI.akar.innerHTML = '<div class="li">' + kad + '<div class="li-t">' + T.map(t => '<button data-t="' + t[0] + '"' + (LI.tab === t[0] ? ' class="on"' : '') + '>' + t[1] + ' · ' + t[2] + '</button>').join('') + '<span></span><button data-terus>+ Invoice without a case</button></div>' + isi + '</div>';
  LI.pasang();
};
LI.row = (a, b, rm, st, ak, id, btn, buka) => '<div class="li-r"><button class="li-a"' + (buka ? ' data-buka="' + labE(buka) + '"' : ' disabled') + '><b>' + labE(a) + '</b><small>' + labE(b) + '</small></button><b class="li-j">' + (Number(rm) ? labRM(rm) : 'No price') + '</b><span class="li-p" style="background:' + st[1] + ';color:' + st[2] + '">' + labE(st[0]) + '</span><button class="li-b' + (ak === 'buka' ? ' x' : '') + '" data-' + ak + '="' + labE(id) + '">' + labE(btn) + '</button></div>';
LI.kata = m => { const f = typeof toast === 'function' ? toast : typeof PLB !== 'undefined' ? PLB.say : null; if (f) f(m); };
LI.buat = async (b, fn) => { if (b) b.disabled = true; try { const m = await fn(); if (m) LI.kata(m); } catch (e) { LI.kata(e.message); } await LI.muat(); if (typeof PLB !== 'undefined') PLB.segar(); };
LI.bukaNo = no => {
  const v = LI.d.list.find(x => x.no === no), me = LI.d.me, A = []; if (!v) return;
  if (v.slip) A.push({n: 'View slip', fn: async () => { const u = await labApi('invSlipLihat', no), w = window.open('', '_blank'); if (w) { w.document.title = no; w.document.body.innerHTML = /^data:application\/pdf/.test(u) ? '<embed src="' + u + '" width="100%" height="100%">' : '<img style="max-width:100%" src="' + u + '">'; } return false; }});
  if (v.st === 'keluar') {
    if (!v.dal && !v.slip) A.push({n: 'Upload slip', fn: () => LI.slip(no)});
    if (v.dal ? me.urus : me.owner) A.push({n: 'Mark paid', g: 'g', fn: () => LI.buat(null, async () => { await labApi('invBayar', no, true); return no + ' is paid'; })});
    if (me.owner && !v.tolak) A.push({n: 'Cancel invoice', g: 'd', fn: async () => { const a = await labTanya('Cancel ' + no + '?', 'The number stays in the record. The case can be billed again.', [{k: 's', l: 'Reason'}], 'Cancel invoice'); if (!a) return false; await LI.buat(null, async () => { await labApi('invBatal', no, a.s); return no + ' cancelled'; }); }});
  } else if (v.st === 'bayar' && (v.dal ? me.urus : me.owner)) A.push({n: 'Undo paid', g: 'd', fn: () => LI.buat(null, async () => { await labApi('invBayar', no, false); return 'Payment undone'; })});
  LabInv.lihat(v, A);
};
LI.slip = no => new Promise((ok, x) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*,application/pdf'; i.onchange = () => { const f = i.files[0]; if (!f) return ok(false); if (f.size > 20e6) return x(new Error('File is over 20 MB')); const r = new FileReader(); r.onload = () => LI.buat(null, async () => { await labApi('invSlip', no, f.name, f.type, String(r.result).split(',')[1]); return 'Slip uploaded'; }).then(ok, x); r.readAsDataURL(f); }; i.oncancel = () => ok(false); i.click(); });
LI.pasang = function () {
  const on = (s, f) => LI.akar.querySelectorAll(s).forEach(b => b.onclick = () => f(b));
  on('[data-t]', b => { LI.tab = b.dataset.t; LI.lukis(); }); on('[data-buka]', b => LI.bukaNo(b.dataset.buka));
  on('[data-jana]', b => LI.buat(b, async () => { const r = await LabInv.jana(LI.d.belum.find(k => k.kod === b.dataset.jana)); return r && (r.sedia ? 'Already issued as ' + r.inv.no : r.inv.no + ' issued'); }));
  on('[data-bayar]', b => { if (confirm('Transfer 8065 → 0244 done for ' + b.dataset.bayar + '?')) LI.buat(b, async () => { await labApi('invBayar', b.dataset.bayar, true); return b.dataset.bayar + ' is paid'; }); });
  on('[data-ingat]', b => LI.buat(b, async () => { const v = LI.d.list.find(x => x.no === b.dataset.ingat), t = 'Salam ' + v.dr + ', a gentle reminder for invoice ' + v.no + ' dated ' + labTk(v.t) + ', total ' + labRM(v.jum) + '. Please write ' + v.no + ' in the transfer reference. Thank you. Bobby Dental Lab'; await navigator.clipboard.writeText(t); await labApi('invIngat', v.no); return 'Reminder copied. Paste it in WhatsApp.'; }));
  on('[data-terus]', b => LI.buat(b, async () => { const r = await LabInv.janaTerus(); return r && r.inv.no + ' issued'; }));
  const c = LI.akar.querySelector('.li-c'); if (c) c.oninput = () => { LI.cari = c.value; const p = c.selectionStart; LI.lukis(); const n = LI.akar.querySelector('.li-c'); n.focus(); n.setSelectionRange(p, p); };
};
