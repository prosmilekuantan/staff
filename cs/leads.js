// ui_leads — Leads: borang Quick Add / Daftar, senarai, profil + jejak, edit.
// ---------- Lead form (Quick Add + Daftar) ----------
const CHANNELS=['WhatsApp','IG DM','FB Messenger','TikTok DM','Call'];
function leadFields(){return `<div class="formgrid">
 <div class="field"><label>Source *</label><select id="lsrc"><option value="">Pilih source</option>${['Ads','Organic','Referral'].map(c=>`<optgroup label="${c}">${S.cfg.sources.filter(s=>s.active&&s.category===c).map(s=>`<option>${esc(s.name)}</option>`).join('')}</optgroup>`).join('')}</select><div class="small" id="lsrcd"></div></div>
 <div class="field"><label>Rawatan diminati *</label><select id="lint"><option value="">Pilih rawatan</option>${S.cfg.interests.filter(i=>i.active).map(i=>`<option value="${esc(i.name)}">${esc(i.name)} · ${RM(i.revenue)}</option>`).join('')}</select></div>
 <div class="field"><label>Nama <span class="small">(jika diberi)</span></label><input id="lname" placeholder="Boleh kosong"></div>
 <div class="field"><label>Contact melalui *</label><select id="lch">${CHANNELS.map(c=>`<option>${c}</option>`).join('')}</select></div>
 <div class="field" id="w-user"><label>Username *</label><input id="luser" placeholder="cth: @nurul.aina"></div>
 <div class="field"><label>No. telefon <span id="hotlbl" class="small"></span></label><input id="lphone" inputmode="tel" placeholder="Bila dapat → jadi 🔥 Hot"><div id="ldup"></div></div>
 <div class="field"><label>Masa pesakit mula chat</label><input type="time" id="lchat"></div>
 <div class="field wide"><label>Nota</label><input id="lnote" placeholder="cth: tanya harga pakej, minta call lepas 5pm"></div></div>`}
function bindLeadFields(){let sync=()=>{let ch=$('lch').value;$('w-user').classList.toggle('hidden',ch==='WhatsApp'||ch==='Call');let src=S.cfg.sources.find(s=>s.name===$('lsrc').value);$('lsrcd').textContent=src?src.desc:'';$('hotlbl').textContent=normPhone($('lphone').value).length>=9?'· 🔥 Hot lead':'· tanpa no. = Warm'};
 $('lch').onchange=sync;$('lsrc').onchange=sync;$('lphone').oninput=()=>{let p=normPhone($('lphone').value),hit=p.length>=9?S.leads.find(x=>normPhone(x.phone)===p):null;$('ldup').innerHTML=hit?`<div class="dup">⚠ Sudah wujud: <b>${esc(hit.name)}</b> (${hit.id} · ${esc(hit.status)})</div>`:'';sync()};sync()}
function readLead(){let ch=$('lch').value,phone=$('lphone').value.trim(),user=$('luser').value.trim();
 if(!$('lsrc').value||!$('lint').value){toast('Pilih source & rawatan');return null}
 if((ch==='WhatsApp'||ch==='Call')&&!phone){toast('Isi no. telefon');return null}
 if(!phone&&!user){toast('Isi username');return null}
 return {name:$('lname').value.trim(),phone,channel:ch,username:ch==='WhatsApp'||ch==='Call'?'':user,source:$('lsrc').value,interest:$('lint').value,chatAt:$('lchat').value,notes:$('lnote').value.trim()}}
function quickAdd(){modal(`<h2>Quick Add lead</h2><p class="muted">Balas pesakit dulu — nota boleh tambah kemudian. Direkod oleh: ${esc(S.me.name)}</p>${leadFields()}<label class="tog" style="margin-top:8px"><input type="checkbox" id="qsent" checked> Saya dah balas / hantar mesej</label>`,
 [{text:'Batal',fn:closeModal},{text:'Simpan',primary:true,fn:()=>{let d=readLead();if(!d)return;d.sent=$('qsent').checked;act('addLead',d).then(()=>{closeModal();toast((normPhone(d.phone).length>=9?'🔥 Hot':'Warm')+' lead disimpan')}).catch(()=>{})}}]);bindLeadFields()}

// ---------- Leads ----------
const LGRP=[['all','Registered','blue',null],['eng','Engaging','yellow',['Engaging']],['appt','Appointment Set','green',['Appointment Set','Converted','FTA']],['lost','Lost / Terminated','red',['Lost','Terminated']]];
function renderLeads(){
 $('main').innerHTML=`${header('Leads','Daftar prospek dari socmed / walk-in, contact sampai Appointment Set, Lost atau Terminated.')}
 <div class="kpis kpiclick">${LGRP.map(([k,l,c,st])=>`<button class="kpi ${c} ${leadTab==='records'&&leadGrp===k?'sel':''}" data-lg="${k}"><div class="label">${l}</div><div class="value">${st?S.leads.filter(x=>st.includes(x.status)).length:S.leads.length}</div><div class="small">${k==='appt'?`${S.leads.filter(x=>x.status==='Converted').length} Converted · ${S.leads.filter(x=>x.status==='FTA').length} FTA`:'Klik untuk senarai'}</div></button>`).join('')}</div>
 <div class="btnrow"><button id="qa" class="primary">＋ Quick Add lead</button></div><div id="lc"></div>`;
 leadTab='records';$('qa').onclick=quickAdd;document.querySelectorAll('[data-lg]').forEach(b=>b.onclick=()=>{leadGrp=b.dataset.lg;leadTab='records';render()});
 let g=LGRP.find(x=>x[0]===leadGrp),base=S.leads.filter(x=>!g[3]||g[3].includes(x.status));
 $('lc').innerHTML=`<div class="panel"><h3>${g[1]} <span class="count">${base.length}</span> ${leadGrp!=='all'?'<button class="chip" id="lgclr">× papar semua</button>':''}</h3><div class="filters"><div class="field"><label>Cari</label><input id="ls" placeholder="Nama, telefon, username, ID"></div><div class="field"><label>Source</label><select id="lsr"><option value="">Semua</option>${S.cfg.sources.map(s=>`<option>${esc(s.name)}</option>`).join('')}</select></div><div class="field"><label>Rawatan</label><select id="lrw"><option value="">Semua</option>${S.cfg.interests.map(i=>`<option>${esc(i.name)}</option>`).join('')}</select></div></div><div id="lr"></div></div>`;
 if($('lgclr'))$('lgclr').onclick=()=>{leadGrp='all';render()};
 let u=()=>{let q=$('ls').value.toLowerCase(),a=base.filter(x=>(!$('lsr').value||x.source===$('lsr').value)&&(!$('lrw').value||x.interest===$('lrw').value)&&[x.name,x.phone,x.username,x.id].join(' ').toLowerCase().includes(q)).sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
  $('lr').innerHTML=a.length?`<div class="tablewrap"><table class="t5 clickrows"><thead><tr><th>Lead</th><th>Source · Rawatan</th><th>Didaftar</th><th>No resp.</th><th>Status</th></tr></thead><tbody>${a.map(x=>`<tr data-lp="${x.id}"><td><b>${esc(x.name)}</b> ${heat(x)}<div class="small">${x.id} · ${esc(x.phone||(x.username?x.channel+' '+x.username:'—'))}</div></td><td>${esc(x.source)}<div class="small">${esc(x.interest)} · ${RM(x.revenue)}</div></td><td><div class="due">${fmt(x.createdAt)}</div><div class="small">${esc(x.createdBy)}</div></td><td>${dots(x.nr)}</td><td>${pill(x.status)}${x.reason?`<div class="small">${esc(x.reason)}</div>`:''}${x.queue?'<div class="small" style="color:#b42318">Dalam queue manager</div>':''}</td></tr>`).join('')}</tbody></table></div><p class="small">Klik mana-mana lead untuk butiran penuh & jejak.</p>`:'<div class="empty">Tiada rekod.</div>';
  document.querySelectorAll('[data-lp]').forEach(r=>r.onclick=()=>leadProfile(r.dataset.lp))};
 $('ls').oninput=u;$('lsr').onchange=u;$('lrw').onchange=u;u();
}
async function leadProfile(id){let x=rec(id);
 let info=[['Status',pill(x.status)+(x.reason?` <span class="small">${esc(x.reason)}</span>`:'')],['Tahap',heat(x)],['Source',`${esc(x.source)}${isFta(x)?'':` <span class="tag">${cat(x.source)}</span>`}`],['Rawatan',`${esc(x.interest)} · ${RM(x.revenue)}`],['Contact melalui',esc(x.channel)+(x.username?' · '+esc(x.username):'')],['No. telefon',esc(x.phone||'—')],['Didaftar',`${fmtTs(x.createdAt)} oleh ${esc(x.createdBy)}${x.chatAt?` · chat ${esc(x.chatAt)}`:''}`],['No response',dots(x.nr)],['Next contact',x.status==='Engaging'&&!x.queue?dueCell(x.next):'—'],['Appointment',x.apptDate?fmt(x.apptDate):'—'],['Nota',esc(x.notes||'—')]];
 if(isFta(x))info.splice(1,1,['Appointment asal',`${fmt(x.apptOrig)} ${esc(x.apptTime)} · ${esc(x.bref)}`],['Dr',esc(x.doctor||'—')],['Dibooking oleh',esc(x.bookedBy||'—')+(x.kType?` · ${esc(x.kType)} Kumodent`:'')],['Lead asal',x.leadId?`<a href="#" data-lk="${x.leadId}">${x.leadId}</a>`:'—']);
 modal(`<h2>${esc(x.name)} ${isFta(x)?'<span class="pill orange">FTA</span>':heat(x)}</h2><p class="muted">${x.id}</p><div class="infogrid">${info.map(([k,v])=>`<div><span>${k}</span><div>${v}</div></div>`).join('')}</div><h3 style="margin:16px 0 4px">Jejak — siapa buat apa</h3><div class="tl" id="trl"><div class="small">Memuatkan…</div></div>`,
 [{text:'Tutup',fn:closeModal},{text:'Edit / tukar status',primary:true,fn:()=>editModal(id)}]);
 document.querySelectorAll('[data-lk]').forEach(l=>l.onclick=e=>{e.preventDefault();leadProfile(l.dataset.lk)});
 try{let t=await call('getTrail',id);if($('trl'))$('trl').innerHTML=t.length?t.map(e=>`<div><span class="tlat">${esc(fmtTs(e.ts))}</span> <b>${esc(e.by)}</b> · ${esc(e.act)}</div>`).join(''):'<div class="small">Tiada jejak.</div>'}catch(e){if($('trl'))$('trl').textContent='Gagal muat jejak'}
}
function editModal(id){let x=rec(id);let reasons=S.cfg.respGroups.filter(g=>['Lost','Terminated'].includes(g.close)).flatMap(g=>g.opts).concat(['3 kali no response']);
 modal(`<h2>Edit · ${esc(x.name)}</h2><p class="muted">${x.id} · setiap perubahan direkod dalam jejak</p><div class="formgrid">
 <div class="field"><label>Status${isMgr()?'':' <span class="small">(Manager / Owner sahaja)</span>'}</label><select id="es" ${isMgr()?'':'disabled'}>${[...new Set(['Engaging','Appointment Set','Lost','Terminated',x.status])].map(s=>`<option ${x.status===s?'selected':''}>${s}</option>`).join('')}</select></div>
 <div class="field" id="w-ea"><label>Tarikh appointment *</label><input type="date" id="ea" value="${x.apptDate||''}"></div>
 <div class="field" id="w-er"><label>Sebab *</label><select id="er"><option value="">Pilih</option>${reasons.map(r=>`<option ${x.reason===r?'selected':''}>${esc(r)}</option>`).join('')}</select></div>
 <div class="field" id="w-en"><label>Next contact *</label><input type="date" id="en" value="${x.next||S.today}"></div>
 <div class="field"><label>Nama</label><input id="enm" value="${esc(x.name)}"></div>
 <div class="field"><label>No. telefon</label><input id="ep" value="${esc(x.phone)}"></div>
 <div class="field"><label>Rawatan</label>${isFta(x)?`<input id="ei" value="${esc(x.interest)}" readonly>`:`<select id="ei">${S.cfg.interests.map(i=>`<option ${x.interest===i.name?'selected':''}>${esc(i.name)}</option>`).join('')}</select>`}</div>
 <div class="field"><label>Source</label><select id="esr">${S.cfg.sources.map(s=>`<option ${x.source===s.name?'selected':''}>${esc(s.name)}</option>`).join('')}</select></div>
 <div class="field wide"><label>Nota</label><input id="eno" value="${esc(x.notes)}"></div></div>`,
 [{text:'Batal',fn:closeModal},{text:'Simpan',primary:true,fn:()=>{let s=$('es').value;act('editLead',id,{status:s,apptDate:$('ea').value,reason:$('er').value,next:s==='Engaging'?$('en').value:'',name:$('enm').value.trim(),phone:$('ep').value.trim(),interest:$('ei').value,source:$('esr').value,notes:$('eno').value}).then(()=>{closeModal();toast('Disimpan')}).catch(()=>{})}}]);
 let sync=()=>{let s=$('es').value;$('w-ea').classList.toggle('hidden',s!=='Appointment Set');$('w-er').classList.toggle('hidden',!['Lost','Terminated'].includes(s));$('w-en').classList.toggle('hidden',s!=='Engaging')};$('es').onchange=sync;sync();
}
