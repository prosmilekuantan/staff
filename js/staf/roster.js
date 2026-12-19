// PROSmile Staf: Roster — siapa kerja / tak kerja ikut hari, tukar off day, pintu ke Cuti & RL.
let RS = null, rsSel = 0;
const HR3 = {Isnin: 'ISN', Selasa: 'SEL', Rabu: 'RAB', Khamis: 'KHA', Jumaat: 'JUM', Sabtu: 'SAB', Ahad: 'AHD'};
V.roster = {tab: 'roster', async render(from) {
  if (!from) { from = sessionStorage.getItem('psRsMula') || ''; sessionStorage.removeItem('psRsMula'); }   // dari Updates "Roster Minggu N"
  RS = await api('getRoster', from || (RS && RS.mon) || '');
  const i = RS.days.findIndex(d => d.date === RS.today);
  rsSel = from ? 0 : (i >= 0 ? i : 0);
  rsDraw();
}};
function rsWeek(n) { const d = new Date(RS.mon + 'T12:00:00'); d.setDate(d.getDate() + n * 7); V.roster.render(d.toISOString().slice(0, 10)); }
function dm(ymd) { return Number(ymd.slice(8)) + '/' + Number(ymd.slice(5, 7)); }
function rsDraw() {
  const d = RS.days[rsSel], staf = HOME.me.peranan === 'Staf', last = RS.days[6].date;
  const col = (t, list, off) => '<div style="flex:1;min-width:0"><div class="small" style="font-weight:800;margin-bottom:6px">' + t + ' · ' + list.length + '</div>' +
    list.map(w => '<div class="item" style="padding:9px 10px;margin-bottom:6px;' + (w.me ? 'box-shadow:inset 3px 0 0 #d4af37' : '') + '"><span style="flex:1"><b>' + esc(w.n) + '</b>' +
      '<span class="small" style="color:' + (off ? '#b42318' : '#555') + '">' + esc(w.d) + '</span></span></div>').join('') + '</div>';
  const inc = RS.swaps.filter(s => !s.saya && s.st === 'Menunggu rakan'), mine = RS.swaps.filter(s => s.saya || s.st !== 'Menunggu rakan');
  page('<div class="bar"><div style="padding-left:8px;flex:1"><b>Roster</b><small>Minggu ' + dm(RS.mon) + ' – ' + dm(last) + '</small></div>' +
    '<button class="lnk" style="color:#d4af37;padding-right:8px" onclick="go(\'kalendar\')">Kalendar klinik ›</button></div><div class="view">' +
    '<div class="row"><button class="pill" onclick="rsWeek(-1)">‹</button><span class="small" style="flex:1;text-align:center">' + (staf ? '<b style="color:#b42318">OFF</b> = off day saya' : '') + '</span><button class="pill" onclick="rsWeek(1)">›</button></div>' +
    '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px">' + RS.days.map((x, i) =>
      '<button onclick="rsSel=' + i + ';rsDraw()" style="border:0;border-radius:12px;padding:8px 0;cursor:pointer;background:' + (i === rsSel ? '#111' : x.date === RS.today ? '#fff8e1' : '#fff') + ';color:' + (i === rsSel ? '#fff' : '#111') + '">' +
      '<div style="font-size:10px;font-weight:700">' + HR3[x.hari] + '</div><div style="font-size:17px;font-weight:800">' + Number(x.date.slice(8)) + '</div>' +
      '<div style="font-size:9px;font-weight:800;height:11px;color:' + (i === rsSel ? '#d4af37' : '#b42318') + '">' + (x.ph ? '●' : x.myOff ? 'OFF' : '') + '</div></button>').join('') + '</div>' +
    '<div style="text-align:center;font-weight:800;font-size:16px;margin-top:4px">' + esc(d.hari + ' ' + dm(d.date)) + (d.ph ? '<div class="chip red" style="display:inline-block;margin:4px 0 0 0">' + esc(d.ph) + '</div>' : '') + '</div>' +
    '<div class="row" style="align-items:flex-start;gap:10px">' + col('BEKERJA', d.kerja) + col('TAK BEKERJA', d.off, true) + '</div>' +
    (staf ? '<div class="g3"><button class="tile w" style="border-width:1px;cursor:pointer" onclick="go(\'tukar\')"><b>Tukar off day</b><span>Suka sama suka</span></button>' +
      '<button class="tile w" style="border-width:1px;cursor:pointer" onclick="go(\'cuti\')"><b>Mohon cuti</b><span>AL · MC · Ihsan</span></button>' +
      '<button class="tile w" style="border-width:1px;cursor:pointer" onclick="go(\'rl\')"><b>Claim RL</b><span>' + (RS.rl ? RS.rl + ' boleh dituntut' : 'Tiada') + '</span></button></div>' : '') +
    inc.map(s => '<div class="card" style="border:2px solid #d4af37"><h3>' + esc(s.dari) + ' minta tukar off day</h3>' +
      '<div class="muted">Anda off <b>' + esc(dm(s.b)) + '</b> → kerja. ' + esc(s.dari) + ' off <b>' + esc(dm(s.a)) + '</b> → anda off.</div>' +
      '<div class="g2"><button class="btn" onclick="tkReply(\'' + s.id + '\',true)">Setuju</button><button class="btn ghost" onclick="tkReply(\'' + s.id + '\',false)">Tolak</button></div></div>').join('') +
    (mine.length ? '<div class="small" style="font-weight:700;margin-top:6px">TUKAR OFF DAY (14 HARI)</div>' + mine.map(s => '<div class="item"><span style="flex:1"><b>' + esc(s.dari) + ' ' + esc(dm(s.a)) + ' ⇄ ' + esc(s.dengan) + ' ' + esc(dm(s.b)) + '</b>' +
      '<span class="small">' + (s.setuju ? esc(s.dengan) + ' setuju ' + esc(s.setuju.slice(11)) : '') + '</span></span><span class="chip ' + (s.st === 'Lulus' ? 'ok' : /Tolak|Ditolak/.test(s.st) ? 'red' : '') + '">' + esc(s.st) + '</span></div>').join('') : '') +
    '</div>');
}
async function tkReply(id, ok) { RS.swaps = await api('balasTukar', id, ok); toast(ok ? 'Setuju. Menunggu Dr luluskan.' : 'Ditolak'); rsDraw(); }

// ---------- Minta tukar off day ----------
let TK = null, tkA = -1, tkP = -1;
V.tukar = {async render() { TK = await api('tukarOptions'); tkA = TK.length ? 0 : -1; tkP = -1; tkDraw(); }};
function tkDraw() {
  if (!TK.length) { page(bar('Tukar off day') + '<div class="view"><div class="empty">Tiada pilihan tukar dalam 3 minggu akan datang.<br>Perlu rakan yang kerja pada off day anda dan off pada hari anda kerja.</div></div>'); return; }
  const o = TK[tkA];
  page(bar('Minta tukar off day', 'Rakan setuju → Dr luluskan → roster berubah sendiri') + '<div class="view">' +
    '<label class="lb">Off day saya</label><div class="pills">' + TK.map((x, i) => '<button class="pill dk' + (i === tkA ? ' on' : '') + '" onclick="tkA=' + i + ';tkP=-1;tkDraw()">' + esc(x.ha.slice(0, 3) + ' ' + dm(x.a)) + '</button>').join('') + '</div>' +
    '<label class="lb">Tukar dengan</label>' + o.pairs.map((p, i) => '<button class="tick" style="background:#fff;border:2px solid ' + (i === tkP ? '#111' : '#fff') + '" onclick="tkP=' + i + ';tkDraw()"><span class="bx" style="border-radius:99px;background:' + (i === tkP ? '#d4af37' : '#fff') + '"></span>' +
      '<span><span class="v">' + esc(p.nama) + '</span><br><span class="small">' + esc(p.nama) + ' off ' + esc(p.hb + ' ' + dm(p.b)) + ' → anda kerja hari itu</span></span></button>').join('') +
    '<button class="btn" ' + (tkP < 0 ? 'disabled' : '') + ' onclick="tkSend()">Hantar kepada ' + (tkP < 0 ? 'rakan' : esc(o.pairs[tkP].nama)) + '</button></div>');
}
async function tkSend() {
  const o = TK[tkA], p = o.pairs[tkP];
  await api('mintaTukar', o.a, p.email, p.b);
  toast('Dihantar kepada ' + p.nama); RS = null; location.replace('#roster');
}
