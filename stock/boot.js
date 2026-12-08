// Mula app Stock (dipisah dari App.html supaya sambungan app dipasang dulu).
api('getBoot').then(b => {
  S.me = b.me; S.perms = b.perms; S.data = b.data;
  S.loc = b.me.lokasi === 'Lab' ? 'Lab' : 'Clinic';
  render();
}).catch(e => { document.getElementById('subtitle').textContent = String(e.message || e); });
