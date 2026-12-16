// Arahan Dr → CS: borang Dr. 1. Pilih patient  2. Tulis arahan  3. Hantar (semua staf CS dapat noti).
const BR = {p: null, tambah: false, jenis: 'Set appointment', urgent: false, teks: ''};
async function brBuka(pid) {
  BR.p = null; BR.tambah = false; brLukis(); window.scrollTo(0, 0);
  try { await ptMuat(); } catch (e) { toast(e.message, true); }
  if (pid) { BR.p = (PT || []).find(x => x[0] === pid) || null; brLukis(); } else brHasil();
}
function brLukis() {
  const p = BR.p;
  page('<div class="view"><div><h1 class="h1">Arahan baru ke CS</h1><div class="sb">Semua staf CS dapat noti serentak.</div></div><section class="card bt"><h2>1. Patient</h2>' +
    (p ? '<div class="plh"><div><b>' + esc(p[1]) + '</b><small>' + esc(ptSub(p)) + '</small></div><button class="lnk2" id="brG">Tukar</button></div>'
      : '<input class="in bsr2" id="brQ" autocomplete="off" placeholder="Taip nama atau nombor member" aria-label="Cari patient"><div id="brH"></div>' +
        (BR.tambah ? '<form class="brg" id="brF"><label class="lb">Nama patient<input class="in" id="brN" maxlength="80" autocomplete="off"></label><label class="lb">Nombor telefon<input class="in" id="brT" type="tel" maxlength="15" autocomplete="off"></label><button class="btn">Guna patient ni</button></form>' : '<button class="btn ghost" id="brA">+ Tambah patient baru</button>')) + '</section>' +
    '<section class="card bt"><h2>2. Nak CS buat apa?</h2><div class="pills">' + ['Set appointment', 'Follow up', 'Lain-lain'].map(j => '<button class="pill dk' + (BR.jenis === j ? ' on' : '') + '" data-j="' + j + '">' + j + '</button>').join('') + '</div>' +
    '<textarea class="in" id="brX" rows="5" maxlength="800" aria-label="Arahan" placeholder="Contoh: Tolong set appointment follow up denture, minggu depan">' + esc(BR.teks) + '</textarea><button class="pill ug' + (BR.urgent ? ' on' : '') + '" id="brU" aria-pressed="' + BR.urgent + '">Urgent</button></section>' +
    '<button class="btn gold bsr" id="brS">Hantar ke CS</button></div>');
  const simpan = () => { BR.teks = $('brX').value; }, sedia = () => { $('brS').disabled = !(BR.p && $('brX').value.trim()); };
  if ($('brG')) $('brG').onclick = () => { simpan(); BR.p = null; brLukis(); $('brQ').focus(); };
  if ($('brQ')) $('brQ').oninput = brHasil;
  if ($('brA')) $('brA').onclick = () => { simpan(); const q = $('brQ').value; BR.tambah = true; brLukis(); $('brQ').value = q; $('brN').value = q.replace(/\d/g, '').trim(); $('brN').focus(); };
  if ($('brF')) $('brF').onsubmit = async e => { e.preventDefault(); simpan(); try { const n = await api('tambahPesakit', $('brN').value, $('brT').value); ptTambah(n); brPilih(n); } catch (x) {} };
  document.querySelectorAll('[data-j]').forEach(x => x.onclick = () => { simpan(); BR.jenis = x.dataset.j; brLukis(); });
  $('brU').onclick = () => { simpan(); BR.urgent = !BR.urgent; brLukis(); };
  $('brX').oninput = sedia; sedia();
  $('brS').onclick = async () => {
    simpan();
    try {
      const r = await api('hantar', {pid: BR.p[0], jenis: BR.jenis, urgent: BR.urgent, teks: BR.teks});
      Object.assign(BR, {p: null, tambah: false, jenis: 'Set appointment', urgent: false, teks: ''}); AR.list = null; AR.tapis = 'Semua';
      toast('Dihantar. Semua staf CS dapat noti.'); ke('saya', r.id);
    } catch (e) {}
  };
}
function brPilih(p) { BR.p = p; BR.tambah = false; brLukis(); $('brX').focus(); }
function brHasil() {
  if (!$('brQ') || !$('brH')) return;
  const q = $('brQ').value.trim(), l = ptCari(q, 6);
  $('brH').innerHTML = !q ? '' : !PT ? '<div class="muted">Memuatkan senarai patient…</div>' : l.length ? '<div class="hsl">' + l.map((p, i) => '<button data-p="' + i + '"><b>' + esc(p[1]) + '</b><small>' + esc(ptSub(p)) + '</small></button>').join('') + '</div>' : '<div class="muted">Tak jumpa nama tu dalam data Kumodent.</div>';
  $('brH').querySelectorAll('[data-p]').forEach(b => b.onclick = () => { BR.teks = $('brX').value; brPilih(l[b.dataset.p]); });
}
