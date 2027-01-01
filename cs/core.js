// ui_core — Helper umum: format tarikh, pill, modal, toast, call() ke server, router render().
// ===== PROSmile CS Portal — Fasa 1 client (selaras mockup V25) =====
let S=null, page='dashboard', win=new Date().getHours()>=15?'petang':'pagi', leadTab='records', leadGrp='all', setTab='source', busy=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>{if(!s)return'—';let [y,m,d]=String(s).slice(0,10).split('-');return `${d}/${m}/${y.slice(2)}`};
const fmtTs=s=>s?fmt(s)+' '+String(s).slice(11,16):'';
const days=s=>{if(!s)return 0;let a=Date.parse(S.today+'T00:00:00Z'),b=Date.parse(String(s).slice(0,10)+'T00:00:00Z');return Math.round((a-b)/864e5)};
const addDays=(iso,n)=>{let p=iso.split('-').map(Number);return new Date(Date.UTC(p[0],p[1]-1,p[2]+n)).toISOString().slice(0,10)};
const isSun=iso=>{let p=iso.split('-').map(Number);return new Date(Date.UTC(p[0],p[1]-1,p[2])).getUTCDay()===0};
const nextOpen=iso=>{let d=iso;for(let i=0;i<60;i++){if(!isSun(d)&&!(S.cfg.closures||[]).some(c=>c.date===d))return d;d=addDays(d,1)}return iso};
const RM=n=>'RM '+Number(n||0).toLocaleString('en-MY');
const normPhone=p=>String(p||'').replace(/\D/g,'').replace(/^60/,'0');
const isHot=x=>normPhone(x.phone).length>=9;
const heat=x=>isHot(x)?'<span class="pill hot">🔥 Hot</span>':'<span class="pill warm">Warm</span>';
const isMgr=()=>S&&['Manager','Owner'].includes(S.me.role);
const cat=src=>(S.cfg.sources.find(s=>s.name===src)||{}).category||'—';
const PILL={blue:['Engaging'],green:['Appointment Set','Converted','Rebooked'],orange:['FTA','Semak'],red:['Lost','Terminated'],grey:['Salah tanda']};
const pill=s=>{let c=Object.keys(PILL).find(k=>PILL[k].includes(s))||'grey';return `<span class="pill ${c}">${esc(s)}</span>`};
const dots=n=>{let o='<span class="response-dots">';for(let i=1;i<=3;i++)o+=`<span class="response-dot ${i<=n?'done':''}">${i}</span>`;return o+'</span>'};
const dueCell=d=>{if(!d)return'—';let n=days(d);return `<div class="due">${fmt(d)}</div>${n>0?`<div class="late">! +${n} hari</div>`:''}`};
const $=id=>document.getElementById(id);

// ---------- server calls ----------
function call(fn,...args){return new Promise((ok,no)=>{google.script.run.withSuccessHandler(ok).withFailureHandler(e=>no(e))[fn](...args)})}
async function act(fn,...args){if(busy)return;busy=true;document.body.classList.add('busy');try{let r=await call(fn,...args);if(r&&r.me){S=r;render()}return r}catch(e){let m=String(e.message||e);if(m.includes('NEED_THIRD'))throw e;toast(m.replace(/^Error:\s*/,''));throw e}finally{busy=false;document.body.classList.remove('busy')}}
function toast(s){let t=$('toast');t.textContent=s;t.style.display='block';clearTimeout(t._h);t._h=setTimeout(()=>t.style.display='none',3000)}
function modal(content,actions=[]){$('modalroot').innerHTML=`<div class="modal-back" id="mb"><div class="modal">${content}<div class="modal-actions">${actions.map((a,i)=>`<button data-ma="${i}" class="${a.primary?'primary':''}">${a.text}</button>`).join('')}</div></div></div>`;$('mb').onclick=e=>{if(e.target.id==='mb')closeModal()};document.querySelectorAll('[data-ma]').forEach(b=>b.onclick=()=>actions[+b.dataset.ma].fn())}
function closeModal(){$('modalroot').innerHTML=''}
function header(t,d){return `<div class="eyebrow">PROSMILE CS PORTAL · FASA 1</div><h1 class="page-title">${t}</h1><p class="desc">${d}</p>`}
function kpi(l,v,c='',sub=''){return `<div class="kpi ${c}"><div class="label">${l}</div><div class="value">${v}</div>${sub?`<div class="small">${sub}</div>`:''}</div>`}
function tabs(cur,list,attr){return `<div class="tabs">${list.map(([k,l,c])=>`<button class="tab ${cur===k?'active':''}" data-${attr}="${k}">${l}${c!==undefined?` <span class="count">${c}</span>`:''}</button>`).join('')}</div>`}
function bindTabs(attr,fn){document.querySelectorAll(`[data-${attr}]`).forEach(b=>b.onclick=()=>fn(b.dataset[attr]))}

// ---------- derived lists (Leads + FTA dalam satu senarai harian) ----------
const tmrw=()=>{let d=new Date(S.today+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)};
const ALL=()=>S.leads.concat(S.fta||[]);
const rec=id=>ALL().find(l=>l.id===id);
const isFta=x=>String(x.id).indexOf('FT-')===0;
const modTag=x=>isFta(x)?'FTA':'Lead';
const queue=()=>ALL().filter(l=>l.status==='Engaging'&&l.queue);
const contactList=()=>ALL().filter(l=>l.status==='Engaging'&&!l.queue&&(l.next||S.today)<=S.today).sort((a,b)=>(a.sentOn===S.today)-(b.sentOn===S.today)||String(a.next).localeCompare(String(b.next)));
const sentToday=()=>ALL().filter(l=>l.sentOn===S.today);
const newLeads=()=>S.leads.filter(l=>l.status==='Engaging'&&!l.sentOn&&!l.updOn&&Number(l.nr)===0);
// H = 'https' + dua slash. Jangan tulis terus dalam code: Apps Script potong teks selepas dua slash.
const H='https:'+'/'+'/';
const cleanSvc=s=>String(s||'').split(',')[0].replace(/^\s*\d+\.\s*/,'').replace(/\s*x\s*\d+\s*$/,'').toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase());
const firstName=n=>{let w=String(n||'').replace(/^@/,'').trim().split(/\s+/)[0]||'';return w.charAt(0).toUpperCase()+w.slice(1).toLowerCase()};
function waLink(x){let p=normPhone(x.phone);if(p.length<9)return'';let tpl=isFta(x)?((x.triage==='Maklum'&&S.cfg.waTemplateFtaMaklum)||S.cfg.waTemplateFta||S.cfg.waTemplate):S.cfg.waTemplate;let t=String(tpl||'').replaceAll('{nama}',firstName(x.name)).replaceAll('{rawatan}',cleanSvc(x.interest)).replaceAll('{tarikh_appt}',fmt(x.apptOrig));return H+'wa.me/6'+p+'?text='+encodeURIComponent(t)}
function dmLink(x){let u=encodeURIComponent(String(x.username||'').replace(/^@/,''));if(!u)return'';if(x.channel==='IG DM')return H+'ig.me/m/'+u;if(x.channel==='FB Messenger')return H+'www.facebook.com/'+u;if(x.channel==='TikTok DM')return H+'www.tiktok.com/@'+u;return''}
function contactBtn(x){let w=waLink(x);if(w)return `<a class="wa" href="${w}" target="_blank" data-go="${x.id}|WhatsApp">WhatsApp <span class="watag t-${isFta(x)?'FTA':'Leads'}">${modTag(x)}</span></a>`;let d=dmLink(x);let lbl={'IG DM':'Buka DM IG','FB Messenger':'Buka FB','TikTok DM':'Buka TikTok'}[x.channel]||'Buka';return d?`<a class="wa dm" href="${d}" target="_blank" data-go="${x.id}|${x.channel}">${lbl}</a>`:'<span class="small">Tiada contact</span>'}
function patientCell(x){return `<b>${esc(x.name)}</b> ${isFta(x)?'<span class="pill orange">FTA</span>':heat(x)}<div class="small">${x.id} · ${RM(x.revenue)}${isFta(x)?' · appt '+fmt(x.apptOrig):''}</div>`}

// ---------- router ----------
function render(){
 if(!S)return;
 let nav=[['dashboard','Daily Dashboard',contactList().filter(l=>l.sentOn!==S.today).length],['leads','Leads',null],['fta','FTA',(S.fta||[]).filter(l=>l.status==='Semak').length||null]];
 if(isMgr())nav.push(['queue','Queue manager',queue().length]);
 $('nav').innerHTML=nav.map(([k,l,n])=>`<button class="navbtn ${page===k?'active':''}" data-p="${k}">${l}${n?`<span class="navbadge ${k==='queue'?'red':''}">${n}</span>`:''}</button>`).join('');
 $('nav2').innerHTML=isMgr()?`<button class="navbtn ${page==='settings'?'active':''}" data-p="settings">Settings</button>`+(S.me.role==='Owner'?'<button class="navbtn" onclick="location.href=\'buang.html#cs\'">Buang data</button>':''):'';
 $('whoami').innerHTML=`<div class="small" style="color:#999">Login</div><div style="color:#fff;font-weight:700">${esc(S.me.name)}</div><div class="small" style="color:#999">${esc(S.me.role)} · ${esc(S.me.email)}</div>`;
 document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{page=b.dataset.p;render()});
 try{({dashboard:renderDashboard,leads:renderLeads,fta:renderFta,queue:renderQueue,settings:renderSettings}[page]||renderDashboard)()}catch(e){console.error(e);$('main').innerHTML=`<section class="card">Ralat: ${esc(e.message)}</section>`}
}
