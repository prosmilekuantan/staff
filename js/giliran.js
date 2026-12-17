// PROSmile: giliran simpan. Tekan sekali → skrin terus berubah, data dihantar ke server di belakang, satu demi satu.
// Giliran disimpan dalam phone, jadi tak hilang walaupun tukar menu, buka WhatsApp atau internet putus.
const GILIR = {
  siap: null, gagal: null, semak: null, jalan: false,   // siap(op, data) · gagal(op, mesej) · semak(op) → true = server dah ada
  baca() { try { return JSON.parse(localStorage.getItem('psGilir') || '[]').filter(o => o.e === ((Sess.get() || {}).email || '')); } catch (e) { return []; } },
  tulis(l) { l.length ? localStorage.setItem('psGilir', JSON.stringify(l)) : localStorage.removeItem('psGilir'); },
  /** tunggu = ms sebelum dihantar (masa untuk Undo). Pulang: id op. */
  tambah(m, a, g, tunggu) {
    const o = {id: Date.now() + '-' + Math.random().toString(36).slice(2, 7), e: (Sess.get() || {}).email || '', m: m, a: a, g: g, h: LAJU.hari(), t: Date.now() + (tunggu || 0)};
    GILIR.tulis(GILIR.baca().concat([o])); LAJU.versi[m] = (LAJU.versi[m] || 0) + 1; setTimeout(GILIR.buat, (tunggu || 0) + 20); return o.id;
  },
  buang(id) { const l = GILIR.baca(), n = l.filter(o => o.id !== id); GILIR.tulis(n); return n.length < l.length; },
  async buat() {
    if (GILIR.jalan || !Sess.get() || Date.now() < (GILIR.rehat || 0)) return;
    // CS: tanda hari semalam jangan masuk sebagai hari ni.
    let l = GILIR.baca().filter(o => o.m !== 'cs' || o.h === LAJU.hari()); GILIR.tulis(l);
    const o = l.find(x => x.t <= Date.now() && !(x.j && x.a === 'noResponse' && !GILIR.semak));
    if (!o) { const n = l.map(x => x.t).filter(t => t > Date.now()); if (n.length) setTimeout(GILIR.buat, Math.min(...n) - Date.now() + 20); return; }
    GILIR.jalan = true;
    try {
      if (o.j && o.a === 'noResponse' && GILIR.semak(o)) { GILIR.buang(o.id); return; }
      GILIR.tulis(GILIR.baca().map(x => x.id === o.id ? Object.assign(x, {j: 1}) : x));
      const d = await psApi(o.m, o.a, o.g); GILIR.buang(o.id); if (GILIR.siap) GILIR.siap(o, d);
    } catch (e) {
      const m = String(e && e.message || e);
      if (e instanceof TypeError || e instanceof SyntaxError || /fetch|network/i.test(m)) { GILIR.rehat = Date.now() + 5500; setTimeout(GILIR.buat, 6000); return; }   // internet: cuba lagi
      if (/SESSION_EXPIRED|Sila login/.test(m)) return;
      GILIR.buang(o.id); if (GILIR.gagal) GILIR.gagal(o, m.replace(/^Error:\s*/, '')); else alert('Tak dapat disimpan: ' + m);
    } finally { GILIR.jalan = false; if (!GILIR.tangguh) { GILIR.tangguh = setTimeout(() => { GILIR.tangguh = 0; GILIR.buat(); }, 60); } }
  }
};
window.addEventListener('online', () => { GILIR.rehat = 0; GILIR.buat(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') GILIR.buat(); });
window.addEventListener('load', () => setTimeout(GILIR.buat, 1500));
