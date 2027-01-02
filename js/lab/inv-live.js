// Invoice maker (Owner app › Resit › Invoice) · templat & logik dari mockup Invoice.dc.html, data dari Pusat 61_Invois.gs.
const INV_LATIH = typeof psLatihOn === 'function' && psLatihOn();
class InvLive extends InvBase {
  constructor(p) {
    super(p);
    if (!INV_LATIH) { this.state = Object.assign({}, this.state, { inv: [], fav: [] }); this._muat(); }
  }
  async _muat() { try { this._terima(await psApi('pusat', 'invMuat', [])); } catch (e) { this.say('Cannot load: ' + e.message); } }
  // V200: bayarT = tarikh bayaran (server: InvoisTarikh.gs)
  _terima(d, lihatNo) { const lama = this.state.lihat;
    d.inv = d.inv.map(x => Object.assign({}, x, { bayarT: x.bayar ? (d.bayarT || {})[x.no] || (/^\d{4}-\d\d-\d\d$/.test(x.bayar) ? x.bayar : '') : '' }));
    if (!lihatNo && lama) lihatNo = lama.no;
    this._diam = true; const o = { inv: d.inv, fav: d.fav, syarikat: d.syarikat }; if (lihatNo) o.lihat = d.inv.find(x => x.no === lihatNo) || null; super.setState(o); this._diam = false; }
  setState(o) {
    const prev = this.state; super.setState(o); if (this._diam || INV_LATIH) return; const now = this.state;
    if (prev.inv !== now.inv) {
      const ada = {}; prev.inv.forEach(x => { ada[x.no] = x; });
      const baru = now.inv.find(x => !ada[x.no]);
      if (baru) { psApi('pusat', 'invSimpan', [baru, now.fav]).then(d => { this._terima(d, d.no); this.say('Invoice ' + d.no + ' saved'); this._semakT(d, baru); }).catch(e => { this.say('Not saved: ' + e.message); this._muat(); }); return; }
      const kini = {}; now.inv.forEach(x => { kini[x.no] = 1; }); const buang = prev.inv.find(x => !kini[x.no]);
      if (buang) { psApi('pusat', 'invPadam', [buang.no]).then(d => this._terima(d)).catch(e => { this.say('Not deleted: ' + e.message); this._muat(); }); return; }
      const ubah = now.inv.find(x => ada[x.no] && (!!ada[x.no].bayar !== !!x.bayar || (ada[x.no].bayarT || '') !== (x.bayarT || '')));
      if (ubah) psApi('pusat', 'invBayar', [ubah.no, !!ubah.bayar, ubah.bayarT || '']).then(d => { this._terima(d); this._semakT(d, ubah); }).catch(e => { this.say('Not saved: ' + e.message); this._muat(); });
    }
  }
  // Server lama (InvoisTarikh.gs belum dipasang) simpan tarikh hari ini: beritahu, jangan senyap.
  _semakT(d, x) { if (!d.bayarT && x.bayar && x.bayarT && x.bayarT !== new Date(Date.now() + 288e5).toISOString().slice(0, 10)) this.say('Saved as paid TODAY. Chosen date needs the InvoisTarikh.gs server file.'); }
  async _pdf(inv) {
    if (INV_LATIH) { this.say('Practice mode: no PDF'); return null; }
    this.say('Preparing PDF…');
    const b64 = await psApi('pusat', 'invPdf', [inv.no]), bin = atob(b64), u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new File([u], inv.no + '.pdf', { type: 'application/pdf' });
  }
  async kongsi(inv) {
    try { const f = await this._pdf(inv); if (!f) return;
      if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: inv.no, text: 'Invoice ' + inv.no });
      else { this._simpan(f); this.say('Sharing not supported here · PDF downloaded'); } }
    catch (e) { if (e.name !== 'AbortError') this.say('Cannot share: ' + e.message); }
  }
  async muat(inv) { try { const f = await this._pdf(inv); if (f) this._simpan(f); } catch (e) { this.say('Cannot download: ' + e.message); } }
  _simpan(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }
  keResit() { location.href = 'staf.html#resit'; }
  renderVals() { const v = super.renderVals(); v.stripOn = false; return v; }
}
