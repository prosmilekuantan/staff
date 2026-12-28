// V91: Accounting › Ringkasan (phone, owner & Ruby). Status sahaja: Daily sale (CSV masuk, tutup hari) · Gaji Dr (CSV masuk, semakan Dr).
// Kerja penuh (upload CSV Kumodent, tutup hari, semak Gaji Dr) di laptop. Data: Pusat 66_AkaunRingkas.gs.
V.akaunr = {get tab() { return PS.win() === 'owner' ? 'laporan' : 'sales'; }, async render() {
  page(bar('Accounting', 'Ringkasan 14 hari') + '<div class="view"><div class="card muted">Memuat…</div></div>');
  let o; try { o = await psApi('pusat', 'akaunRingkas', []); } catch (e) {
    return page(bar('Accounting') + '<div class="view"><div class="card">' + esc(/Fungsi tiada|tidak dikenali|Unknown/i.test(e.message) ? 'Server Pusat belum v67. Paste dan deploy dulu (laptop).' : e.message) + '</div></div>'); }
  const H = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'], tk = d => { const x = new Date(d + 'T00:00:00'); return H[x.getDay()] + ' ' + Number(d.slice(8)) + '/' + Number(d.slice(5, 7)); };
  const ok = t => '<span class="arok">✓ ' + t + '</span>', no = t => '<span class="arno">' + t + '</span>', kel = t => '<span class="arkl">' + t + '</span>';
  const drT = x => { const s = x.dr, n = k => s[k] || 0, L = [];
    if (!x.drCsv && !Object.keys(s).length) return no('CSV belum');
    if (n('Approved') + n('Closed')) L.push(ok((n('Approved') + n('Closed')) + ' Dr approved'));
    if (n('Hantar')) L.push(kel(n('Hantar') + ' tunggu Dr'));
    if (n('Dispute')) L.push(no(n('Dispute') + ' dispute'));
    if (n('Calculating')) L.push(kel(n('Calculating') + ' belum hantar'));
    return L.join(' ') || ok('CSV masuk'); };
  const jlT = x => /Klinik tutup/.test(x.tutup) ? '<span class="arkl">Klinik tutup</span>' : (x.csv ? ok('CSV ' + x.csv + ' bayaran') : no('CSV belum')) + ' ' + (x.tutup === 'Tutup' ? ok('Tutup hari') : no('Belum tutup'));
  const bel = o.hari.filter(x => !/Klinik tutup/.test(x.tutup) && (!x.csv || x.tutup !== 'Tutup')).length, dsp = o.hari.reduce((a, x) => a + (x.dr.Dispute || 0), 0);
  page(bar('Accounting', 'Ringkasan 14 hari') + '<div class="view">' +
    '<div class="card"><b>' + (bel ? bel + ' hari daily sale belum lengkap' : '✓ Daily sale lengkap') + '</b>' + (dsp ? '<div style="color:#b91c1c;font-weight:700">' + dsp + ' dispute Gaji Dr</div>' : '') +
    '<div class="muted">Upload CSV Kumodent, tutup hari dan semak Gaji Dr dibuat di laptop (app Admin).</div></div>' +
    '<div class="card arl">' + o.hari.map(x => '<div class="arr"><div class="ard">' + tk(x.d) + '</div><div class="arb"><div><small>Daily sale</small>' + (o.ledger ? jlT(x) : no('—')) + '</div><div><small>Gaji Dr</small>' + (o.gajiDr ? drT(x) : no('—')) + '</div></div></div>').join('') + '</div></div>' +
    '<style>.arl{padding:4px 12px}.arr{display:flex;gap:10px;padding:9px 0;border-bottom:1px solid #f0f0f0}.ard{width:70px;flex:none;font-weight:800;font-size:13.5px}.arb{flex:1;display:flex;flex-direction:column;gap:4px}.arb small{display:inline-block;width:62px;color:#888;font-size:11px}' +
    '.arok,.arno,.arkl{display:inline-block;font-size:11.5px;font-weight:800;padding:2px 7px;border-radius:99px;margin:1px 2px 1px 0}.arok{background:#dcfce7;color:#166534}.arno{background:#fee2e2;color:#991b1b}.arkl{background:#fef3c7;color:#92400e}</style>');
}};
