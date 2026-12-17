// PROSmile phone (≤820px): tajuk page, pills submenu, dan akaun (tekan gambar profil: tukar window, Portal Lab, log keluar).
PS.lagi = false;   // pills "Lagi" dibuka?
PS.PENDEK = {'Arahan Dr': 'Arahan', 'Daily Dashboard': 'Daily', 'Queue manager': 'Queue', 'Sebut harga baru': 'Baru', 'Template WhatsApp': 'Template', 'Jadual minggu': 'Jadual', 'Kalendar klinik': 'Kalendar', 'Susun tugas harian': 'Susun tugas', 'Tukar off day': 'Tukar off', 'Mohon cuti / MC': 'Cuti / MC',
  'Gaji bulan ni': 'Bulan ni', 'Advance, OT & claim': 'Advance & OT', 'Gaji dibayar': 'Dibayar', 'Setting gaji': 'Setting', 'Semakan harian': 'Semakan', 'Payslip Dr': 'Payslip', 'Gaji & payslip': 'Payslip', 'Advance & claim': 'Claim', 'Statement & payslip': 'Payslip', 'Senarai & akses': 'Senarai'};
PS.phone = function (i, sub, u) {
  const E = PS.esc, hd = document.getElementById('psHd'), pl = document.getElementById('psPl'), o = i && i[5] || {}, S = i ? i[4] : [];
  hd.innerHTML = '<div><b>' + E(i ? i[1] : 'PROSmile') + '</b><small>' + E(u.win) + '</small></div><button aria-label="Akaun saya" id="psAva">' + (u.gambar ? '<img src="' + E(u.gambar) + '" alt="" referrerpolicy="no-referrer">' : '<span>' + E((u.nama.replace(/^Dr /, '') || '?')[0]) + '</span>') + '</button>';
  document.getElementById('psAva').onclick = () => PS.akaun(u);
  pl.innerHTML = S.length < 2 ? '' : S.map(z => '<a href="' + E(PS.base + z[1]) + '"' + (z[0] === sub ? ' class="on" aria-current="page"' : '') + '><span>' + E(PS.PENDEK[z[0]] || z[0]) + (PS.bil(o, z[0]) > 0 ? '<i class="ps-b' + (o.red ? ' red' : '') + '">' + PS.bil(o, z[0]) + '</i>' : '') + (z[2] ? '<small>nanti</small>' : '') + '</span></a>').join('') + '<button type="button"><span>' + (PS.lagi ? 'Tutup' : 'Lagi') + '</span></button>';
  const b = pl.querySelector('button'); if (!b) return;
  b.onclick = () => { PS.lagi = !PS.lagi; PS.draw(); };
  // Muat satu baris sahaja; selebihnya dalam "Lagi". Pill yang sedang dibuka sentiasa nampak.
  const L = [...pl.querySelectorAll('a')], baris = () => b.offsetTop > L[0].offsetTop || L.some(a => !a.hidden && a.offsetTop > L[0].offsetTop);
  b.hidden = true; if (PS.lagi) { b.hidden = !baris(); return; } if (!L[0].offsetHeight || !baris()) return;
  b.hidden = false; for (let n = L.length - 1; n > 0 && baris(); n--) if (!L[n].classList.contains('on') && !L[n].querySelector('.ps-b')) L[n].hidden = true;
  if (baris() && !L[0].classList.contains('on') && !L[0].querySelector('.ps-b')) L[0].hidden = true;
};
window.addEventListener('resize', () => { clearTimeout(PS.rz); PS.rz = setTimeout(() => { if (PS.lebar !== innerWidth) { PS.lebar = innerWidth; PS.draw(); } }, 200); });
PS.akaun = function (u) {
  const k = document.getElementById('psAk'), E = PS.esc;
  k.innerHTML = '<div class="ps-ak"><button type="button" class="dim" aria-label="Tutup"></button><div role="dialog" aria-label="Akaun"><b>' + E(u.nama) + '</b><small>' + E(u.tajuk) + '</small><div class="ps-w2">' + u.aksi + '</div></div></div>';
  k.querySelector('.dim').onclick = () => { k.innerHTML = ''; };
};
