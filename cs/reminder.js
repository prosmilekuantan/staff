let remShowConf=false;
// ui_reminder — tab Reminder esok dalam Daily Dashboard. WhatsApp → Send → tick. Tersilap? Undo.
function remLink(r){let p=normPhone(r.phone);if(p.length<9)return'';
 let t=String(S.cfg.waTemplateReminder||'').replaceAll('{nama}',firstName(r.name)).replaceAll('{rawatan}',cleanSvc(r.service)).replaceAll('{tarikh}',fmt(r.date)).replaceAll('{masa}',fmtTime(r.time));
 return H+'wa.me/6'+p+'?text='+encodeURIComponent(t)}
function fmtTime(t){let [h,m]=String(t||'').split(':').map(Number);if(isNaN(h))return t||'';let ap=h>=12?'petang':'pagi';if(h>=19)ap='malam';let h12=h>12?h-12:h;return `${h12}:${String(m||0).padStart(2,'0')} ${ap}`}
// Dipanggil dari Daily Dashboard (tab Reminder esok)
// Kumpul ikut Dr: baris tajuk "Dr Nur Yasrin · 5", kemudian senarai (pesakit baru dulu, ikut masa)
const drName=d=>'Dr '+String(d||'Tiada Dr').split(' ').slice(0,2).join(' ').toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase());
function byDr(list,row){let g={};list.forEach(r=>{(g[r.doctor]=g[r.doctor]||[]).push(r)});
 return Object.keys(g).sort((a,b)=>g[b].length-g[a].length||a.localeCompare(b)).flatMap(d=>[`<tr class="drrow"><td colspan="5">${esc(drName(d))} <span class="count">${g[d].length}</span></td></tr>`,...g[d].sort((a,b)=>(b.kType==='Lead')-(a.kType==='Lead')||String(a.time).localeCompare(String(b.time))).map(row)])}
function remBody(){let d=tmrw(),R=(S.reminders||[]).filter(r=>r.date===d&&!/cancel|no\s*show/i.test(r.kStatus)).sort((a,b)=>String(a.time).localeCompare(String(b.time)));
 let pend=R.filter(r=>!/confirm/i.test(r.kStatus)).sort((a,b)=>(b.kType==='Lead')-(a.kType==='Lead')||String(a.time).localeCompare(String(b.time))),conf=R.filter(r=>/confirm/i.test(r.kStatus)),notSent=pend.filter(r=>!r.sentOn),newPt=pend.filter(r=>r.kType==='Lead');
 let row=r=>{let w=remLink(r),s=!!r.sentOn;return `<tr class="${s?'task-done':''}"><td><b>${esc(r.name)}</b>${r.kType==='Lead'?' <span class="pill orange">Pesakit baru</span>':''}<div class="small">${esc(r.phone)} · ${esc(r.bref)}</div></td><td>${esc(cleanSvc(r.service))}<div class="small">${RM(r.value)}</div></td><td><div class="due">${esc(fmtTime(r.time))}</div><div class="small">${esc(r.kStatus)}</div></td><td>${r.remarks?`<span class="small">${esc(r.remarks)}</span>`:'—'}</td><td class="act">${w&&!s?`<a class="wa" href="${w}" target="_blank" data-rgo="${r.bref}">WhatsApp</a>`:(s?`<span class="small">✓ ${esc(r.sentBy)}</span>`:'<span class="small">Tiada no.</span>')} ${s?`<button data-rs2="${r.bref}">↶ Undo</button>`:`<button class="donecircle" title="Dah hantar" data-rs2="${r.bref}"></button>`}</td></tr>`};
 let cols=['Pesakit','Rawatan','Masa · status','Remarks','Tindakan'];
 return `<div class="kpis kpis3"><div class="kpi yellow"><div class="label">Pending (perlu reminder)</div><div class="value">${pend.length}</div><div class="small">${notSent.length} belum dihantar</div></div><div class="kpi blue"><div class="label">Pesakit baru (Lead)</div><div class="value">${newPt.length}</div><div class="small">paling berisiko FTA</div></div><div class="kpi green"><div class="label">Dah confirm</div><div class="value">${conf.length}</div><div class="small">tiada tindakan</div></div></div>
 <section class="card"><h3>Pending <span class="count">${pend.length}</span></h3><p class="muted">Disusun ikut Dr, pesakit baru di atas. Yang masih tak balas sampai esok: kaunter call 10 minit sebelum masa appointment.</p>${pend.length?table(cols,byDr(pend,row)):`<div class="empty">${R.length?'Semua dah confirm. 👍':'Tiada data untuk esok. Upload report Kumodent (semalam hingga esok).'}</div>`}</section>
 <section class="card"><div class="cardhead"><h3>Dah confirm <span class="count">${conf.length}</span></h3><button class="chip" id="rtog">${remShowConf?'Sembunyi':'Tunjuk'}</button></div>${remShowConf&&conf.length?table(cols,byDr(conf,row)):''}</section>`;
}
function bindRem(){let R=S.reminders||[];
 if($('rtog'))$('rtog').onclick=()=>{remShowConf=!remShowConf;render()};
 document.querySelectorAll('[data-rs2]').forEach(b=>b.onclick=()=>{let r=R.find(x=>x.bref===b.dataset.rs2);act('markReminder',r.bref,!r.sentOn).then(()=>toast(r.sentOn?'Undo · kembali belum dihantar':'Reminder ditanda dihantar')).catch(()=>{})});
 document.querySelectorAll('[data-rgo]').forEach(a=>a.addEventListener('click',()=>{let r=R.find(x=>x.bref===a.dataset.rgo);if(r&&!r.sentOn)setTimeout(()=>act('markReminder',r.bref,true).then(()=>toast('WhatsApp dibuka · ditanda dihantar (boleh Undo)')).catch(()=>{}),300)}));
}
