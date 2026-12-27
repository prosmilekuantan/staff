// PROSmile Staf: scan QR di PC kaunter untuk clock in / out.
// Kamera: BarcodeDetector (Android Chrome) atau jsQR (iPhone). Boleh juga taip 6 nombor di bawah QR.
V.scan = {async render() {
  const x = HOME && HOME.hadir;
  page(bar(!x ? 'Clock in' : 'Clock out', 'Scan QR di skrin laptop kaunter') + '<div class="view">' +
    '<div class="cam"><video id="vid" playsinline muted></video><div class="frame"></div></div>' +
    '<div class="muted" id="camMsg" style="text-align:center">Menghidupkan kamera…</div>' +
    '<div class="card"><label class="lb" for="code">Kamera tak jalan? Taip 6 nombor di bawah QR</label>' +
    '<input class="in code" id="code" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="••••••">' +
    '<button class="btn" onclick="sendCode($(\'code\').value)">Hantar</button></div>' +
    '<div class="small">QR bertukar setiap 30 saat. Gambar QR yang dihantar dalam WhatsApp tak boleh guna. Scan pertama = masuk, scan seterusnya = keluar.</div></div>');
  camStart();
}};

let camStream = null, camTimer = null, sending = false;
async function camStart() {
  const v = $('vid');
  try {
    camStream = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment'}, audio: false});
    v.srcObject = camStream; await v.play();
  } catch (e) { $('camMsg').textContent = 'Kamera tak dapat dibuka. Benarkan kamera, atau taip 6 nombor.'; return; }
  leaving = camStop;
  let detect;
  if ('BarcodeDetector' in window) {
    const bd = new BarcodeDetector({formats: ['qr_code']});
    detect = async () => { const r = await bd.detect(v); return r[0] && r[0].rawValue; };
  } else {
    await loadJsQR();
    const c = document.createElement('canvas'), ctx = c.getContext('2d', {willReadFrequently: true});
    detect = async () => {
      if (!v.videoWidth || !window.jsQR) return null;
      c.width = 480; c.height = Math.round(480 * v.videoHeight / v.videoWidth);
      ctx.drawImage(v, 0, 0, c.width, c.height);
      const r = jsQR(ctx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
      return r && r.data;
    };
  }
  $('camMsg').textContent = 'Halakan kamera ke QR';
  camTimer = setInterval(async () => {
    if (sending) return;
    try { const t = await detect(); if (t && /PROSMILE-HADIR:\d{6}/.test(t)) sendCode(t.split(':')[1]); } catch (e) {}
  }, 350);
}
function camStop() {
  clearInterval(camTimer); camTimer = null;
  if (camStream) camStream.getTracks().forEach(t => t.stop());
  camStream = null;
}
function loadJsQR() {
  return new Promise(ok => {
    if (window.jsQR) return ok();
    const s = document.createElement('script');
    s.src = (typeof PS !== 'undefined' && PS.root || '') + 'js/vendor/jsQR.js';   // simpan dalam app (dah ada dalam phone), tak perlu muat turun setiap kali s.onload = ok; s.onerror = ok;
    document.head.appendChild(s);
  });
}

async function sendCode(code, confirmOut) {
  code = String(code || '').replace(/\D/g, '');
  if (code.length !== 6) { toast('Masukkan 6 nombor', true); return; }
  sending = true;
  try {
    const r = await api('clockScan', code, !!confirmOut);
    if (r.kind === 'confirmOut') {
      const msg = r.keluar ? 'Anda dah clock out ' + jam(r.keluar) + '. Kemas kini masa keluar ke sekarang?' : 'Masuk ' + jam(r.masuk) + '. Clock out sekarang?';
      if (confirm(msg)) return sendCode(code, true);
      sending = false; return;
    }
    camStop(); leaving = null;
    if (r.kind === 'in' && r.late > 0) { await loadHome(); location.replace('#lewat'); return; }
    done(r); loadHome().catch(() => {});   // tunjuk berjaya terus; Utama dikemas kini di belakang
  } catch (e) { setTimeout(() => sending = false, 1500); }
}

function done(r) {
  const inn = r.kind === 'in';
  page(bar(inn ? 'Clock in' : 'Clock out') + '<div class="view" style="align-items:center;text-align:center;padding-top:40px">' +
    '<div style="width:84px;height:84px;border-radius:999px;background:#18794e;color:#fff;font-size:44px;display:flex;align-items:center;justify-content:center">✓</div>' +
    '<div class="big">' + (inn ? 'Clock in ' : 'Clock out ') + esc(jam(r.time)) + '</div>' +
    '<div class="muted">' + esc(HOME.me.nama) + ' · disahkan cap jari · di klinik</div>' +
    '<button class="btn" style="margin-top:20px" onclick="location.replace(\'#utama\')">' + (inn && HOME.tasks.length ? 'Teruskan ke tugas hari ni' : 'Ke Utama') + '</button></div>');
  sending = false;
}
