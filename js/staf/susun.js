// PROSmile Staf: PIC / Dr susun tugas — siapa kerja, duty, seksyen, rehat. Boleh ulang setiap minggu.
let PL = null;
V.susun = {async render(date) {
  const d = date || (PL && PL.date) || null;
  PL = await api('getPlan', d);
  PL.repeat = false;
  draw();
}};
function dayChips() {
  const t = HOME.date, out = [];
  for (let i = 0; i < 3; i++) {
    const d = new Date(t + 'T12:00:00'); d.setDate(d.getDate() + i);
    const y = d.toISOString().slice(0, 10);
    out.push('<button class="pill dk' + (y === PL.date ? ' on' : '') + '" onclick="V.susun.render(\'' + y + '\')">' + ['Hari ni', 'Esok', 'Lusa'][i] + ' · ' + Number(y.slice(8)) + '/' + Number(y.slice(5, 7)) + '</button>');
  }
  return out.join('');
}
function draw() {
  const opt = (list, v, blank) => (blank ? '<option value="">' + blank + '</option>' : '') + list.map(x => '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>').join('');
  const sek = PL.seksyen.map(x => x.k);
  page(bar('Susun tugas', PL.hari + ' ' + tarikh(PL.date) + (PL.custom ? ' · disusun ' + PL.oleh : ' · ikut susunan minggu biasa')) + '<div class="view">' +
    '<div class="pills">' + dayChips() + '</div>' +
    PL.rows.map((r, i) => '<div class="pl' + (r.status === 'RD' ? ' rd' : '') + '"><div class="top"><b>' + esc(r.nama) + '</b>' +
      '<div class="seg"><button class="' + (r.status === 'Kerja' ? 'on' : '') + '" onclick="plSet(' + i + ',\'status\',\'Kerja\')">Kerja</button><button class="' + (r.status === 'RD' ? 'on' : '') + '" onclick="plSet(' + i + ',\'status\',\'RD\')">RD</button></div></div>' +
      (r.status === 'Kerja' ? '<div class="sel"><select aria-label="Duty" onchange="plSet(' + i + ',\'duty\',this.value)">' + opt(PL.duties, r.duty, 'Duty') + '</select>' +
        '<select aria-label="Seksyen" onchange="plSet(' + i + ',\'seksyen\',this.value)">' + opt(sek, r.seksyen, 'Tiada seksyen') + '</select>' +
        '<select aria-label="Rehat" onchange="plSet(' + i + ',\'rehat\',this.value)">' + opt(PL.rehat, r.rehat, 'Rehat') + '</select></div>' +
        '<div class="small">' + esc(secText(r.seksyen)) + '</div>' : '') + '</div>').join('') +
    '<label class="card" style="flex-direction:row;align-items:center;cursor:pointer"><input type="checkbox" id="rep" style="width:22px;height:22px"' + (PL.repeat ? ' checked' : '') + ' onchange="PL.repeat=this.checked">' +
    '<span><b style="font-size:14px">Ulang setiap ' + esc(PL.hari) + '</b><br><span class="small">Jadi susunan biasa. PIC tak perlu susun lagi minggu depan.</span></span></label>' +
    '<button class="btn" onclick="plSave()">Simpan & maklumkan staf</button>' +
    '<button class="btn ghost" onclick="secEdit()">Ubah isi seksyen (A, B, C…)</button></div>');
}
function secText(k) { const s = PL.seksyen.find(x => x.k === k); return s ? 'Resp: ' + s.r + ' · Clean: ' + s.c : ''; }
function plSet(i, k, v) { PL.rows[i][k] = v; draw(); }
async function plSave() {
  const miss = PL.rows.filter(r => r.status === 'Kerja' && !r.duty);
  if (miss.length && !confirm(miss.map(r => r.nama).join(', ') + ' belum ada duty. Simpan juga?')) return;
  const rep = PL.repeat;
  PL = await api('savePlan', PL.date, PL.rows, rep);
  if (Sess.get().sids.pusat) psApi('pusat', 'rosterSegar', []).catch(() => {});   // kalendar klinik nampak perubahan terus
  PL.repeat = false;
  if (PL.date === HOME.date) await loadHome();
  toast('Disimpan' + (rep ? ' & diulang setiap minggu' : '') + '. Staf dimaklumkan.');
  draw();
}

// ---------- Ubah isi seksyen ----------
function secEdit() {
  page(bar('Isi seksyen', 'Responsibility + Cleaning untuk setiap seksyen') + '<div class="view">' +
    PL.seksyen.map((s, i) => '<div class="card"><label class="lb">Nama seksyen</label><input class="in" id="sk' + i + '" value="' + esc(s.k) + '">' +
      '<label class="lb">Responsibility</label><input class="in" id="sr' + i + '" value="' + esc(s.r) + '">' +
      '<label class="lb">Cleaning</label><input class="in" id="sc' + i + '" value="' + esc(s.c) + '"></div>').join('') +
    '<button class="btn ghost" onclick="secAdd()">+ Tambah seksyen</button><button class="btn" onclick="secSave()">Simpan seksyen</button>' +
    '<div class="small">Kosongkan nama seksyen untuk buang. Guna "-" jika tiada tugas.</div></div>');
}
function secRead() { return PL.seksyen.map((s, i) => ({k: $('sk' + i).value.trim(), r: $('sr' + i).value.trim(), c: $('sc' + i).value.trim()})); }
function secAdd() { PL.seksyen = secRead(); PL.seksyen.push({k: '', r: '', c: ''}); secEdit(); }
async function secSave() { PL.seksyen = await api('saveSeksyen', secRead()); toast('Seksyen disimpan'); draw(); }
