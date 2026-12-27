// Lab app · runtime kecil untuk templat mockup (.dc.html): {{binding}}, <sc-if>, <sc-for>, onClick / onChange.
// Templat dan logik diambil terus dari mockup supaya app = mockup. Dijana oleh build_lab.py.
class DCLogic {
  constructor(props) { this.props = props || {}; this.state = {}; }
  setState(o) { this.state = Object.assign({}, this.state, typeof o === 'function' ? o(this.state) : o); if (this._dc) this._dc.jadual(); }
}
const DC = (() => {
  const nilai = (ex, sc) => {
    ex = ex.trim(); if (ex === 'true') return true; if (ex === 'false') return false; if (/^-?\d+(\.\d+)?$/.test(ex)) return Number(ex);
    let v = sc; for (const p of ex.split('.')) { if (v == null) return undefined; v = v[p]; } return v;
  };
  const RX = /{{([^}]*)}}/g;
  const teks = (s, sc) => { const m = s.match(/^\s*{{([^}]*)}}\s*$/); if (m) return nilai(m[1], sc); return s.replace(RX, (_, e) => { const v = nilai(e, sc); return v == null || v === false ? '' : String(v); }); };
  const EV = { onclick: 'click', onchange: 'change', oninput: 'change' };
  function lukis(n, sc, out) {
    if (n.nodeType === 3) { if (n.data.indexOf('{{') < 0) out.push(document.createTextNode(n.data)); else { const v = teks(n.data, sc); out.push(document.createTextNode(v == null || v === false ? '' : String(v))); } return; }
    if (n.nodeType !== 1) return;
    const tag = n.localName;
    if (tag === 'sc-if') { if (teks(n.getAttribute('value') || '', sc)) for (const c of n.childNodes) lukis(c, sc, out); return; }
    if (tag === 'sc-for') { const L = teks(n.getAttribute('list') || '', sc) || [], as = n.getAttribute('as') || 'item';
      for (let i = 0; i < L.length; i++) { const s2 = Object.create(sc); s2[as] = L[i]; for (const c of n.childNodes) lukis(c, s2, out); } return; }
    const el = n.namespaceURI && n.namespaceURI !== 'http://www.w3.org/1999/xhtml' ? document.createElementNS(n.namespaceURI, n.tagName) : document.createElement(tag);
    for (const a of n.attributes) {
      const nm = a.name; if (nm.indexOf('hint-') === 0) continue;
      if (EV[nm]) { const f = teks(a.value, sc); if (typeof f === 'function') (el._h = el._h || {})[EV[nm]] = f; continue; }
      const v = a.value.indexOf('{{') >= 0 ? teks(a.value, sc) : a.value;
      if (v === false || v == null) continue; el.setAttribute(nm, v === true ? '' : String(v));
    }
    const kids = []; for (const c of n.childNodes) lukis(c, sc, kids); kids.forEach(k => el.appendChild(k));
    out.push(el);
  }
  function samakan(lama, baru) {
    for (const a of Array.from(lama.attributes)) if (!baru.hasAttribute(a.name)) lama.removeAttribute(a.name);
    for (const a of baru.attributes) if (lama.getAttribute(a.name) !== a.value) lama.setAttribute(a.name, a.value);
    lama._h = baru._h;
    if (lama.localName === 'input' || lama.localName === 'textarea' || lama.localName === 'select') {
      const v = baru.getAttribute('value'); if (v != null && lama.value !== v && document.activeElement !== lama) lama.value = v;
      if (lama.localName === 'textarea') { const t = baru.textContent; if (lama.value !== t && document.activeElement !== lama) lama.value = t; return; }
    }
    anak(lama, Array.from(baru.childNodes));
  }
  function anak(ibu, baru) {
    const lama = ibu.childNodes;
    for (let i = 0; i < baru.length; i++) {
      const o = lama[i], b = baru[i];
      if (!o) { ibu.appendChild(b); continue; }
      if (o.nodeType !== b.nodeType || (o.nodeType === 1 && o.tagName !== b.tagName)) { ibu.replaceChild(b, o); continue; }
      if (o.nodeType === 3) { if (o.data !== b.data) o.data = b.data; continue; }
      samakan(o, b);
    }
    while (lama.length > baru.length) ibu.removeChild(ibu.lastChild);
  }
  function pasang(akar, tplHtml, Cls, props) {
    const t = document.createElement('template'); t.innerHTML = tplHtml;
    const inst = new Cls(props || {});
    let tunggu = false;
    const lukisSemua = () => { tunggu = false; let v; try { v = inst.renderVals(); } catch (e) { console.error(e); akar.innerHTML = '<div style="padding:20px;font:14px system-ui">Ralat paparan: ' + String(e.message || e).replace(/</g, '&lt;') + '</div>'; return; } const out = []; for (const c of t.content.childNodes) lukis(c, v, out); anak(akar, out.filter(x => !(x.nodeType === 3 && !x.data.trim()))); };
    inst._dc = { jadual: () => { if (!tunggu) { tunggu = true; Promise.resolve().then(lukisSemua); } }, segera: lukisSemua };
    const cari = (e, jenis) => { let el = e.target; while (el && el !== akar) { if (el._h && el._h[jenis]) return el; el = el.parentNode; } return null; };
    akar.addEventListener('click', e => { const el = cari(e, 'click'); if (el) el._h.click(e); });
    const ubah = e => { const el = cari(e, 'change'); if (el) el._h.change(e); };
    akar.addEventListener('input', e => { const y = e.target.type; if (e.target.localName !== 'select' && y !== 'file' && y !== 'date') ubah(e); });
    akar.addEventListener('change', e => { if (e.target.localName === 'select' || e.target.type === 'date' || e.target.type === 'file') ubah(e); });
    lukisSemua(); return inst;
  }
  return { pasang };
})();
