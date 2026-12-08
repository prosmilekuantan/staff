// ui_dashboard — Daily Dashboard: Sesi Pagi / Petang, No response, Responsive.
// ---------- Daily Dashboard ----------
// Box yang dipilih: default box 1 (kerja yang belum siap). Tarikh hanya untuk box sejarah.
let dashF={pagi:'pend',petang:'wait'},dashDate={pagi:'',petang:''},dayLog={};
const wasNR=x=>x.updOn===S.today&&(x.lastRes==='NR'||(!x.lastRes&&Number(x.nr)>0));
const RMsum=a=>RM(a.reduce((n,l)=>n+Number(l.revenue||0),0));
function kbox(key,l,v,c,sub){let on=dashF[win]===key;return `<button class="kpi ${c} ${on?'sel':''}" data-kf="${key}"><div class="label">${l}</div><div class="value">${v}</div>${sub?`<div class="small">${sub}</div>`:''}</button>`}
function datePick(){let d=dashDate[win]||S.today;return `<label class="small datepick">Tarikh <input type="date" id="dd" value="${d}" max="${S.today}"></label>`}
function table(cols,rows){return `<div class="tablewrap"><table class="t5"><thead><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`}
function listCard(title,n,note,body,withDate){return `<section class="card"><div class="cardhead"><h3>${title} <span class="count">${n}</span></h3>${withDate?datePick():''}</div>${note?`<p class="muted">${note}</p>`:''}${body}</section>`}
// Tarikh lepas: baca dari server (Trail), read-only
function pastCard(title,kind){let d=dashDate[win],L=dayLog[d];
 if(!L){call('getDayLog',d).then(r=>{dayLog[d]=r;render()}).catch(e=>toast(String(e.message||e)));return listCard(title,'…','',`<div class="empty">Memuatkan ${fmt(d)}…</div>`,true)}
 let pick=kind==='sent'?Object.entries(L.sent):Object.entries(L.res).filter(([,v])=>kind==='rec'||v.kind==='APPT');
 let rows=pick.map(([id,v])=>{let x=L.leads.find(l=>l.id===id)||{id,name:id,revenue:0};return `<tr><td>${patientCell(x)}</td><td>${x.id?modTag(x):''} · ${esc(x.interest||'')}</td><td>${kind==='sent'?'Dihantar':esc(v.act)}<div class="small">${v.at}</div></td><td>${esc(v.by)}</td><td>${x.status?pill(x.status):'—'}</td></tr>`});
 return listCard(`${title} · ${fmt(d)}`,rows.length,'Rekod tarikh lepas (lihat sahaja). Status = keadaan lead sekarang.',rows.length?table(['Pesakit','Sebab contact','Tindakan','Oleh','Status sekarang'],rows):'<div class="empty">Tiada rekod pada tarikh ini.</div>',true)}
// Tugasan dari report Kumodent: upload (semalam → esok), Semak No Show, Reminder esok
const remPend=()=>(S.reminders||[]).filter(r=>r.date===tmrw()&&/pending/i.test(r.kStatus)&&!r.sentOn).length;
function kumoCard(){let sm=(S.fta||[]).filter(x=>x.status==='Semak').length,rm=remPend(),any=(S.reminders||[]).some(r=>r.date===tmrw());
 return `<section class="card"><div class="cardhead"><h3>Tugasan dari Kumodent</h3><button class="primary" id="kup">⬆ Upload report Kumodent</button></div>${!any?'<div class="check no">! Belum upload hari ini: Kumodent → Appointments Detailed → <b>semalam hingga esok</b> → CSV</div>':'<div class="check ok">✓ Report esok dah diupload</div>'}${sm?`<div class="check no">! ${sm} No Show perlu disemak <button class="chip" data-goto="fta">Buka FTA</button></div>`:''}${rm&&win!=="reminder"?`<div class="check no">! ${rm} reminder esok belum dihantar <button class="chip" data-win="reminder">Buka Reminder</button></div>`:''}</section>`}
function bindDash(){document.querySelectorAll('[data-win]').forEach(b=>b.onclick=()=>{win=b.dataset.win;render()});$('qa').onclick=quickAdd;$('kup').onclick=uploadModal;document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>{page=b.dataset.goto;render()})}
function renderDashboard(){
 let list=contactList(),pend=list.filter(l=>l.sentOn!==S.today),od=pend.filter(l=>l.next&&l.next<S.today),sent=sentToday(),toUpd=sent.filter(l=>l.updOn!==S.today),nl=newLeads();
 let head=`${header(`Selamat datang, ${esc(S.me.name)}`,'Pagi: hantar mesej kepada semua dalam senarai. Petang: rekod siapa respon dan siapa tak.')}
 <div class="winswitch"><button class="${win==='pagi'?'on':''}" data-win="pagi">☀ Sesi Pagi <span>10:00–11:00 · hantar</span></button><button class="${win==='petang'?'on':''}" data-win="petang">🌙 Sesi Petang <span>5:30–6:30 · update respon${toUpd.length?` · ${toUpd.length} menunggu`:''}</span></button><button class="${win==='reminder'?'on':''}" data-win="reminder">🔔 Reminder esok <span>${fmt(tmrw())}${remPend()?` · ${remPend()} belum dihantar`:''}</span></button></div>
 ${nl.length?`<section class="card newlead"><h3>⚡ Lead baru — belum dicontact <span class="count">${nl.length}</span></h3>${nl.map(x=>`<div class="dmrow"><div><b>${esc(x.name)}</b> ${heat(x)} · <span class="small">${esc(x.source)} · ${esc(x.interest)}</span><div class="small">Didaftar ${fmtTs(x.createdAt)} oleh ${esc(x.createdBy)}${x.chatAt?` · chat ${esc(x.chatAt)}`:''}</div></div><div class="act">${contactBtn(x)} <button data-sent="${x.id}">Dah hantar</button></div></div>`).join('')}</section>`:''}
 <div class="btnrow"><button id="qa" class="primary">＋ Quick Add lead</button></div>${kumoCard()}`;
 let f=dashF[win],past=dashDate[win]&&dashDate[win]!==S.today,body='';
 if(win==='reminder'){$('main').innerHTML=head+remBody();bindRem();bindDash();return}
 if(win==='pagi'){
  let pendRow=x=>`<tr class="${x.next&&x.next<S.today?'row-overdue':''}"><td>${patientCell(x)}</td><td>${modTag(x)} · ${esc(x.interest)}<div class="small">${esc(x.source)}</div></td><td>${dueCell(x.next||S.today)}</td><td>${dots(x.nr)}</td><td class="act">${contactBtn(x)} <button class="donecircle" title="Dah hantar" data-sent="${x.id}"></button></td></tr>`;
  let boxes=`<div class="kpis kpis3 kpiclick">${kbox('pend','Perlu dihantar',pend.length,'yellow',`${od.length} overdue`)}${kbox('sent','Dah hantar pagi ini',sent.length,'green','klik untuk lihat / undo')}${kbox('rm','Potential Revenue',RMsum(pend),'blue','nilai lead belum dihantar')}</div>`;
  if(f==='pend')body=listCard('Perlu dihantar',pend.length,'Merah = overdue. Tekan butang WhatsApp / DM (mesej dah siap ditaip) → hantar → tekan bulatan <b>Dah hantar</b>. Yang dah dihantar akan pindah ke box <b>Dah hantar pagi ini</b>.',pend.length?table(['Pesakit','Sebab contact','Due','No resp.','Tindakan'],pend.map(pendRow)):'<div class="empty">Semua dah dihantar. 👍</div>');
  if(f==='rm'){let r=[...pend].sort((a,b)=>b.revenue-a.revenue);body=listCard('Belum dihantar · ikut nilai tertinggi',r.length,'Hantar yang paling tinggi nilai dulu.',r.length?table(['Pesakit','Sebab contact','Due','No resp.','Tindakan'],r.map(pendRow)):'<div class="empty">Semua dah dihantar. 👍</div>')}
  if(f==='sent')body=past?pastCard('Dah hantar','sent'):listCard('Dah hantar pagi ini',sent.length,'Tersalah tanda? Tekan <b>Undo</b> — lead kembali ke Perlu dihantar.',sent.length?table(['Pesakit','Sebab contact','Dihantar oleh','No resp.','Tindakan'],sent.map(x=>`<tr><td>${patientCell(x)}</td><td>${modTag(x)} · ${esc(x.interest)}<div class="small">${esc(x.source)}</div></td><td>${esc(x.sentBy)}</td><td>${dots(x.nr)}</td><td class="act">${x.updOn===S.today?'<span class="small">Respon dah direkod</span>':`<button data-undo="${x.id}">↶ Undo</button>`}</td></tr>`)):'<div class="empty">Belum ada yang dihantar hari ini.</div>',true);
  $('main').innerHTML=head+boxes+body;
 } else {
  let rec=ALL().filter(l=>l.updOn===S.today&&l.sentOn===S.today),nNR=rec.filter(wasNR).length,nR=rec.length-nNR;
  let appt=ALL().filter(l=>l.status==='Appointment Set'&&l.updOn===S.today);
  let noPhone=S.leads.filter(l=>l.status==='Engaging'&&!isHot(l));
  let checks=[[toUpd.length===0,'Semua yang dihantar hari ini dah direkod respon',`${toUpd.length} lead belum direkod respon`],[pend.length===0,'Semua dalam senarai hari ini dah dihantar',`${pend.length} lead belum dihantar`],[nl.length===0,'Semua lead baru dah dicontact',`${nl.length} lead baru belum dicontact`],[noPhone.length===0,'Semua lead aktif ada no. telefon (Hot)',`${noPhone.length} lead masih Warm — cuba dapatkan no. telefon`],[null,'',"Kumodent: report <b>Appointments Detailed</b> dah diupload, No Show dah disemak, reminder esok dah dihantar?"],[null,'','Inbox FB / IG / WhatsApp: ada chat baru yang belum didaftar? Quick Add sebelum balik.']];
  let pot=sent.reduce((n,l)=>n+l.revenue,0),got=appt.reduce((n,l)=>n+l.revenue,0),pct=pot?Math.round(got/pot*100):0;
  let boxes=`<div class="kpis kpis3 kpiclick">${kbox('wait','Menunggu update',toUpd.length,toUpd.length?'yellow':'green','')}${kbox('rec','Respon direkod hari ini',rec.length,'green',`Responsive ${nR} · No response ${nNR}`)}${kbox('appt','Potential revenue covered',`<span class="frac">${RM(got)} <i>/ ${RM(pot)}</i></span>`,'blue',`${pct}% · ${appt.length} appointment set`)}</div>`;
  let resCell=x=>wasNR(x)?`<span class="small">✓ No response ${x.nr}/3</span> <button class="chip" data-rs="${x.id}">Tukar → Responsive</button>`:`<span class="small">✓ ${esc(x.lastRes||x.status)}</span>`;
  let row=(x,last)=>`<tr><td>${patientCell(x)}</td><td>${modTag(x)} · ${esc(x.interest)}</td><td><div class="due">${fmt(x.sentOn)}</div><div class="small">${esc(x.sentBy)}</div></td><td>${dots(x.nr)}</td><td class="act">${last(x)}</td></tr>`;
  let cols=['Pesakit','Sebab contact','Dihantar','No resp.','Respon'];
  if(f==='wait')body=listCard('Menunggu update',toUpd.length,'Dua pilihan: <b>Responsive</b> (pilih kumpulan & sebab) atau <b>No response</b> (termasuk blue tick). Yang dah direkod pindah ke box <b>Respon direkod</b>.',toUpd.length?table(cols,toUpd.map(x=>row(x,x=>`<button class="primary" data-rs="${x.id}">Responsive</button> <button data-nr="${x.id}">No response</button>`))):'<div class="empty">Semua dah direkod. 👍</div>');
  if(f==='rec')body=past?pastCard('Respon direkod','rec'):listCard('Respon direkod hari ini',rec.length,'Tersalah tekan No response, atau pesakit balas lewat? Tekan <b>Tukar → Responsive</b>.',rec.length?table(cols,rec.map(x=>row(x,resCell))):'<div class="empty">Belum ada respon direkod hari ini.</div>',true);
  if(f==='appt')body=past?pastCard('Appointment Set','appt'):listCard('Appointment Set hari ini',appt.length,`${RM(got)} daripada ${RM(pot)} potential revenue lead yang dihantar hari ini.`,appt.length?table(['Pesakit','Sebab contact','Appointment','Nilai','Oleh'],appt.map(x=>`<tr><td>${patientCell(x)}</td><td>${modTag(x)} · ${esc(x.interest)}</td><td><div class="due">${fmt(x.apptDate)}</div></td><td>${RM(x.revenue)}</td><td>${esc(x.sentBy||x.createdBy)}</td></tr>`)):'<div class="empty">Belum ada appointment hari ini.</div>',true);
  $('main').innerHTML=head+boxes+body+`<section class="card"><h3>Checklist tutup hari</h3>${checks.map(([ok,g,b])=>ok===null?`<div class="check info">☐ ${b}</div>`:`<div class="check ${ok?'ok':'no'}">${ok?'✓':'!'} ${ok?g:b}</div>`).join('')}</section>`;
 }
 bindDash();
 document.querySelectorAll('[data-kf]').forEach(b=>b.onclick=()=>{dashF[win]=b.dataset.kf;dashDate[win]='';render()});
 if($('dd'))$('dd').onchange=e=>{let v=e.target.value;dashDate[win]=v&&v<=S.today?v:'';render()};
 document.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>act('markSent',b.dataset.undo,false,'').then(()=>toast('Undo · kembali ke Perlu dihantar')).catch(()=>{}));
 bindRowActions();
}
function bindRowActions(){
 document.querySelectorAll('[data-go]').forEach(a=>a.addEventListener('click',()=>{let [id,via]=a.dataset.go.split('|');let x=rec(id);if(x&&x.sentOn!==S.today)setTimeout(()=>act('markSent',id,true,via).catch(()=>{}),400)}));
 document.querySelectorAll('[data-sent]').forEach(b=>b.onclick=()=>{let x=rec(b.dataset.sent);act('markSent',x.id,x.sentOn!==S.today,'').then(()=>toast(x.sentOn!==S.today?'Ditanda dah hantar':'Dibatalkan')).catch(()=>{})});
 document.querySelectorAll('[data-nr]').forEach(b=>b.onclick=()=>noResp(b.dataset.nr));
 document.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>respModal(b.dataset.rs));
}
function noResp(id){let x=rec(id);if(Number(x.nr)+1>=3)return thirdModal(x);act('noResponse',id,null,null).then(()=>{let y=rec(id);toast(`No response ${y.nr}/3 · contact semula ${fmt(y.next)}`)}).catch(()=>{})}
function thirdModal(x){
 let reasons=['3 kali no response',...S.cfg.respGroups.filter(g=>g.close==='Terminated').flatMap(g=>g.opts)];
 modal(`<h2>No response kali ke-3 · ${esc(x.name)}</h2><p class="muted">${dots(3)}</p><p>Lead ni nak buat apa?</p><div class="grpbtns"><button type="button" class="grp g-yellow" data-t="mgr">Hantar ke manager<span>manager decide</span></button><button type="button" class="grp g-grey" data-t="term">Terminate<span>tutup rekod sekarang</span></button></div><div class="field hidden" id="w-tr3" style="margin-top:12px"><label>Sebab terminate *</label><select id="tr3">${reasons.map(r=>`<option>${esc(r)}</option>`).join('')}</select></div>`,
 [{text:'Batal',fn:closeModal},{text:'Simpan',primary:true,fn:()=>{let c=document.querySelector('.grp.on')?.dataset.t;if(!c)return toast('Pilih tindakan');act('noResponse',x.id,{act:c,reason:$('tr3').value},null).then(()=>{closeModal();toast(c==='mgr'?'Dihantar ke queue manager':'Terminated')}).catch(()=>{})}}]);
 document.querySelectorAll('.grp').forEach(b=>b.onclick=()=>{document.querySelectorAll('.grp').forEach(z=>z.classList.remove('on'));b.classList.add('on');$('w-tr3').classList.toggle('hidden',b.dataset.t!=='term')});
}
function respModal(id){let x=rec(id),gs=S.cfg.respGroups,preset=nextOpen(addDays(S.today,S.cfg.cadence[0]));
 modal(`<h2>Responsive · ${esc(x.name)}</h2><p class="muted">${modTag(x)} · ${esc(x.interest)} · ${esc(x.source)}</p><label class="small"><b>Kumpulan respon *</b></label><div class="grpbtns">${gs.map((g,i)=>`<button type="button" class="grp g-${g.c}" data-g="${i}">${esc(g.g)}<span>${g.close===''?'kejar lagi':'tutup rekod'}</span></button>`).join('')}</div>
 <div class="formgrid" style="margin-top:12px"><div class="field hidden" id="w-sub"><label>Sebab *</label><select id="rsub"></select></div>
 <div class="field hidden" id="w-ad"><label>Tarikh appointment *</label><input type="date" id="rad"></div>
 <div class="field hidden" id="w-nx"><label>Next contact (preset)</label><input type="date" id="rnx" value="${preset}"><div class="quick">${[3,7,14,30].map(n=>`<button type="button" class="chip" data-qn="${n}">+${n} hari</button>`).join('')}</div></div>
 <div class="field hidden" id="w-ov"><label>Sebab tukar tarikh *</label><input id="rov" placeholder="cth: outstation 2 minggu"></div>
 <div class="field wide hidden" id="w-kumo"><label class="tog confirm"><input type="checkbox" id="rkumo"> Saya dah set appointment pesakit ini di <b>Kumodent</b> pada tarikh di atas</label></div>
 <div class="field wide"><label>Nota</label><input id="rno" placeholder="Apa pesakit cakap"></div></div>`,
 [{text:'Batal',fn:closeModal},{text:'Simpan',primary:true,fn:()=>{let gi=document.querySelector('.grp.on')?.dataset.g;if(gi===undefined)return toast('Pilih kumpulan respon');let g=gs[+gi];
  if(g.close==='Appointment Set'&&!$('rad').value)return toast('Isi tarikh appointment');if(g.close==='Appointment Set'&&!$('rkumo').checked)return toast('Tick pengesahan Kumodent');
  if(g.close===''&&$('rnx').value!==preset&&!$('rov').value.trim())return toast('Tarikh ditukar — isi sebab');
  act('respond',id,{gi:+gi,sub:$('rsub').value,appt:$('rad').value,kumoOk:$('rkumo').checked,next:g.close===''?$('rnx').value:'',why:$('rov').value.trim(),note:$('rno').value.trim()}).then(()=>{closeModal();toast(g.g+' · disimpan')}).catch(()=>{})}}]);
 document.querySelectorAll('.grp').forEach(b=>b.onclick=()=>{document.querySelectorAll('.grp').forEach(z=>z.classList.remove('on'));b.classList.add('on');let g=gs[+b.dataset.g];$('rsub').innerHTML=g.opts.map(o=>`<option>${esc(o)}</option>`).join('');$('w-sub').classList.toggle('hidden',g.opts.length<2);['w-ad','w-kumo'].forEach(i=>$(i).classList.toggle('hidden',g.close!=='Appointment Set'));$('w-nx').classList.toggle('hidden',g.close!=='');$('w-ov').classList.add('hidden')});
 $('rnx').onchange=()=>$('w-ov').classList.toggle('hidden',$('rnx').value===preset);
 document.querySelectorAll('[data-qn]').forEach(b=>b.onclick=()=>{$('rnx').value=nextOpen(addDays(S.today,+b.dataset.qn));$('rnx').onchange()});
}
