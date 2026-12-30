// PROSmile Staf: tetapan awam (bukan rahsia). JANGAN letak Client secret di sini.
const APP_CONFIG = {
  // Layout baru (bottom menu) untuk semua staf & Dr. false = owner sahaja (preview).
  V2: true,
  // Pusat Lab: true = owner sahaja guna server lab baru (Dr & staf masih server lama). Tukar false bila akses dan kes dah dipindah.
  LAB_UJI: false,
  // Admin app (owner & Ruby): URL web app Apps Script "PROSmile Admin". Kosong = menu Admin tak keluar.
  ADMIN: 'https://script.google.com/macros/s/AKfycbyaR2srxuIcd0zVTTf3DoV3xJyk73urze9GaJ6sEeHBBVBtWXaHiffU8j42aX2g9OgKJQ/exec',
  CLIENT_ID: '940976996217-cjhpu453k0ra7ncj371o4lf57ja1f1lm.apps.googleusercontent.com',
  // Server (Apps Script, deployment "API app staf") bagi setiap modul
  API: {
    staf: 'https://script.google.com/macros/s/AKfycby5EKgLhU4g4H5I4kWxkEH3xZ8_rZW3DM79YTGA7puKJ0EDW69cn09wsuGYSUczbMDv/exec',
    cs: 'https://script.google.com/macros/s/AKfycbzHrjInz3OeLPeAoy4Xh0EYv6F-J4GnNLzuoXJ16NV2XtDHfSlkzy7RUU0EZJoYQ1J4bQ/exec',
    stock: 'https://script.google.com/macros/s/AKfycbzO8umz-tonK2exmx9o08dvoNGhjpmsB963iwFZh2LK1LWymJl70mz_OHOJz41yC-gs/exec',
    bayaran: 'https://script.google.com/macros/s/AKfycbzO7-WP-5FPgg3rcog4R9HCWZQo6oGB7Gr0Nw6ryUOHx0Uhuj-ixMrJopH0-loOc1dC/exec',
    marketing: 'https://script.google.com/macros/s/AKfycbyL3giC6VY-gSynpQWTpoIuOjBuO9-zhVUJTpBi6rcM3rc8hbadHRvLLQGwGxi9brNZ/exec',
    cogs: 'https://script.google.com/macros/s/AKfycbz1Bt4evtgEEsss7pikR4lmXnfj12A7dHBRwNXXLt0stB7ZkppsWJUU_j3R0Q_DGgPOWQ/exec',
    // Quotation: deployment yang sama, ditukar kepada Execute as Me + Anyone (lihat Jambatan.gs)
    quotation: 'https://script.google.com/macros/s/AKfycbysnyWUYOOgVeSwWCDE1wjn9oBgfItyTSVk-Xpa9OYq_BOW42IInkK6Kxpvjld27j4I/exec',
    // PUSAT: Employee (master switch) + Arahan Dr + Log patient. Link deployment Apps Script PROSmile Pusat.
    // ORTHO: Apps Script PROSmile Ortho (braces + aligner). Kosong = belum dipasang, menu Ortho tersembunyi.
    ortho: 'https://script.google.com/macros/s/AKfycbweiXQOEyKUjjPzVtcZ1Kng6m8ggpRJ9rHUjupBj96y6gkTv61ymzPOErwI4TlJat1I/exec',
    // LAB: Apps Script Pusat Lab (kes + invois lab). Kosong = belum dipasang: app Lab guna server Pusat lama, butang invois tersembunyi.
    lab: 'https://script.google.com/macros/s/AKfycbxaijOjmzPsrR3rDFLVlmLy7xfvJxixIN1FkAzjRuhpnC4qu92b0UCoH7mXB7KWeKNK/exec',
    pusat: 'https://script.google.com/macros/s/AKfycbxY4DJE5rayiqxWK64E5m41iNtAeF9D_qpJt85mW8EWSnMVvvHD37VeIJcDLISaZdzW/exec'
  }
};
// Semasa LAB_UJI: hanya owner yang dah login ke server lab guna server baru. Orang lain ikut server lama, tiada apa berubah.
(function () {
  if (!APP_CONFIG.LAB_UJI || typeof localStorage === 'undefined') return;
  let s = null, lagi = null; try { s = JSON.parse(localStorage.getItem('psSess') || 'null'); lagi = sessionStorage.getItem('psLoginLagi'); } catch (e) {}
  if (!s || !s.sids || (lagi && /staf\.html$/.test(location.pathname))) return;   // sedang login: server lab perlu dipanggil
  if (!(s.sids.lab && s.roles && s.roles.lab === 'owner')) APP_CONFIG.API.lab = '';
})();
