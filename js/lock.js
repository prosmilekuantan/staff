// PROSmile Staf: kunci app dengan Face ID / cap jari (WebAuthn, dalam phone sahaja).
// Buka semula app atau tinggal lebih lama daripada pilihan (asal 1 minit) → kena buka kunci lagi.
const RELOCK_MS = () => Lock.minit() * 60000;   // pilihan dalam Setting app: 1, 15 atau 60 minit
const Lock = {
  b64u: b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  unb64u: s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
  rnd: n => crypto.getRandomValues(new Uint8Array(n)),
  minit() { const n = Number(localStorage.getItem('psLockMin')); return [1, 15, 60].indexOf(n) >= 0 ? n : 1; },
  has() { return !!localStorage.getItem('psCred'); },
  async supported() {
    try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); }
    catch (e) { return false; }
  },
  // V202: dibuka sekali = terbuka untuk semua tab dan semua pusat dalam peranti ni, sampai ditinggalkan lebih lama daripada pilihan.
  isOpen() {
    if (!this.has()) return true;
    const t = Number(localStorage.getItem('psOpenAt') || 0);
    return t && Date.now() - t < RELOCK_MS();
  },
  touch() { if (this.isOpen() && localStorage.getItem('psOpenAt')) localStorage.setItem('psOpenAt', Date.now()); },
  async setup(email) {
    const c = await navigator.credentials.create({publicKey: {
      challenge: this.rnd(32), rp: {name: 'PROSmile Staf'},
      user: {id: this.rnd(16), name: email || 'staf', displayName: 'PROSmile Staf'},
      pubKeyCredParams: [{type: 'public-key', alg: -7}, {type: 'public-key', alg: -257}],
      authenticatorSelection: {authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged'},
      timeout: 60000
    }});
    localStorage.setItem('psCred', this.b64u(c.rawId));
    localStorage.setItem('psOpenAt', Date.now());
  },
  async unlock() {
    const a = await navigator.credentials.get({publicKey: {
      challenge: this.rnd(32),
      allowCredentials: [{type: 'public-key', id: this.unb64u(localStorage.getItem('psCred')), transports: ['internal']}],
      userVerification: 'required', timeout: 60000
    }});
    if (!(new Uint8Array(a.response.authenticatorData)[32] & 0x04)) throw new Error('Tidak disahkan');
    localStorage.setItem('psOpenAt', Date.now());
  },
  remove() { localStorage.removeItem('psCred'); localStorage.removeItem('psOpenAt'); }
};
// Kira masa: selagi app dibuka dan digunakan, kunci tak datang.
setInterval(() => { if (document.visibilityState === 'visible') Lock.touch(); }, 15000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !Lock.isOpen() && typeof onRelock === 'function') onRelock();
});

/** Skrin mula: sekali sahaja setiap app, bila app yang di-install dibuka selepas login. */
(function () {
  const p = location.pathname.split('/').pop(), a = window.PS_DIR || 'staf', app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (!app || !/^(staf|lab|planner|marketing|akaun)\.html$/.test(p) || !Lock.isOpen()) return;
  try { if (!localStorage.getItem('psSess') || localStorage.getItem('psKenal_' + a) || localStorage.getItem('psLatih') || localStorage.getItem('psQr')) return; } catch (e) { return; }
  sessionStorage.setItem('psReturn', p + location.search + location.hash); location.replace('app.html#mula');
})();
