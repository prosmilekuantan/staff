// PROSmile: noti arahan Dr. Semak server setiap 30 saat selagi app dibuka.
// CS: banner merah berkelip sampai ada orang ambil. Dr: nombor bila CS balas / kemas kini.
try { PS.noti = JSON.parse(sessionStorage.getItem('psNoti') || 'null'); } catch (e) {}
PS.semak = () => {};   // semak sekarang juga (diisi oleh PS.poll)
PS.poll = function () {
  const tick = PS.semak = async segar => {
    const s = Sess.get();
    if (!s || !s.sids.pusat || !APP_CONFIG.API.pusat || document.visibilityState !== 'visible' || PS.polling) return;
    PS.polling = true;
    try { PS.gotNoti(await apiPost('pusat', {action: 'ping', args: segar === true ? [true] : [], sid: s.sids.pusat})); } catch (e) {} finally { PS.polling = false; }
  };
  clearInterval(PS.polT); PS.polT = setInterval(tick, 30000);
  document.addEventListener('visibilitychange', tick);
  PS.banner(); tick();
};
PS.gotNoti = function (n) {
  const lama = JSON.stringify(PS.noti); PS.noti = n; sessionStorage.setItem('psNoti', JSON.stringify(n));
  if (n.win && n.win !== PS.info().win) PS.save(i => { i.win = n.win; });
  if (JSON.stringify(n) !== lama) { PS.draw(); PS.banner(); if (PS.onNoti) PS.onNoti(n); }
};
const PUSAT_PERLU = 'v47';   // versi server Pusat yang app ni perlukan. Owner nampak amaran kalau server lebih lama.
PS.banner = function () {
  const b = document.getElementById('psBan'); if (!b) return;
  const n = PS.noti || {}, f = n.first, w = PS.win();
  if (PS.real() === 'owner' && n.win && (n.pv || 'v00') < PUSAT_PERLU && !(window.psLatihOn && psLatihOn())) { b.innerHTML = '<div class="ps-ban" style="background:#fff3c4;color:#5c4400"><span><b>Server Pusat belum dikemas kini (' + PS.esc(n.pv || 'v37 atau lebih lama') + ')</b>Paste Pusat-' + PUSAT_PERLU + ' di laptop, kemudian Deploy → New version. Amaran ni hilang sendiri bila siap.</span></div>'; return; }
  // Tiada arahan, tapi ada quotation yang tunggu CS hantar
  if (!n.baru && n.quote && Sess.get() && Sess.get().sids.quotation && (w === 'staf' || w === 'manager') && !(PS.page === 'cs' && location.hash === '#quote')) { b.innerHTML = '<a class="ps-ban" href="' + PS.base + 'cs.html#quote"><span><b>' + n.quote + ' quotation dari Dr</b>Belum dihantar kepada pesakit</span><u>Buka</u></a>'; return; }
  // Hari semalam (atau lebih lama) belum ditutup di kaunter
  if (false && !n.baru && n.ldH && n.ld && (w === 'staf' || w === 'manager') && PS.page !== 'ledger') { b.innerHTML = '<a class="ps-ban" href="' + PS.base + 'ledger.html#hari"><span><b>' + n.ldH + ' hari belum Tutup Hari</b>Upload report, bukti QR dan resit CDM</span><u>Buka</u></a>'; return; }
  if (!n.baru || !f || w === 'dr' || w === 'owner' || w === 'pc' || PS.page === 'arahan' && location.hash.indexOf('#masuk') === 0) { b.innerHTML = ''; return; }
  b.innerHTML = '<a class="ps-ban" href="' + PS.base + 'arahan.html#masuk/' + PS.esc(f.id) + '"><span><b>' + PS.esc(n.baru > 1 ? n.baru + ' arahan baru dari Dr' : '1 arahan baru dari ' + f.dr) + '</b>' + PS.esc(f.nama + ' · ' + f.jenis) + '</span><u>Buka</u></a>';
};
window.addEventListener('hashchange', () => setTimeout(PS.banner, 0));
