// Lab app · sambung window mockup (dr.js / staf.js) ke Pusat, atau Practice mode (data contoh dalam phone ni sahaja).
const LAB = { me: null, latih: false, win: '', awal: null };
const labLS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
// labApi, labLatihOn: js/lab/api-lab.js. Practice mode = kod server Pusat Lab sebenar atas data contoh, jadi semua window bersambung.
const LAB_ST_DR = { in: 0, prod: 1, qc: 2, out: 2, shipped: 3, received: 4 };
const labTkhP = d => { if (!d || !/^\d{4}-\d\d-\d\d/.test(d)) return d || ''; const x = new Date(d.slice(0, 10) + 'T12:00:00Z'); return x.getUTCDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][x.getUTCMonth()]; };
// rekod server (format window staf) → format window Dr
const labKeDr = c => Object.assign({}, c, { sum: (c.dept ? c.dept + ' · ' : '') + c.sum, st: LAB_ST_DR[c.st] !== undefined ? LAB_ST_DR[c.st] : 0, sg: c.st === 'prod' ? (c.aligner ? 1 : (c.sg || 0) + 1) : c.sg, tkh: c.tkh ? labTkhP(c.tkh) : c.tkh, _c: c });
// kes baru dari borang Dr → rekod server
function labDariDr(x) {
  const F = x.f || {}, dept = F.dept || String(x.sum || '').split(' · ')[0];
  return { kodSementara: x.kod, p: x.p, i: x.i, dept, sum: String(x.sum || '').split(' · ').slice(1).join(' · '), rm: x.rm, due: labTkhP(x.due), dueISO: x.due, urg: !!x.urg, pct: x.pct || 0,
    sub: F.sub === 'model' && !(dept === 'Ortho' && F.or && F.or.svc === 'Replace tray') ? 'model' : 'cloud', file: F.sub !== 'model' || dept === 'Ortho' && F.or && F.or.svc === 'Replace tray', redo: F.redo || '', f: Object.assign({}, F, { mdl: (LAB.set || {}).mdlV >= 3 ? 2 : (LAB.set || {}).mdlPenuh !== undefined ? 1 : undefined }, F.or ? { or: Object.assign({}, F.or, { foto: undefined, fid: undefined }) } : {}),
    foto: F.dept === 'Ortho' && F.or ? FOTO.susun.filter(s => (F.or.foto || {})[s]).filter(s => F.or.foto[s].t).map(s => ({ s: s, t: F.or.foto[s].t, k: F.or.foto[s].k })) : undefined,
    aligner: false };
}
const labNama = () => (LAB.me && LAB.me.nama) || 'Practice';
const labPendek = () => labNama().replace(/^(dr\.?\s+)/i, 'Dr ').split(' ').slice(0, 2).join(' ');

function labLive(Base, jenis) {
  return class extends Base {
    constructor(p) {
      super(p);
      this.isOwner = !!(LAB.me && LAB.me.owner);
      this.state = Object.assign({}, this.state, { kes: [], shp: [] }); if (LAB.awal) this._terima(LAB.awal, true);
      if (jenis === 'dr') { const dr = labLS('psLabDraf'); if (dr) this.state.drafts = dr; }
    }
    siapa() { return labPendek(); }
    // ---------- Dr: had hutang, lab tutup, klinik luar, dan data sebenar (bukan contoh) ----------
    get luarTetap() { return jenis === 'dr' && !!(LAB.me && LAB.me.luar); }
    get klinikSaya() { return (LAB.me && LAB.me.klinik) || ''; }
    get klinikL() { return LAB.klinikL || []; }
    namaDr() { return labNama() + (this.luarTetap ? ' (' + this.klinikSaya + ')' : ' (PROSmile Kuantan)'); }
    /** Sekat atau amaran sebelum borang diisi. Server semak sekali lagi masa hantar. */
    halang(F) {
      const st = F.asal === 'luar' && !this.luarTetap ? (LAB.stK || {})[(F.klinik || '').trim().toLowerCase()] : LAB.hantar; if (!st || !st.teks) return null;
      const tahan = st.st === 'tutup' || (st.st === 'tahan' && !F.redo); return { tahan, teks: st.teks, pendek: st.st === 'tutup' ? 'New cases are closed right now' : 'New cases are on hold. Pay in More › Invoices' };
    }
    async pilihAsal(a) { if (a !== 'luar' || !LabInv.ada() || LAB.klinikL) return; try { LAB.klinikL = (await labApi('klienPilih')).klinik; this.setState({}); } catch (e) { LAB.klinikL = []; } }
    async semakKlinik(n) { try { const r = await labApi('klienPilih', n); (LAB.stK = LAB.stK || {})[n.trim().toLowerCase()] = r.status; this.setState({}); } catch (e) {} }
    masaSt(k, j) { const c = k._c || k, N = [['in'], ['prod'], ['qc', 'out'], ['shipped'], ['received']][j] || [], x = (c.jejak || []).filter(y => N.indexOf(y[0]) >= 0).pop(); return x ? labTk(x[1]) + ', ' + String(x[1]).slice(11, 16) : ''; }
    /** Kes aligner Dr ni yang boleh dihantar refinement. Nama pesakit dalam borang didahulukan. */
    alnRef(nama) { const q = String(nama || '').trim().toLowerCase(), L = (this.state.kes || []).map(k => k._c || k).filter(k => k.plan && (k.aligner || k.plan.st === 'stl') && !(k.tamat && k.tamat.kod)), P = q ? L.filter(k => k.p.toLowerCase() === q) : []; return (P.length ? P : L).map(k => k.kod + ' · ' + k.p); }
    /** Kes aligner yang set-nya dah dihantar kepada Dr: untuk minta tray ganti. */
    alnTray(nama) { const q = String(nama || '').trim().toLowerCase(), L = (this.state.kes || []).map(k => k._c || k).filter(k => k.aligner && k.plan && k.aln && k.aln.sampai), P = q ? L.filter(k => k.p.toLowerCase() === q) : []; return (P.length ? P : L).map(k => ({ kod: k.kod, p: k.p, U: Math.min(k.aln.sampai, Number(k.plan.U) || 0), L: Math.min(k.aln.sampai, Number(k.plan.L) || 0) })); }
    /** Percuma kalau tray dari batch terakhir dan dilaporkan dalam 3 hari selepas terima. */
    trayPercuma(ref, tr) { const k = (this.state.kes || []).map(x => x._c || x).find(x => x.kod === String(ref || '').split(' ')[0]); if (!k || !k.tTerima || k.st !== 'received') return false; const d = (new Date(new Date(Date.now() + 288e5).toISOString().slice(0, 10)) - new Date(String(k.tTerima).slice(0, 10))) / 864e5; return d <= 3 && tr.every(t => Number(t.slice(1)) >= (Number(k.setDari) || 1)); }
    /** Dari Patient tracking: terus ke pilih tray. Tiada model atau scan diperlukan. */
    tray(k) { const f = this.kosong(); Object.assign(f, { asal: k.dal === false ? 'luar' : 'prosmile', klinik: k.dal === false ? k.klinik : '', pN: k.p, pI: k.i || '', step: 3, max: 3, sub: 'cloud', dept: 'Ortho' }); f.or = Object.assign({}, f.or, { kat: 'Aligner', svc: 'Replace tray', ref: k.kod + ' · ' + k.p }); this.setState({ tab: 'hantar', buka: '', f }); this.say('Tap the trays to make again'); }
    /** Dari Patient tracking: buka borang Refinement yang dah siap diisi pesakit dan kes asal. */
    refine(k) { const f = this.kosong(); Object.assign(f, { asal: k.dal === false ? 'luar' : 'prosmile', klinik: k.dal === false ? k.klinik : '', pN: k.p, pI: k.i || '', step: 2, max: 2, dept: 'Ortho' }); f.or = Object.assign({}, f.or, { svc: 'Refinement', ref: k.kod + ' · ' + k.p }); this.setState({ tab: 'hantar', buka: '', f }); this.say('Refinement form opened. Choose how you send the new scan.'); }
    // ---------- Planner phone: ingatan sahaja. Kerja dibuat di Pusat Lab › Aligner › Planning (js/pusatlab/plan.js) ----------
    borangAln(k) { return FOTO.borang(k).join(' · '); }
    /** Updates sebenar: perubahan status kes 14 hari lepas. */
    updL() {
      const N = { prod: 'Lab accepted the case', qc: 'In quality check', out: 'Passed QC, ready to send', shipped: 'On the way. Confirm when you receive it' }, had = new Date(Date.now() - 14 * 864e5 + 288e5).toISOString().slice(0, 10), baca = labLS('psLabBaca') || '', L = [];
      (this.state.kes || []).forEach(k => ((k._c || k).jejak || []).forEach(j => { if (N[j[0]] && String(j[1]).slice(0, 10) >= had) L.push([k.kod, k.p + ' · ' + k.kod, N[j[0]], labTk(j[1]) + ', ' + String(j[1]).slice(11, 16), j[1] > baca, j[1]]); }));
      return L.sort((a, b) => b[5].localeCompare(a[5])).slice(0, 20);
    }
    setState(o) { const prev = this.state; super.setState(o); if (!this._diam) this._lepas(prev, this.state); }
    _lepas(prev, now) {
      if (jenis === 'dr' && prev.drafts !== now.drafts) labLS('psLabDraf', now.drafts || []);
      if (jenis === 'plan' && prev.set !== now.set && now.set) { labApi('labSetSimpan', now.set).catch(e => this.say('Not saved: ' + e.message)); }
      if (prev.kes === now.kes && prev.shp === now.shp) return;
      const P = {}, ikut = (L) => { const m = {}; (L || []).forEach(x => m[x.kod || x.id] = x); return m; };
      if (jenis === 'dr') {
        const lama = ikut(prev.kes);
        (now.kes || []).forEach(x => {
          const a = lama[x.kod];
          if (!a) (P.baru = P.baru || []).push(labDariDr(x));
          else {
            if (a.st !== 4 && x.st === 4) (P.terima = P.terima || []).push(x.kod);
            if (a.plan && x.plan && a.plan.st === 'review' && x.plan.st !== 'review') (P.plan = P.plan || []).push(x.plan.st === 'approved' ? { kod: x.kod, ok: true, buat: x.plan.buat || '' } : { kod: x.kod, komen: x.plan.komen || '' });
            if (x.bintang && x.bintang !== a.bintang) (P.rate = P.rate || []).push({ kod: x.kod, n: x.bintang, nota: x.ulasan || '' });
          }
        });
      } else {
        const lk = ikut(prev.kes), ls = ikut(prev.shp);
        (now.kes || []).forEach(x => { if (JSON.stringify(x) !== JSON.stringify(lk[x.kod])) (P.kes = P.kes || []).push(x); });
        (now.shp || []).forEach(x => { if (JSON.stringify(x) !== JSON.stringify(ls[x.id])) (P.shp = P.shp || []).push(x); });
      }
      if (Object.keys(P).length) this._hantar(P);
    }
    async _muat() { try { await this._q; const w = this._w, d = await labApi('labMuat'); if (w === this._w) this._terima(d); } catch (e) { this.say('Cannot load: ' + e.message); } }
    /* Ikut giliran. Ada lagi yang menunggu = jangan lukis jawapan lama, nanti skrin undur. */
    async _hantar(P) {
      this._n = (this._n || 0) + 1; this._w = (this._w || 0) + 1;
      this._q = (this._q || Promise.resolve()).then(async () => {
        try { let d; try { d = await labApi('labSimpan', P); } finally { this._n--; } if (!this._n) this._terima(d); (d.notis || []).forEach(labKaunter); (d.kodBaru || []).forEach(k => { if (k.lama && k.lama !== k.kod) this.say('Saved as ' + k.kod); }); if (jenis === 'dr' && P.baru) { const y = (d.kes || []).find(k => (d.kodBaru || []).some(b => b.kod === k.kod) && k.plan && k.plan.st === 'pay' && k.inv); if (y) labBayarPlan(this, y); } if (jenis === 'dr' && typeof DV !== 'undefined') { if (P.baru) DV.lepasSubmit(this, (d.kodBaru || []).map(k => k.kod)); else DV.muat(this); } }
        catch (e) { this.say('Not saved: ' + e.message); this._muat(); }
      });
    }
    _terima(d, awal) {
      LAB.me = d.me; LAB.hantar = d.hantar || null; LAB.bank = d.bank || ''; this.isOwner = !!d.me.owner; if (d.set) LAB.set = d.set;   // V73: settings (terms, tier) dari Pusat
      const o = jenis === 'dr' ? { kes: d.kes.filter(c => c.saya).map(labKeDr), seq: d.seq } : { kes: d.kes, shp: d.shp || [] }; if (jenis === 'plan' && d.set) o.set = d.set;
      if (awal) { this.state = Object.assign({}, this.state, o); return; }
      this._diam = true; super.setState(o); this._diam = false;
    }
    naikFail(kod, file) {
      this.say('Uploading ' + file.name + '…');
      const rd = new FileReader();
      rd.onload = async () => { try { const d = await labApi('labFailNaik', kod, file.name, file.type, String(rd.result).split(',')[1]); this._terima(d); this.say('Uploaded ' + file.name); } catch (e) { this.say('Upload failed: ' + e.message); } };
      rd.readAsDataURL(file);
    }
    async lihatFail(kod, f) {
      let u = this._blob && this._blob[f.id];
      if (!u) { this.say('Opening ' + f.nama + '…');
        try { const du = await labApi('labFailAmbil', kod, f.id), b = await (await fetch(du)).blob(); u = URL.createObjectURL(b); (this._blob = this._blob || {})[f.id] = u; } catch (e) { return this.say('Cannot open: ' + e.message); } }
      if (/pdf/.test(f.jenis)) { const w = window.open(u, '_blank'); if (!w) location.href = u; return; }
      this.setState({ lihat: { nama: f.nama, src: u } });
    }
    naikFoto(L, ubah) { FOTO.banyak(L, ubah, m => this.say(m)); }
    ubahFoto(slot, v, semua, aksi) { FOTO.ubah(slot, v, semua, aksi); }
    lihatFoto(k) { FOTO.galeri(k); }
    syaratAln(luar, jadi) { ALN.syarat(this.labSet(), luar, jadi); }
    bukaPlan(k) { PLANV.buka(k); }
    bukaIpr(k) { IPR.buka(k, {simpan: async (P, D) => { this._terima(await labApi('iprDr', k.kod, D && {v: D.v, p: D.p, asal: P.t})); this.say(D ? 'IPR visits saved' : 'Back to the planner\'s visits'); }}); }
    /** Klinik luar: lepas approve, siapa buat aligner. */
    siapaBuat(k, jadi) {
      const d = labLapis('<h2>Who makes the aligners?</h2><p>' + labE(k.kod + ' · ' + k.p) + '</p><div class="lbB" style="flex-direction:column"><button class="g" data-l style="flex:none;min-height:64px">Bobby Dental Lab makes them<br><small style="font-weight:500">We ship each batch after it is paid</small></button><button data-d style="flex:none;min-height:64px">I make them myself<br><small style="font-weight:500">You get the STL files. No tray fee</small></button><button data-x style="flex:none;border:0">Back</button></div>');
      d.querySelector('[data-l]').onclick = () => { d.tutup(); jadi(''); }; d.querySelector('[data-d]').onclick = () => { d.tutup(); jadi('dr'); }; d.querySelector('[data-x]').onclick = d.tutup;
    }
    async ambilStl(k) { try { await STL.ambil(k._c || k, 'dr', m => this.say(m)); this.say('Downloaded. Open the ZIP in Downloads'); } catch (e) { this.say(e.message); } }
    bukaChat(kod) { if (LAB.me && LAB.me.luar) { window.open('https://wa.me/601120510944?text=' + encodeURIComponent(labNama() + (kod ? ' · ' + kod : '') + ': '), '_blank'); return; } if (LAB.latih) return this.setState({ chat: kod, msgs: [] }); location.href = 'staf.html#chat'; }
    labSet() { return LAB.set || {}; }
    get janaShp() { return jenis === 'staf' ? sh => labInvJana(this, this.state.kes.find(k => sh.kes.indexOf(k.kod) >= 0)) : null; }
    async tandaModel(k) { const d = await MDL.tanya(k, this.labSet()); if (d) { this._terima(d); this.say('Saved'); } }
    jualBulan() {
      const bln = new Date(Date.now() + 288e5).toISOString().slice(0, 7);
      return (this.state.kes || []).filter(k => k.tHantar && String(k.tHantar).slice(0, 7) === bln).reduce((a, k) => a + (Number(k.rm) || 0), 0);
    }
    renderVals() {
      const v = super.renderVals(), lat = LAB.latih, nama = labNama();
      Object.assign(v, {
        stripOn: !labUji(), latihOn: lat, stripBg: lat ? '#fde68a' : '#dcfce7',
        stripTeks: lat ? 'PRACTICE MODE · sample data, nothing is sent to the lab' : (LAB.muat ? '⏳ Updating your cases…' : '● Live · ' + nama),
        modeBtn: lat ? 'Go live' : 'Practice mode',
        modeTukar: () => { if (typeof psLatihOn === 'function' && psLatihOn()) return this.say('Practice mode is on in the Staff app. Turn it off there first.'); localStorage.setItem('psLabLatih', lat ? '0' : '1'); location.reload(); },
        bukaTetap: () => { location.href = 'app.html'; },
        latihReset: async () => { (await labEnjin()).semula(); location.reload(); },
        winOn: lat && jenis !== 'plan', winBtn: 'Switch view', stafOn: !window.PS_DIR,   // V161: tukar view hanya dalam Practice
        tukarWin: () => { const O = window.PS_DIR === 'bdldr' ? ['dr', 'luar'] : window.PS_DIR === 'bdl' ? ['owner', 'staf'] : ['owner', 'dr', 'luar', 'staf'], k = this.luarTetap ? 'luar' : jenis; labWin(O[(O.indexOf(k) + 1) % O.length]); }
      });
      if (jenis === 'dr' && typeof DV !== 'undefined') DV.kad(v);
      if (jenis === 'dr' && typeof ALN !== 'undefined') { const K = (this.state.kes || []).map(k => k._c || k), S = ALN.senarai(K).filter(k => k.aln.st !== 'tamat'), P = ALN.perlu(K).length; Object.assign(v, { alnOn: S.length > 0, alnBd: P ? '1.5px solid #d4af37' : '0', alnTeks: P ? P + ' need action · ' + S.length + ' patient' + (S.length > 1 ? 's' : '') : S.length + ' on track', alnGo: () => ALN.bukaDr(this) }); }
      if (jenis === 'dr') {
        const tk = v.openInbox, inbox = (v.inTabs || [])[1], lu = this.luarTetap;
        Object.assign(v, { drNama: nama, tukar: () => { if (labUji()) return this.say('Test page: only the Lab and Denture screens work here'); location.href = 'staf.html#utama'; }, openInbox: () => { tk(); setTimeout(() => labLS('psLabBaca', new Date(Date.now() + 288e5).toISOString().slice(0, 16).replace('T', ' ')), 0); },
          lagi: (v.lagi || []).filter(x => /^(Lab fees|Price list)$/.test(x.n)).map(x => lu && x.n === 'Lab fees' ? Object.assign(x, { n: 'Invoices', d: 'What you owe, bank details, upload the slip' }) : x) });
        if (inbox) { inbox.n = lu ? 'WhatsApp the lab' : 'Chat with lab'; if (!lat || lu) inbox.go = () => this.bukaChat(''); }
        if (v.d && v.d.goChat && (!lat || lu)) { const b = this.state.buka; v.d.goChat = () => this.bukaChat(b); }
      }
      else if (jenis === 'plan') Object.assign(v, { nama: labPendek() });
      else if (jenis === 'owner') Object.assign(v, { tukar: () => { if (labUji()) return this.say('Test page: only the Lab and Denture screens work here'); location.href = 'staf.html#utama'; } });
      else {
        Object.assign(v, { namaSaya: labPendek() + ' · Lab', tukar: () => { if (labUji()) return this.say('Test page: only the Lab and Denture screens work here'); location.href = 'staf.html#utama'; }, bukaStok: () => { location.href = 'stock.html'; } });
        {
          const K = this.state.kes || [], bln = new Date(Date.now() + 288e5).toISOString().slice(0, 7), sy = labPendek();
          const R = K.filter(k => k.bintang), avg = R.length ? (R.reduce((a, k) => a + k.bintang, 0) / R.length).toFixed(1) : '–';
          const ini = K.filter(k => String(k.tHantar || k.masa || '').slice(0, 7) === bln && k.team);
          Object.assign(v, { rating: avg, ratingN: R.length, ulasan: R.filter(k => k.ulasan).slice(0, 3).map(k => ({ s: '★★★★★'.slice(0, k.bintang) + '☆☆☆☆☆'.slice(k.bintang), k: k.kod + ' · ' + k.dr, t: k.ulasan })),
            kerja: [['Designed', 'D'], ['Printed', 'P'], ['Finished', 'F']].map(x => ({ n: x[0], v: ini.filter(k => k.team[x[1]] === sy).length })).concat([{ n: 'Redo (lab-caused)', v: '–' }]),
            boostTeks: 'Average 4.5★ or above this month: +10% on your bonus. (Owner sets these values.)' });
        }
      }
      if (LabInv.ada()) this._invois(v);
      return v;
    }
    _invois(v) { if (jenis === 'dr') labInvDr(this, v); else if (jenis === 'staf') labInvStaf(this, v); }
  };
}

function labWin(w) { try { sessionStorage.setItem('psLabWin', w); } catch (e) {} location.href = 'lab.html'; }
async function labMula() {
  const akar = document.getElementById('lab');
  LAB.latih = labLatihOn();
  if (labPcKaunter()) { akar.innerHTML = '<div class="lbmsg"><b>Counter PC</b><p>' + LAB_PC_TEKS + '</p><button onclick="labLoginSemula()">Log in again</button><a href="staf.html#utama">Back to Staff app</a></div>'; return; }
  const q = new URLSearchParams(location.search), DIR = window.PS_DIR || '', minta = q.get('win') || sessionStorage.getItem('psLabWin') || '', siapa = labLS('psLabMe') || {},
    // BDL Dr sentiasa borang Dr. Pusat Lab sentiasa ikut kerja: owner lab atau staf lab.
    pilih0 = DIR === 'bdldr' ? (LAB.latih && (minta === 'luar' || !minta && siapa.luar) ? 'luar' : 'dr') : DIR === 'bdl' ? (LAB.latih && (minta === 'staf' || !minta && siapa.lab && !siapa.owner) ? 'staf' : '') : minta, pilih = pilih0 === 'luar' ? 'dr' : pilih0, W = ['owner', 'dr', 'staf'];
  if (LAB.latih) LabInv.watak = !window.LAB_FORCE && pilih === 'staf' ? 'staf' : !window.LAB_FORCE && pilih0 === 'luar' ? 'drluar' : 'owner';   // watak latihan ikut window: Daus, atau Dr Bobby (owner + Dr)
  // Buka laju: kalau pernah buka, window keluar terus (borang boleh diisi), data masuk di belakang.
  const dulu = !LAB.latih && Sess.get() && (labMod() !== 'lab' || Sess.get().sids.lab) && labLS('psLabMe'), lekas = dulu && dulu.email && dulu.email === String(Sess.get().email || '').toLowerCase(); let segera = null;
  if (lekas) { LAB.me = dulu; LAB.muat = true; segera = labApi('labMuat'); segera.catch(() => {}); }
  else try { LAB.awal = await labApi('labMuat'); LAB.me = LAB.awal.me; labLS('psLabMe', LAB.me); }
  catch (e) { akar.innerHTML = '<div class="lbmsg"><b>Cannot open the Lab</b><p>' + String(e.message || e).replace(/</g, '&lt;') + '</p><button onclick="labLoginSemula()">Log in again</button><button onclick="localStorage.setItem(\'psLabLatih\',\'1\');location.reload()">Try Practice mode</button></div>'; return; }
  const me = LAB.me || {};
  if (q.get('win')) sessionStorage.setItem('psLabWin', q.get('win'));
  const asal = me.owner ? 'owner' : me.lab ? 'staf' : me.dr ? 'dr' : '';
  if (window.LAB_FORCE) { if (!me.owner) { akar.innerHTML = '<div class="lbmsg"><b>Planner</b><p>The planner app is for the aligner planner only.</p><button onclick="localStorage.setItem(\'psLabLatih\',\'1\');location.reload()">Try Practice mode</button></div>'; return; } }
  let win = window.LAB_FORCE ? window.LAB_FORCE : me.owner || LAB.latih ? (W.indexOf(pilih) >= 0 ? pilih : asal || 'owner') : asal;
  if (!win) { akar.innerHTML = '<div class="lbmsg"><b>No Lab access</b><p>This account is not set as a doctor or lab staff. Ask the owner, or try Practice mode.</p><button onclick="localStorage.setItem(\'psLabLatih\',\'1\');location.reload()">Try Practice mode</button><a href="staf.html#utama">Back to Staff app</a></div>'; return; }
  if (DIR === 'bdldr') win = me.owner || me.dr || LAB.latih ? 'dr' : 'x';
  if (win === 'x' || DIR === 'bdl' && win === 'dr') { const d = win === 'dr'; akar.innerHTML = '<div class="lbmsg"><b>' + (d ? 'You are a doctor' : 'This app is for doctors') + '</b><p>' + (d ? 'Send and follow your cases in the BDL Dr app.' : 'Lab staff use the Pusat Lab app.') + '</p><a href="../' + (d ? 'bdldr' : 'bdl') + '/lab.html">Open ' + (d ? 'BDL Dr' : 'Pusat Lab') + '</a></div>'; return; }
  LAB.win = win; akar.innerHTML = '';
  const ada = (a, b) => typeof window[a] !== 'undefined' || (function () { try { return eval('typeof ' + a) !== 'undefined'; } catch (e) { return false; } })();
  const pk = { dr: ['LAB_TPL_DR', 'LabDrBase'], staf: ['LAB_TPL_STAF', 'LabStafBase'], owner: ['LAB_TPL_OWNER', 'LabOwnerBase'], plan: ['LAB_TPL_PLAN', 'LabPlannerBase'] }[win];
  if (!pk || !ada(pk[0]) || !ada(pk[1])) { akar.innerHTML = '<div class="lbmsg"><b>Cannot open this view</b><p>Open the Lab app instead.</p><a href="lab.html">Open Lab</a></div>'; return; }
  const T = [eval(pk[0]), eval(pk[1])];
  const inst = DC.pasang(akar, T[0], labLive(T[1], win), {});
  if (segera) segera.then(d => { LAB.muat = false; labLS('psLabMe', d.me); inst._terima(d); }, e => { LAB.muat = false; labLS('psLabMe', null); inst.say('Cannot load: ' + e.message); });
  if (win === 'dr' && typeof DV !== 'undefined') DV.muat(inst);
  if (q.get('tab')) inst.setState({ tab: q.get('tab') });
}
