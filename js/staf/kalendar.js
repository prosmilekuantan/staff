// PROSmile Staf: Kalendar klinik — cuti umum, tutup, CDO, mesyuarat, hari jadi (Dr isi dalam tab Kalendar).
let KL = null, klSel = '';
const KCOL = {'Cuti umum wajib': '#b42318', 'Cuti umum': '#b42318', 'Klinik tutup': '#b42318', CDO: '#d4af37', Mesyuarat: '#1d4580', 'Hari jadi': '#18794e'};
V.kalendar = {async render(ym) {
  KL = await api('getKalendar', ym || (KL && KL.ym) || '');
  klSel = KL.ym === HOME.date.slice(0, 7) ? HOME.date : KL.ym + '-01';
  klDraw();
}};
function klMove(n) { const d = new Date(KL.ym + '-15T12:00:00'); d.setMonth(d.getMonth() + n); V.kalendar.render(d.toISOString().slice(0, 7)); }
function klDraw() {
  const y = Number(KL.ym.slice(0, 4)), mo = Number(KL.ym.slice(5)), first = (new Date(y, mo - 1, 1).getDay() + 6) % 7, n = new Date(y, mo, 0).getDate();
  const cells = [];
  for (let i = 0; i < first; i++) cells.push('<span></span>');
  for (let d = 1; d <= n; d++) {
    const ymd = KL.ym + '-' + String(d).padStart(2, '0'), ev = KL.ev.find(e => e.d === ymd), on = ymd === klSel;
    cells.push('<button onclick="klSel=\'' + ymd + '\';klDraw()" style="border:0;border-radius:10px;padding:8px 0;cursor:pointer;font-weight:700;background:' + (on ? '#111' : ymd === HOME.date ? '#fff8e1' : '#fff') + ';color:' + (on ? '#fff' : '#111') + '">' + d +
      '<div style="height:6px;display:flex;justify-content:center"><i style="width:6px;height:6px;border-radius:9px;background:' + (ev ? KCOL[ev.j] || '#555' : 'transparent') + '"></i></div></button>');
  }
  const evs = KL.ev.filter(e => e.d === klSel);
  page(bar('Kalendar klinik') + '<div class="view"><div class="row"><button class="pill" onclick="klMove(-1)">‹</button><b style="flex:1;text-align:center">' + BULAN[mo - 1] + ' ' + y + '</b><button class="pill" onclick="klMove(1)">›</button></div>' +
    '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center">' + ['ISN', 'SEL', 'RAB', 'KHA', 'JUM', 'SAB', 'AHD'].map(h => '<span class="small" style="font-weight:700">' + h + '</span>').join('') + cells.join('') + '</div>' +
    '<div class="card"><h3>' + esc(tarikh(klSel)) + '</h3>' + (evs.length ? evs.map(e => '<div class="row"><i style="width:10px;height:10px;border-radius:9px;background:' + (KCOL[e.j] || '#555') + '"></i><span>' + esc(e.t) + ' <span class="small">· ' + esc(e.j) + '</span></span></div>').join('') : '<div class="muted">Tiada acara</div>') + '</div>' +
    '<div class="small" style="font-weight:700">SEMUA ACARA ' + BULAN[mo - 1].toUpperCase() + '</div>' +
    (KL.ev.length ? KL.ev.map(e => '<div class="item" style="padding:9px 12px"><span class="ic" style="background:' + (KCOL[e.j] || '#555') + ';color:#fff;width:40px;height:40px;border-radius:10px;font-size:13px">' + Number(e.d.slice(8)) + '</span><span style="flex:1"><b>' + esc(e.t) + '</b><span class="small">' + esc(e.j) + '</span></span></div>').join('') : '<div class="empty">Tiada acara bulan ini</div>') + '</div>');
}
