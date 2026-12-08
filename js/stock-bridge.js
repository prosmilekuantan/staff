// PROSmile Staf: skrin Stock dalam app guna kod yang sama dengan web app Stock.
// Satu-satunya beza: api() hantar ke server melalui API (bukan google.script.run).
api = function (fn, ...args) {
  busy(true);
  return psApi('stock', fn, args)
    .then(r => { busy(false); return r; })
    .catch(e => { busy(false); toast(String(e.message || e), true); throw e; });
};
