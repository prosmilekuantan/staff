// PROSmile Staf: to-do saya. Saya (tambah sendiri) / Dari Dr / Auto (sistem).
let TD = [];
V.todo = {async render() { TD = await api('listTodo'); tdDraw(); }};
function tdDraw() {
  const left = TD.filter(x => !x.siap).length;
  const tag = d => d === 'Dr' ? '<span class="chip dark" style="margin:0">Dari Dr</span>' : d === 'Auto' ? '<span class="chip" style="margin:0">Auto</span>' : '<span class="chip" style="margin:0;background:#ededef;color:#333">Saya</span>';
  page(bar('To-do list', left + ' belum settle') + '<div class="view">' +
    '<div class="row"><input class="in" id="tdNew" maxlength="200" placeholder="Tambah to-do saya…" style="flex:1"><button class="btn" style="width:auto;padding:0 16px" onclick="tdAdd()">Tambah</button></div>' +
    (TD.length ? TD.map(x => '<button class="tick' + (x.siap ? ' done' : '') + '" style="background:#fff;opacity:' + (x.siap ? .6 : 1) + '" onclick="tdTog(\'' + x.id + '\')"><span class="bx">' + (x.siap ? '✓' : '') + '</span>' +
      '<span style="flex:1"><span class="v">' + esc(x.t) + '</span><br><span class="row" style="font-size:11px;margin-top:4px">' + tag(x.dari) +
      '<span class="small">' + (x.siap ? 'Siap ' + esc(x.siap.slice(8, 10) + '/' + Number(x.siap.slice(5, 7)) + ' ' + jam(x.siap.slice(11))) : esc(x.due || 'Tiada tarikh')) + '</span></span></span></button>').join('')
      : '<div class="empty">Tiada to-do. Tambah di atas.</div>') +
    '<div class="small">To-do <b>dari Dr</b> diberi oleh Dr. Bila anda tick, Dr dapat tahu siap pukul berapa. To-do yang dah siap hilang selepas 7 hari.</div></div>');
}
async function tdAdd() { const v = $('tdNew').value.trim(); if (!v) return; TD = await api('addTodo', v, ''); tdDraw(); bumpTodo(); }
async function tdTog(id) { TD = await api('toggleTodo', id); tdDraw(); bumpTodo(); }
function bumpTodo() { if (HOME) { HOME.todo.open = TD.filter(x => !x.siap).length; HOME.todo.dr = TD.filter(x => !x.siap && x.dari === 'Dr').length; } }
