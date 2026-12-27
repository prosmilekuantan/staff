// Mula app Stock (dipisah dari App.html supaya sambungan app dipasang dulu).
api('getBoot').then(b => {
  S.me = b.me; S.perms = b.perms; S.data = b.data;
  S.loc = b.me.role === 'Owner' && b.me.lokasi && b.me.lokasi.length > 1 ? 'Semua' : (b.me.lokasi && b.me.lokasi[0]) || 'Surgery';   // V70: Owner mula dengan semua lokasi
  render();
}).catch(e => { document.getElementById('subtitle').textContent = String(e.message || e); });
