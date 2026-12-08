// PROSmile Staf: skrin CS dalam app guna kod yang sama dengan web app CS.
// Satu-satunya beza: call() hantar ke server melalui API (bukan google.script.run).
call = function (fn, ...args) { return psApi('cs', fn, args); };
