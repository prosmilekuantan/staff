// ui_queue — Queue manager (Manager / Owner).
// ---------- Queue manager ----------
function renderQueue(){let q=queue();
 $('main').innerHTML=`${header('Queue manager','Lead yang 3 kali no response dan dihantar oleh staf. Tutup (Terminate) atau teruskan contact.')}
 <section class="card">${q.length?`<div class="tablewrap"><table class="t5 clickrows"><thead><tr><th>Lead</th><th>Source · Rawatan</th><th>Sebab</th><th>No resp.</th><th>Tindakan</th></tr></thead><tbody>${q.map(x=>`<tr><td data-lp="${x.id}">${patientCell(x)}</td><td>${esc(x.source)}<div class="small">${esc(x.interest)}</div></td><td>${esc(x.queue)}</td><td>${dots(x.nr)}</td><td class="act"><button class="primary" data-qc="${x.id}">Tutup rekod</button> <button data-qk="${x.id}">Teruskan</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Queue kosong.</div>'}</section>`;
 document.querySelectorAll('[data-qc]').forEach(b=>b.onclick=()=>act('queueDecision',b.dataset.qc,'close').then(()=>toast('Ditutup · Terminated')).catch(()=>{}));
 document.querySelectorAll('[data-qk]').forEach(b=>b.onclick=()=>act('queueDecision',b.dataset.qk,'continue').then(()=>toast('Counter direset')).catch(()=>{}));
 document.querySelectorAll('[data-lp]').forEach(r=>r.onclick=()=>leadProfile(r.dataset.lp));
}
