// ui_fta — FTA (tak datang appointment): upload report Kumodent, senarai, profil.
// Contact harian FTA berlaku dalam Daily Dashboard (Pagi / Petang) bersama Leads.
let ftaGrp='',ftaDate='';
const FGRP=[['semak','Perlu semak','orange',['Semak']],['eng','Aktif (perlu contact)','yellow',['Engaging']],['appt','Rebooked','green',['Appointment Set','Converted']],['closed','Ditutup','red',['Lost','Terminated','Salah tanda']]];
const TRI=[['rebook','✅ Dah rebook','Dah dapat tarikh baru'],['later','🕐 Maklum, follow up kemudian','Pesakit maklum, belum rebook'],['ghost','👻 Senyap','Tak maklum / tak balas']];
// CSV parser (sokong koma & baris baru dalam "…")
function parseCSV(t){let rows=[],r=[],f='',q=false;t=t.replace(/^﻿/,'');
 for(let i=0;i<t.length;i++){let c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;else if(c===','){r.push(f);f=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);rows.push(r);r=[];f=''}else f+=c}
 if(f!==''||r.length){r.push(f);rows.push(r)}return rows}

// Baca report "Appointments Detailed" → baris ringkas untuk server
function readApptReport(text){let rows=parseCSV(text);
 if(!String(rows[0]&&rows[0][0]).includes('Appointments Detailed'))throw new Error('Ini bukan report "Appointments Detailed". Sila export report yang betul dari Kumodent.');
 let hi=rows.findIndex(r=>r[0]==='Booking #');if(hi<0)throw new Error('Header report tak dijumpai');
 let h=rows[hi],ix=n=>h.indexOf(n),need=['Booking #','Appointment Date','Customer','Contact #1','Status','Service','Value'];
 let miss=need.filter(n=>ix(n)<0);if(miss.length)throw new Error('Column tiada: '+miss.join(', '));
 let g=(r,n)=>{let i=ix(n);return i<0?'':String(r[i]||'').trim()};
 let out=rows.slice(hi+1).filter(r=>/^BREF/.test(r[0])).map(r=>({bref:g(r,'Booking #'),date:g(r,'Appointment Date'),time:g(r,'Appointment Time'),type:g(r,'Customer Type'),customer:g(r,'Customer'),membership:g(r,'Membership #'),phone:g(r,'Contact #1'),service:g(r,'Service'),value:g(r,'Value'),source:g(r,'Customer Source'),doctor:g(r,'Assigned Employee'),status:g(r,'Status'),createdBy:g(r,'Created By'),remarks:g(r,'Appointment Remarks')}));
 let period=(String(rows[1]&&rows[1][0]).match(/from (.+?) generated/)||[])[1]||'';
 return {rows:out,period}}

function uploadModal(){
 modal(`<h2>Upload report Kumodent</h2><p class="muted">Kumodent → Reports → <b>Appointments Detailed</b> → pilih tarikh (biasanya semalam) → Export CSV. Boleh upload julat beberapa hari. Rekod yang sama tak akan masuk dua kali.</p>
 <div class="field"><label>Fail CSV</label><input type="file" id="fcsv" accept=".csv,text/csv"></div><div id="fprev"></div>`,
 [{text:'Batal',fn:closeModal},{text:'Import',primary:true,fn:()=>{let d=$('fcsv')._data;if(!d)return toast('Pilih fail dulu');
   act('importAppts',d.rows).then(r=>{closeModal();ftaGrp='';render();let x=r.importResult;
    modal(`<h2>Import siap</h2><div class="infogrid"><div><span>Appointment dalam report</span><div>${x.total}</div></div><div><span>Datang</span><div>${x.came}</div></div><div><span>Cancelled (diabaikan)</span><div>${x.cancelled}</div></div><div><span>No Show baru — perlu semak</span><div><b>${x.added}</b>${x.dup?` <span class="small">(${x.dup} dah ada sebelum ini)</span>`:''}</div></div><div><span>Reminder esok</span><div><b>${x.reminder}</b></div></div><div><span>Lead → Converted</span><div>${x.converted}</div></div></div><p class="small">Semak No Show: menu FTA → Perlu semak. Reminder: Daily Dashboard → tab Reminder esok.</p>`,[{text:'OK',primary:true,fn:closeModal}])}).catch(()=>{})}}]);
 $('fcsv').onchange=e=>{let f=e.target.files[0];if(!f)return;let rd=new FileReader();rd.onload=()=>{try{let d=readApptReport(rd.result);$('fcsv')._data=d;
   let c={};d.rows.forEach(r=>c[r.status]=(c[r.status]||0)+1);
   $('fprev').innerHTML=`<div class="check ok">✓ ${d.rows.length} appointment · ${esc(d.period)}</div><div class="small">${Object.entries(c).map(([k,v])=>`${esc(k)}: ${v}`).join(' · ')}</div>`}
  catch(err){$('fcsv')._data=null;$('fprev').innerHTML=`<div class="check no">! ${esc(err.message)}</div>`}};rd.readAsText(f)}}

function renderFta(){let F=S.fta||[];if(!ftaGrp)ftaGrp=F.some(x=>x.status==='Semak')?'semak':'eng';
 $('main').innerHTML=`${header('FTA — tak datang appointment','Upload report Kumodent → semak setiap No Show → yang Senyap / Maklum masuk Daily Dashboard (Pagi / Petang) bersama Leads.')}
 <div class="kpis kpiclick">${FGRP.map(([k,l,c,st])=>{let a=st?F.filter(x=>st.includes(x.status)):F;return `<button class="kpi ${c} ${ftaGrp===k?'sel':''}" data-fg="${k}"><div class="label">${l}</div><div class="value">${a.length}</div><div class="small">${RM(a.reduce((n,x)=>n+x.revenue,0))}</div></button>`}).join('')}</div>
 <p class="small">Upload report Kumodent di <b>Daily Dashboard → Tugasan dari Kumodent</b>.</p><div id="fc"></div>`;
 document.querySelectorAll('[data-fg]').forEach(b=>b.onclick=()=>{ftaGrp=b.dataset.fg;render()});
 let g=FGRP.find(x=>x[0]===ftaGrp),base=F.filter(x=>!g[3]||g[3].includes(x.status));
 $('fc').innerHTML=`<section class="card"><div class="cardhead"><h3>${g[1]} <span class="count">${base.length}</span></h3><div class="btnrow" style="margin:0"><label class="small datepick">Tarikh appt <input type="date" id="fdt" value="${ftaDate}"></label>${ftaDate?'<button class="chip" id="fdx">Semua tarikh</button>':''}<input id="fs" placeholder="Cari nama / telefon / BREF" style="min-width:200px"></div></div><div id="fr"></div></section>`;
 let u=()=>{let q=$('fs').value.toLowerCase(),a=base.filter(x=>(!ftaDate||x.apptOrig===ftaDate)&&[x.name,x.phone,x.bref,x.id].join(' ').toLowerCase().includes(q)).sort((a,b)=>String(b.apptOrig).localeCompare(String(a.apptOrig)));
  $('fr').innerHTML=a.length?`<div class="tablewrap"><table class="t5 clickrows"><thead><tr><th>Pesakit</th><th>Rawatan · Dr</th><th>Appt asal</th><th>${ftaGrp==='semak'?'Remarks kaunter':'No resp.'}</th><th>Status</th></tr></thead><tbody>${a.map(x=>`<tr data-lp="${x.id}"><td><b>${esc(x.name)}</b>${x.leadId?' <span class="tag">Lead</span>':''}<div class="small">${x.id} · ${esc(x.phone)}</div></td><td>${esc(x.interest)}<div class="small">${RM(x.revenue)} · ${esc(String(x.doctor).split(' ').slice(0,2).join(' '))}</div></td><td><div class="due">${fmt(x.apptOrig)}</div><div class="small">${esc(x.apptTime)} · ${esc(x.source)}</div></td><td>${ftaGrp==='semak'?`<span class="small">${esc(x.notes||'—')}</span><div class="small">Kumodent: ${esc(x.kStatus||'')}</div>${x.reminder?`<div class="small" style="color:${/confirm/.test(x.reminder)?'#0a7a3d':'#b42318'}">🔔 ${esc(x.reminder)}</div>`:''}`:dots(x.nr)}</td><td>${x.status==='Semak'?`<button class="primary" data-tri="${x.id}">Semak</button>`:pill(x.status==='Appointment Set'?'Rebooked':x.status)}${x.triage&&x.status!=='Semak'?`<div class="small">${esc(x.triage)}</div>`:''}${x.reason?`<div class="small">${esc(x.reason)}</div>`:''}${x.queue?'<div class="small" style="color:#b42318">Dalam queue manager</div>':''}</td></tr>`).join('')}</tbody></table></div><p class="small">Klik untuk butiran penuh & jejak.</p>`:'<div class="empty">Tiada rekod. Upload report Kumodent untuk mula.</div>';
  document.querySelectorAll('[data-lp]').forEach(r=>r.onclick=e=>{if(e.target.closest('[data-tri]'))return;leadProfile(r.dataset.lp)});
  document.querySelectorAll('[data-tri]').forEach(b=>b.onclick=e=>{e.stopPropagation();triageModal(b.dataset.tri)})};
 $('fs').oninput=u;$('fdt').onchange=e=>{ftaDate=e.target.value;render()};if($('fdx'))$('fdx').onclick=()=>{ftaDate='';render()};u();
}

// Semak No Show: pilih satu daripada 5
function triageModal(id){let x=rec(id),opt='';
 modal(`<h2>Semak No Show · ${esc(x.name)}</h2><p class="muted">${esc(cleanSvc(x.interest))} · appt ${fmt(x.apptOrig)} ${esc(x.apptTime)} · ${esc(x.bref)}${x.notes?`<br>Remarks kaunter: <b>${esc(x.notes)}</b>`:''}${x.reminder?`<br>🔔 ${esc(x.reminder)}`:''}</p><p class="small">Semak chat WhatsApp pesakit, kemudian pilih satu:</p>
 <div class="grpbtns">${TRI.map(([k,l,d])=>`<button type="button" class="grp g-${k==='rebook'?'green':k==='ghost'?'red':'yellow'}" data-to="${k}">${l}<span>${d}</span></button>`).join('')}</div><div id="tdx"></div><div class="field"><label>Nota (pilihan)</label><input id="tno" placeholder="cth: pt cakap anak demam"></div>`,
 [{text:'Batal',fn:closeModal},{text:'Simpan',primary:true,fn:()=>{if(!opt)return toast('Pilih satu dulu');
   let p={opt,note:$('tno').value.trim(),date:$('tdt')&&$('tdt').value,kumoOk:$('tku')&&$('tku').checked,next:$('tnx')&&$('tnx').value,reason:$('trs')&&$('trs').value};
   act('triageFta',id,p).then(()=>{closeModal();toast('Disimpan')}).catch(()=>{})}}]);
 document.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{opt=b.dataset.to;document.querySelectorAll('[data-to]').forEach(o=>o.classList.toggle('on',o===b));
  $('tdx').innerHTML=opt==='rebook'?`<div class="field"><label>Tarikh appointment baru</label><input type="date" id="tdt" min="${S.today}"></div><label class="tog"><input type="checkbox" id="tku"> Saya akui dah book appointment ini dalam Kumodent</label>`
   :opt==='later'?`<div class="field"><label>Contact semula pada</label><input type="date" id="tnx" min="${S.today}" value="${nextOpen(addDays(S.today,7))}"></div>`
   :''})}
