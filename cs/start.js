// ui_start — Mula app + auto refresh setiap 2 minit.
// ---------- start ----------
(async function init(){try{S=await call('getState');render()}catch(e){let m=String(e.message||e);$('main').innerHTML=m.includes('NO_ACCESS')?`<section class="card"><h2>Tiada akses</h2><p>Akaun <b>${esc(m.split('NO_ACCESS:')[1]||'')}</b> belum didaftar sebagai staf. Minta Owner / Manager tambah email anda di Settings → Staf.</p></section>`:`<section class="card">Ralat: ${esc(m)}</section>`}})();
setInterval(()=>{if(!busy&&!$('modalroot').innerHTML&&document.visibilityState==='visible')call('getState').then(r=>{S=r;render()}).catch(()=>{})},120000);
