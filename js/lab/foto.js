// Lab · gambar borang aligner: kecilkan dalam phone, upload terus, dan galeri untuk Planner.
const FOTO = {
  susun: ['Occlusal upper', 'Occlusal lower', 'Buccal right', 'Buccal left', 'Buccal front', 'Smile', 'Retracted smile', 'Profile right', 'Profile left', 'OPG'],
  /** Nama yang dipapar (nama simpanan kekal supaya kes lama masih boleh dibaca). */
  nama: s => ({Smile: 'Front, neutral smile', 'Retracted smile': 'Front, retracted smile'})[s] || s,
  /** Isi borang aligner dari Dr, satu perkara satu baris. */
  borang(k) { const f = k.f || {}, o = f.or || {}, t = Object.keys(o.teeth || {}); return ['Scan: ' + (f.sub === 'cloud' ? (f.cloud || 'scanner') + ' cloud' : 'physical model'), o.arch, o.ipr ? 'IPR ' + o.ipr : '', t.length ? t.map(n => n + ' ' + o.teeth[n]).join(', ') : '', (o.cc || []).join(', '), o.mid && (o.cc || []).indexOf('Midline Correction') >= 0 ? 'MIDLINE: ' + (o.mid === 'Others' ? o.midR : 'follow ' + o.mid.toLowerCase()) : '', f.nota].filter(Boolean); },
  /** Baca gambar → jpeg sisi panjang maksimum px. */
  async kecil(file, px, q) {
    let b; try { b = await createImageBitmap(file, {imageOrientation: 'from-image'}); } catch (e) { throw new Error('Cannot read ' + file.name + '. Use a JPG or PNG photo.'); }
    const k = Math.min(1, px / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q);
  },
  /** Upload satu gambar ke satu tempat (slot). ubah(slot, nilai) kemas kini borang. */
  async naik(file, slot, ubah, say) {
    let k = ''; try { k = await FOTO.kecil(file, 180, 0.6); ubah(slot, {k: k, t: '', s: 1}); const b = await FOTO.kecil(file, labLatihOn() ? 700 : 2000, labLatihOn() ? 0.5 : 0.85), r = await labApi('labFotoNaik', slot, 'image/jpeg', b.split(',')[1]); ubah(slot, {k: k, t: r.t}); }
    catch (e) { ubah(slot, k ? {k: k, t: '', x: 1} : null); say(/Fungsi tiada/.test(e.message) ? 'Server update needed: paste the new Pusat Lab files' : slot + ': ' + e.message); }
  },
  /** Beberapa gambar serentak, tiga satu masa. */
  async banyak(L, ubah, say) { const q = L.slice(); await Promise.all([0, 1, 2].map(async () => { while (q.length) { const x = q.shift(); await FOTO.naik(x[0], x[1], ubah, say); } })); },
  /** Tekan gambar yang dah ada: betulkan jenis, ganti atau buang. */
  ubah(slot, v, semua, aksi) {
    const d = labLapis('<h2>' + labE(FOTO.nama(slot)) + '</h2><img src="' + v.k + '" alt="" style="width:100%;max-height:44vh;object-fit:contain;background:#111;border-radius:12px;margin:10px 0"><label>This photo is<select data-s>' + semua.map(s => '<option value="' + labE(s) + '"' + (s === slot ? ' selected' : '') + '>' + labE(FOTO.nama(s)) + '</option>').join('') + '</select></label><div class="lbB"><button data-b>Remove</button><button class="g" data-x>Done</button></div>');
    d.querySelector('[data-x]').onclick = () => { const s = d.querySelector('[data-s]').value; d.tutup(); if (s !== slot) aksi.tukar(slot, s); }; d.querySelector('[data-b]').onclick = () => { d.tutup(); aksi.buang(slot); };
  },
  /** Galeri kes (Planner, Pusat Lab). Gambar kecil keluar dahulu, tekan untuk gambar penuh. */
  async galeri(k) {
    const d = labLapis('<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><div><h2>' + labE(k.p) + '</h2><p style="margin:0">' + labE(k.kod + ' · ' + k.dr) + '</p></div><button data-x style="min-height:42px;border:1px solid #ccc;border-radius:11px;background:#fff;font-weight:800;padding:0 14px">Close</button></div><div data-g style="margin-top:12px">Loading photos…</div>'); d.querySelector('.lbK').style.maxWidth = '860px'; d.querySelector('[data-x]').onclick = d.tutup;
    const G = d.querySelector('[data-g]'); let L; try { L = await labApi('labFoto', k.kod); } catch (e) { G.textContent = /Fungsi tiada/.test(e.message) ? 'Server update needed: paste the new Pusat Lab files' : e.message; return; }
    if (!L.length) { G.textContent = 'No photos in this case.'; return; }
    const penuh = FOTO.simpan[k.kod] = FOTO.simpan[k.kod] || {}; let i = -1;
    const grid = () => { i = -1; G.innerHTML = '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px">' + L.map((f, n) => '<button data-n="' + n + '" style="border:0;background:none;padding:0;text-align:left;font:inherit;cursor:pointer">' + (f.k ? '<img src="' + f.k + '" alt="" style="display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:#ddd;border-radius:10px">' : '<span style="display:block;aspect-ratio:4/3;background:#ddd;border-radius:10px"></span>') + '<span style="font-weight:700;font-size:13px">' + labE(FOTO.nama(f.s)) + '</span></button>').join('') + '</div>'; G.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => buka(Number(b.dataset.n)); }); };
    const buka = async n => { i = (n + L.length) % L.length; const f = L[i], ini = i; G.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px"><button data-a class="ft-b">All photos</button><b>' + labE(FOTO.nama(f.s)) + ' · ' + (i + 1) + ' of ' + L.length + '</b><a data-dl class="ft-b" hidden>Download</a></div><img alt="' + labE(f.s) + '" src="' + (penuh[f.id] || f.k) + '" style="width:100%;max-height:62vh;object-fit:contain;background:#111;border-radius:12px"><div style="display:flex;gap:8px;margin-top:8px"><button data-p class="ft-b" style="flex:1">‹ Previous</button><button data-t class="ft-b" style="flex:1">Next ›</button></div>';
      G.querySelector('[data-a]').onclick = grid; G.querySelector('[data-p]').onclick = () => buka(i - 1); G.querySelector('[data-t]').onclick = () => buka(i + 1);
      if (!penuh[f.id]) try { penuh[f.id] = await labApi('labFailAmbil', k.kod, f.id); } catch (e) { return; } if (i !== ini || !G.isConnected) return; if (/^data:image/.test(penuh[f.id])) { G.querySelector('img').src = penuh[f.id]; const a = G.querySelector('[data-dl]'); a.href = penuh[f.id]; a.download = k.kod + ' ' + f.s + '.jpg'; a.hidden = false; } };
    grid();
  },
  simpan: {}
};
{ const c = document.createElement('style'); c.textContent = '.ft-b{min-height:42px;border:1px solid #ccc;border-radius:11px;background:#fff;color:#111;font:800 14px Inter,system-ui,sans-serif;padding:0 14px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}.ft-b[hidden]{display:none}'; document.head.appendChild(c); }
