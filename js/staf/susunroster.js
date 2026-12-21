// PROSmile: Susun roster (owner dan Manager). Corak mingguan asal setiap orang + Setting roster.
// Huruf dalam kotak = tempat kerja (C Counter, S1/S2 Surgery, L Lab, M Manager). Biru = kerja bukan di tempat asal.
// Tekan kotak → ubah. Berkuat kuasa mulai hari tu yang akan datang; minggu sebelumnya kekal.
let CR = null, crE = null, crW = null;   // crW = ubah seminggu satu orang   // crE = kotak sedang diubah {e, i, k, t, mula, tamat}
const CR_KUMP = [['COUNTER', o => o.win !== 'dr' && o.asal === 'C'], ['DOKTOR', o => o.win === 'dr'], ['SURGERY (STAF)', o => o.win !== 'dr' && /^S/.test(o.asal)], ['LAB', o => o.win !== 'dr' && o.asal === 'L'], ['MANAGER', o => o.asal === 'M']];
let TB = null;   // status terbit roster
V.corak = {tab: 'roster', async render() { [CR, TB] = await Promise.all([psApi('pusat', 'rosterCorak', []), psApi('pusat', 'rosterTerbitInfo', [])]); crE = null; crDraw(); }};
function crDraw() {
  if (location.hash.slice(1).split('/')[0] !== 'corak') return;
  const hd = '<tr><th>Nama</th>' + CR.hari.map(h => '<th>' + h.slice(0, 3) + '</th>').join('') + '</tr>', guna = {};
  const kump = CR_KUMP.map(([t, f]) => { const L = CR.baris.filter(o => !guna[o.e] && f(o)); L.forEach(o => guna[o.e] = 1); return [t, L]; });
  const lain = CR.baris.filter(o => !guna[o.e]); if (lain.length) kump.push(['LAIN-LAIN', lain]);
  const jadual = kump.filter(k => k[1].length).map(([t, L]) => '<h4>' + t + '</h4><table>' + hd + L.map(o => '<tr><td class="nm"><button class="crn" data-cw="' + esc(o.e) + '">' + esc(o.n) + '<small>' + esc(String(o.masa).replace('-', '–')) + ' · Ubah seminggu ›</small></button></td>' +
    o.hari.map((x, i) => '<td><button data-ce="' + esc(o.e) + '" data-ci="' + i + '" class="' + (x.k ? (x.t !== o.asal && !(o.win === 'dr') ? 'lain' : '') : 'rd') + (crE && crE.e === o.e && crE.i === i ? ' on' : '') + '">' + (x.k ? esc(x.t || '?') : (o.win === 'dr' ? '–' : 'RD')) + '</button></td>').join('') + '</tr>').join('') + '</table>').join('');
  const S = CR.set;
  page(bar('Corak asal & setting', 'Owner dan Manager sahaja') + '<div class="view kal"><div class="card"><div class="small">Corak mingguan asal. Tekan nama untuk ubah seminggu sekali gus. Tekan kotak untuk ubah satu hari dalam corak.<br>Nak ubah tarikh tertentu sahaja? Buka <a href="#kalendar">Kalendar & roster</a> → tekan tarikh.</div><div class="small">Untuk ubah satu hari sahaja (cth. cuti, ganti), guna Kalendar klinik › tekan tarikh › Ubah jadual staf hari ni.</div></div>' +
    tbHtml() + (crW ? crMinggu() : crE ? crEdit() : '') + '<div class="card cr">' + jadual + '<div class="small" style="margin-top:8px">Biru = kerja bukan di tempat asal. – = Dr tak bertugas.</div></div>' +
    '<div class="card crs ub"><h3>Setting roster</h3>' +
    '<div class="row2"><span>Masa kerja asal</span><input class="in" id="sMA" value="' + esc(S.MASA_ASAL) + '" placeholder="9.45-6.45"></div>' +
    '<div class="row2"><span>Petang mula jam</span><input class="in" id="sPM" value="' + esc(S.PETANG_MULA) + '" placeholder="2.00"></div>' +
    '<div class="row2"><span>Counter minimum pagi</span><input class="in" id="sCP" type="number" min="0" value="' + esc(S.MIN_COUNTER_PAGI) + '"></div>' +
    '<div class="row2"><span>Counter minimum petang</span><input class="in" id="sCT" type="number" min="0" value="' + esc(S.MIN_COUNTER_PETANG) + '"></div>' +
    '<div class="row2"><span>Lab minimum</span><input class="in" id="sLM" type="number" min="0" value="' + esc(S.MIN_LAB) + '"></div>' +
    '<div class="row2"><span>Lab tutup hari</span><input class="in" id="sLT" value="' + esc(S.LAB_TUTUP) + '" placeholder="Jumaat"></div>' +
    '<div class="row2"><span>Surgery</span><input class="in" id="sSG" value="' + esc(S.SURGERY) + '" placeholder="S1, S2, S3"></div>' +
    '<div class="small">Surgery perlu 1 staf untuk setiap Dr yang bertugas. Clock out lepas masa tamat dikira OT.</div><button class="btn gold" data-cs="1" style="margin-top:10px">Simpan setting</button></div></div>');
  const on = (s, f) => document.querySelectorAll('.view ' + s).forEach(b => b.onclick = () => f(b));
  on('[data-ce]', b => { const o = CR.baris.find(z => z.e === b.dataset.ce), i = Number(b.dataset.ci), x = o.hari[i], m = String(x.masa || o.masa).split('-'); crW = null; crE = {e: o.e, n: o.n, win: o.win, i: i, k: x.k ? 1 : 0, t: x.t || o.asal, mula: m[0] || '', tamat: m[1] || '', asal: o.asal}; crDraw(); window.scrollTo(0, 0); });
  on('[data-cs]', async () => { const v = id => $(id).value.trim(); try { CR = await psApi('pusat', 'rosterSetting', [{MASA_ASAL: v('sMA'), PETANG_MULA: v('sPM'), MIN_COUNTER_PAGI: Number(v('sCP')), MIN_COUNTER_PETANG: Number(v('sCT')), MIN_LAB: Number(v('sLM')), LAB_TUTUP: v('sLT'), SURGERY: v('sSG')}]); toast('Setting disimpan'); crDraw(); } catch (e) { toast(e.message, true); } });
  on('[data-tb]', async b => {
    if (!confirm('Terbit roster sampai ' + b.dataset.tl + '? Semua staf dan Dr dapat Updates jadual mereka.')) return;
    $('busy').classList.add('on'); try { TB = await psApi('pusat', 'rosterTerbit', [b.dataset.tb]); toast('Roster diterbitkan. Semua orang dapat Updates.'); crDraw(); } catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  });
  on('[data-cw]', b => { crBukaMinggu(b.dataset.cw); });
  if (crW) crMingguPasang(on);
  if (crE) crPasang(on);
}
function crEdit() {
  const E = crE, hari = CR.hari[E.i], tp = ['C'].concat(CR.surg, ['L', 'M']).filter(t => E.win === 'dr' ? /^S/.test(t) : true), nm = {C: 'Counter', L: 'Lab', M: 'Manager'};
  return '<div class="card ub"><h3>' + esc(E.n) + ' · setiap ' + esc(hari) + '</h3>' +
    '<div class="lb2">STATUS</div><div class="pills"><button class="pill' + (E.k ? ' on' : '') + '" data-ck="1">Kerja</button><button class="pill' + (E.k ? '' : ' on') + '" data-ck="0">RD</button></div>' +
    (E.k ? '<div class="lb2">TEMPAT</div><div class="pills">' + tp.map(t => '<button class="pill' + (E.t === t ? ' on' : '') + '" data-ct="' + t + '">' + (nm[t] || 'Surgery ' + t.slice(1)) + '</button>').join('') + '</div>' +
      '<div class="lb2">MASA</div><div class="jm"><label class="lb">Mula<input class="in" id="cM" inputmode="decimal" value="' + esc(E.mula) + '"></label><label class="lb">Tamat<input class="in" id="cT" inputmode="decimal" value="' + esc(E.tamat) + '"></label></div>' : '') +
    '<div class="small">Berkuat kuasa ' + esc(hari) + ' yang akan datang dan seterusnya. Tarikh yang dah diubah satu hari kekal.</div>' +
    '<div class="ka" style="margin-top:12px"><button class="btn ghost" data-cx="1">Batal</button><button class="btn gold" data-cv="1">Simpan</button></div></div>';
}
function crPasang(on) {
  const baca = () => { if ($('cM')) { crE.mula = $('cM').value.trim(); crE.tamat = $('cT').value.trim(); } };
  on('[data-ck]', b => { baca(); crE.k = Number(b.dataset.ck); crDraw(); });
  on('[data-ct]', b => { baca(); crE.t = b.dataset.ct; crDraw(); });
  on('[data-cx]', () => { crE = null; crDraw(); });
  on('[data-cv]', async () => {
    baca(); $('busy').classList.add('on');
    try { CR = await psApi('pusat', 'rosterCorakSimpan', [{hari: CR.hari[crE.i], email: crE.e, kerja: !!crE.k, tempat: crE.t, masa: crE.mula && crE.tamat ? crE.mula + '-' + crE.tamat : ''}]); crE = null; toast('Corak disimpan'); crDraw(); }
    catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  });
}

/** Kad Terbit roster: minggu ni hingga minggu ke-4. Sasaran = minggu ke-3. */
function tbHtml() {
  if (!TB) return '';
  const blm = TB.list.filter(w => !w.terbit), sas = TB.list[3];
  return '<div class="card tb"><h3>Terbit roster</h3><div class="small">Susun dan terbit 3 minggu ke depan. Peringatan keluar dalam Pending mulai Jumaat.</div>' +
    TB.list.map(w => '<div class="twk' + (w.isnin === sas.isnin ? ' sas' : '') + '"><b>' + esc(w.label) + '</b><span class="' + (w.terbit ? 'ya">Terbit' : 'blm">Draf') + '</span></div>').join('') +
    (blm.length && blm[0].isnin <= sas.isnin ? '<button class="btn gold" style="margin-top:10px" data-tb="' + esc(sas.isnin) + '" data-tl="' + esc(sas.label) + '">Terbit sampai ' + esc(sas.label) + '</button>' : '') +
    (blm.length && blm[0].isnin > sas.isnin ? '<button class="btn ghost" style="margin-top:10px" data-tb="' + esc(blm[0].isnin) + '" data-tl="' + esc(blm[0].label) + '">Terbit awal ' + esc(blm[0].label) + '</button>' : '') +
    '<div class="small" style="margin-top:6px">Semak dulu dalam Kalendar klinik. Lepas terbit, semua orang dapat Updates jadual mereka.</div></div>';
}

/** Ubah seminggu satu orang: 7 hari, Kerja / RD, tempat, masa. Satu Simpan untuk semua. */
function crBukaMinggu(e) {
  const o = CR.baris.find(z => z.e === e); crE = null;
  crW = {e: o.e, n: o.n, win: o.win, hari: o.hari.map((x, i) => { const m = String(x.masa || o.masa).split('-'); return {h: CR.hari[i], k: x.k ? 1 : 0, t: x.t || o.asal, mula: m[0] || '', tamat: m[1] || ''}; })};
  crDraw(); window.scrollTo(0, 0);
}
function crMinggu() {
  const W = crW, tp = ['C'].concat(CR.surg, ['L', 'M']).filter(t => W.win === 'dr' ? /^S/.test(t) : true), nm = {C: 'Counter', L: 'Lab', M: 'Manager'};
  return '<div class="card ub crw"><h3>' + esc(W.n) + ' · seminggu</h3><div class="small">Berkuat kuasa setiap hari tu yang akan datang. Tarikh yang dah diubah satu hari ikut sekali.</div>' +
    W.hari.map((x, i) => '<div class="cwr"><b>' + esc(x.h.slice(0, 3)) + '</b><div class="cwk"><button class="pill' + (x.k ? ' on' : '') + '" data-wk="' + i + '" data-v="1">Kerja</button><button class="pill' + (x.k ? '' : ' on') + '" data-wk="' + i + '" data-v="0">RD</button></div>' +
      (x.k ? '<select class="in" data-wt="' + i + '">' + tp.map(t => '<option value="' + t + '"' + (x.t === t ? ' selected' : '') + '>' + (nm[t] || 'Surgery ' + t.slice(1)) + '</option>').join('') + '</select>' +
        '<div class="cwm"><input class="in" data-wm="' + i + '" inputmode="decimal" value="' + esc(x.mula) + '" aria-label="Mula"><span>–</span><input class="in" data-wa="' + i + '" inputmode="decimal" value="' + esc(x.tamat) + '" aria-label="Tamat"></div>' : '<span class="small cwrd">Off</span>') + '</div>').join('') +
    '<div class="ka" style="margin-top:12px"><button class="btn ghost" data-wx="1">Batal</button><button class="btn gold" data-wv="1">Simpan seminggu</button></div></div>';
}
function crMingguPasang(on) {
  const baca = () => crW.hari.forEach((x, i) => { const t = document.querySelector('[data-wt="' + i + '"]'), m = document.querySelector('[data-wm="' + i + '"]'), a = document.querySelector('[data-wa="' + i + '"]'); if (t) x.t = t.value; if (m) x.mula = m.value.trim(); if (a) x.tamat = a.value.trim(); });
  on('[data-wk]', b => { baca(); crW.hari[Number(b.dataset.wk)].k = Number(b.dataset.v); crDraw(); });
  on('[data-wx]', () => { crW = null; crDraw(); });
  on('[data-wv]', async () => {
    baca(); $('busy').classList.add('on');
    try { CR = await psApi('pusat', 'rosterCorakMinggu', [{email: crW.e, hari: crW.hari.map(x => ({hari: x.h, kerja: !!x.k, tempat: x.t, masa: x.mula && x.tamat ? x.mula + '-' + x.tamat : ''}))}]); toast(crW.n + ': seminggu disimpan'); crW = null; crDraw(); }
    catch (e) { toast(e.message, true); } finally { $('busy').classList.remove('on'); }
  });
}
