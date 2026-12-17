// CS di phone: Daily Dashboard susunan kad. Laptop kekal guna cs/dashboard.js. Flow, status dan data sama.
const CP = {tab: {}, angka: false, nilai: false, sah: false}, csPhone = () => window.innerWidth <= 820;
const cpBtn = (c, at, t) => '<button class="cp-b ' + c + '" ' + at + '>' + t + '</button>';
function cpKad(k) {
  return '<section class="cp-k"><div class="cp-h"><div><b>' + esc(k.n) + '</b><span>' + esc(k.s) + '</span></div><i class="' + (k.c || '') + '">' + esc(k.tag) + '</i></div>' + (k.m ? '<div class="cp-m">' + k.m + '</div>' : '') + (k.b ? '<div class="cp-g">' + k.b + '</div>' : '') + '</section>';
}
const cpTag = x => newLeads().includes(x) ? {tag: 'Lead baru', c: 'go'} : isFta(x) ? {tag: 'FTA', c: 're'} : {tag: 'Leads', c: 'bl'};
const cpSub = x => [isFta(x) ? cleanSvc(x.interest) : x.interest, isFta(x) ? 'appt ' + fmt(x.apptOrig) : x.source, Number(x.revenue) ? RM(x.revenue).replace(' ', '\u00a0') : ''].filter(Boolean).join(' · ');
function cpLead(x, mod) {
  const n = days(x.next || S.today), baru = newLeads().includes(x), o = Object.assign({n: x.name || 'Tiada nama', s: cpSub(x)}, cpTag(x));
  if (mod === 'pagi') {
    const w = waLink(x), d = w || dmLink(x), l = w ? 'WhatsApp' : {'IG DM': 'DM Instagram', 'FB Messenger': 'Messenger', 'TikTok DM': 'DM TikTok'}[x.channel] || 'Buka';
    o.m = (baru ? '<span>Belum pernah contact</span>' : '<span' + (n > 0 ? ' class="late">Lewat ' + n + ' hari' : '>Hari ni') + '</span><span>No response ' + Number(x.nr || 0) + '/3</span>') + (isHot(x) || isFta(x) ? '' : '<span class="or">Belum ada no. telefon</span>');
    o.b = (d ? '<a class="cp-b wa" target="_blank" href="' + esc(d) + '" data-pw="' + x.id + '|' + (w ? 'WhatsApp' : esc(x.channel)) + '">' + l + '</a>' : '<span class="cp-x">Tiada contact</span>') + cpBtn('', 'data-ps="' + x.id + '"', 'Dah hantar');
  }
  if (mod === 'sent') { o.m = '<span class="ok">Dihantar oleh ' + esc(x.sentBy) + '</span>'; if (x.updOn === S.today) o.m += '<span>Respon dah direkod</span>'; else o.b = cpBtn('un', 'data-pu="' + x.id + '"', 'Undo'); }
  if (mod === 'wait') { o.m = '<span>Dihantar oleh ' + esc(x.sentBy) + '</span><span>No response ' + Number(x.nr || 0) + '/3</span>'; o.b = cpBtn('bk', 'data-rs="' + x.id + '"', 'Responsive') + cpBtn('', 'data-nr="' + x.id + '"', 'No response'); }
  if (mod === 'rec') { const nr = wasNR(x); o.m = '<span class="' + (nr ? '' : 'ok') + '">' + (nr ? 'No response ' + x.nr + '/3' : esc(x.lastRes || x.status)) + '</span>' + (x.status === 'Appointment Set' ? '<span>Appt ' + fmt(x.apptDate) + '</span>' : ''); if (nr) o.b = cpBtn('', 'data-rs="' + x.id + '"', 'Tukar ke Responsive'); }
  return cpKad(o);
}
function cpRem(r, siap) {
  const w = remLink(r), o = {n: r.name, s: cleanSvc(r.service) + ' · ' + fmtTime(r.time), tag: r.kType === 'Lead' ? 'Pesakit baru' : r.kStatus, c: r.kType === 'Lead' ? 'ye' : ''};
  if (r.remarks) o.m = '<span>' + esc(r.remarks) + '</span>';
  if (siap) { o.m = (o.m || '') + '<span class="ok">Dihantar oleh ' + esc(r.sentBy) + '</span>'; o.b = cpBtn('un', 'data-ru="' + esc(r.bref) + '"', 'Undo'); }
  else if (siap === false) o.b = (w ? '<a class="cp-b wa" target="_blank" href="' + esc(w) + '" data-rw="' + esc(r.bref) + '">WhatsApp</a>' : '<span class="cp-x">Tiada no. telefon</span>') + cpBtn('', 'data-rh="' + esc(r.bref) + '"', 'Dah hantar');
  return cpKad(o);
}
/** Kumpul reminder ikut Dr; pesakit baru dulu, kemudian ikut masa. */
function cpDr(l, siap) {
  const g = {}; l.forEach(r => { (g[r.doctor] = g[r.doctor] || []).push(r); });
  return Object.keys(g).sort((a, b) => g[b].length - g[a].length || a.localeCompare(b)).map(d => '<b class="cp-dr">' + esc(drName(d)) + ' · ' + g[d].length + '</b>' + g[d].sort((a, b) => (b.kType === 'Lead') - (a.kType === 'Lead') || String(a.time).localeCompare(String(b.time))).map(r => cpRem(r, siap)).join('')).join('');
}
function cpDash() {
  const nl = newLeads(), pend = nl.concat(contactList().filter(l => l.sentOn !== S.today && !nl.includes(l))), sent = sentToday(), wait = sent.filter(l => l.updOn !== S.today), recd = ALL().filter(l => l.updOn === S.today && l.sentOn === S.today);
  const R = (S.reminders || []).filter(r => r.date === tmrw() && !/cancel|no\s*show/i.test(r.kStatus)), conf = R.filter(r => /confirm/i.test(r.kStatus)), rp = R.filter(r => !conf.includes(r) && !r.sentOn), rs = R.filter(r => !conf.includes(r) && r.sentOn);
  const any = (S.reminders || []).some(r => r.date === tmrw()), sm = (S.fta || []).filter(x => x.status === 'Semak').length, tb = CP.tab[win] || 0;
  if (CP.nilai) pend.sort((a, b) => b.revenue - a.revenue);
  const seg = [['pagi', 'Pagi', pend.length ? pend.length + ' belum' : 'Siap'], ['petang', 'Petang', wait.length ? wait.length + ' tunggu' : 'Siap'], ['reminder', 'Reminder', rp.length ? rp.length + ' esok' : any ? 'Siap' : 'Tiada']];
  const T = {pagi: [['Belum hantar', pend.length], ['Dah hantar', sent.length]], petang: [['Tunggu respon', wait.length], ['Dah rekod', recd.length]], reminder: [['Belum hantar', rp.length], ['Dah hantar', rs.length]]}[win];
  const lepas = win !== 'reminder' && tb === 1, d = dashDate[win], past = lepas && d && d !== S.today;
  let isi = win === 'reminder' ? cpDr(tb ? rs : rp, !!tb) : past ? pastCard(win === 'pagi' ? 'Dah hantar' : 'Respon direkod', win === 'pagi' ? 'sent' : 'rec') : (win === 'pagi' ? (tb ? sent.map(x => cpLead(x, 'sent')) : pend.map(x => cpLead(x, 'pagi'))) : tb ? recd.map(x => cpLead(x, 'rec')) : wait.map(x => cpLead(x, 'wait'))).join('');
  if (!isi) isi = '<div class="empty">' + (tb ? 'Belum ada hari ni.' : win === 'reminder' && !any ? 'Tiada data untuk esok. Upload report Kumodent dulu.' : 'Semua dah siap.') + '</div>';
  const ck = (n, a, b) => '<div class="' + (n ? 'late' : 'ok') + '">' + (n ? n + ' ' + a : b) + '</div>', noTel = S.leads.filter(l => l.status === 'Engaging' && !isHot(l)).length;
  const appt = ALL().filter(l => l.status === 'Appointment Set' && l.updOn === S.today), sum = a => RM(a.reduce((n, l) => n + Number(l.revenue || 0), 0));
  $('main').innerHTML = '<div class="cp"><div class="cp-s">' + seg.map(z => '<button data-win="' + z[0] + '" aria-pressed="' + (win === z[0]) + '"><b>' + z[1] + '</b><span>' + z[2] + '</span></button>').join('') + '</div>' +
    (any ? '' : '<div class="cp-u"><span>Report Kumodent belum upload</span><button data-up="1">Upload</button></div>') + (sm ? '<div class="cp-u re"><span>' + sm + ' No Show perlu disemak</span><button data-goto="fta">Buka FTA</button></div>' : '') +
    '<div class="cp-t"><div>' + T.map((z, i) => '<button data-tb="' + i + '" aria-pressed="' + (tb === i) + '">' + z[0] + ' ' + z[1] + '</button>').join('') + '</div>' + (win === 'reminder' ? '' : cpBtn('bk', 'id="qa"', '+ Lead')) + '</div>' +
    (lepas && !past ? '<label class="cp-d">Tarikh <input type="date" id="dd" value="' + S.today + '" max="' + S.today + '"></label>' : '') + isi +
    (win === 'reminder' && conf.length ? '<button class="cp-l" data-sah="1">Dah confirm ' + conf.length + ' · ' + (CP.sah ? 'Sembunyi' : 'Tunjuk') + '</button>' + (CP.sah ? cpDr(conf, null) : '') : '') +
    (win === 'petang' ? '<section class="cp-k cp-c"><b>Checklist tutup hari</b>' + ck(wait.length, 'belum direkod respon', 'Semua respon dah direkod') + ck(pend.length, 'belum dihantar', 'Semua dah dihantar') + ck(rp.length, 'reminder esok belum dihantar', any ? 'Semua reminder dah dihantar' : 'Tiada reminder') + ck(noTel, 'lead belum ada no. telefon', 'Semua lead ada no. telefon') + '<div>Inbox FB, IG dan WhatsApp: ada chat baru yang belum didaftar?</div></section>' : '') +
    (win === 'reminder' ? '' : '<section class="cp-k cp-c"><button class="cp-a" data-ang="1" aria-expanded="' + CP.angka + '">Angka hari ni<span>' + (CP.angka ? 'Tutup' : 'Buka') + '</span></button>' + (CP.angka ? '<div><span>Dah dihantar</span><b>' + sent.length + '</b></div><div><span>Appointment Set</span><b>' + appt.length + ' · ' + sum(appt) + '</b></div><div><span>Nilai yang dah dihantar</span><b>' + sum(sent) + '</b></div><div><span>Nilai belum dihantar</span><b>' + sum(pend) + '</b></div><button class="cp-l" data-nil="1">' + (CP.nilai ? 'Susun ikut tarikh' : 'Susun ikut nilai tertinggi') + '</button>' : '') + '</section>') +
    (any ? '<button class="cp-l" data-up="1">Upload semula report Kumodent</button>' : '') + '</div>';
  cpBind();
}
function cpBind() {
  const on = (s, f) => document.querySelectorAll('#main ' + s).forEach(b => b.onclick = () => f(b)), R = id => (S.reminders || []).find(r => r.bref === id);
  on('[data-win]', b => { win = b.dataset.win; render(); }); on('[data-tb]', b => { CP.tab[win] = Number(b.dataset.tb); dashDate[win] = ''; render(); }); on('[data-up]', uploadModal); on('[data-goto]', b => { page = b.dataset.goto; render(); });
  on('[data-ang]', () => { CP.angka = !CP.angka; render(); }); on('[data-nil]', () => { CP.nilai = !CP.nilai; render(); }); on('[data-sah]', () => { CP.sah = !CP.sah; render(); }); if ($('qa')) $('qa').onclick = quickAdd; if ($('dd')) $('dd').onchange = e => { const v = e.target.value; dashDate[win] = v && v <= S.today ? v : ''; render(); };
  const hantar = (id, via) => { const x = rec(id); act('markSent', id, true, via || ''); csToast((x.name || 'Lead') + ' ditanda dah hantar', () => act('markSent', id, false, '')); };
  const rem = id => { act('markReminder', id, true); csToast(R(id).name + ': reminder ditanda', () => act('markReminder', id, false)); };
  on('[data-ps]', b => hantar(b.dataset.ps)); on('[data-pu]', b => act('markSent', b.dataset.pu, false, '')); on('[data-rh]', b => rem(b.dataset.rh)); on('[data-ru]', b => act('markReminder', b.dataset.ru, false));
  // Link WhatsApp / DM dibuka dulu oleh phone, tanda selepas tu.
  on('[data-pw]', b => setTimeout(() => hantar(...b.dataset.pw.split('|')), 0)); on('[data-rw]', b => setTimeout(() => rem(b.dataset.rw), 0));
  on('[data-nr]', b => noResp(b.dataset.nr)); on('[data-rs]', b => respModal(b.dataset.rs));
}
renderDashboard = (d0 => function () { if (csPhone()) cpDash(); else d0(); })(renderDashboard);
{ let l = csPhone(); window.addEventListener('resize', () => { if (csPhone() !== l) { l = csPhone(); render(); } }); }
