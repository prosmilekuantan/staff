// COGS: sambung input/butang ke data (dipanggil sekali lepas data dimuat)
function bindAll(){
$('qT').onchange=e=>{qi=+e.target.value;qp=Math.round(T[qi].p);renderQuo()};
$('qP').oninput=e=>{qp=+e.target.value||0;renderQuo()};$('qR').oninput=e=>{qp=+e.target.value;renderQuo()};
$('odC').onchange=e=>{const i=+e.target.dataset.od;PK.od=e.target.checked?[...PK.od,i]:PK.od.filter(x=>x!==i);renderPak()};
$('odP').oninput=e=>{PK.odP=+e.target.value||0;renderPak()};$('odR').oninput=e=>{PK.odP=+e.target.value;renderPak()};
[['bP','bP'],['bV','bV'],['bB','bB'],['bM','bM']].forEach(([id,k])=>$(id).oninput=e=>{PK[k]=+e.target.value||0;renderPak()});
$('bA').oninput=e=>{PK.bA=+e.target.value;renderPak()};
Object.keys(W).forEach(k=>{const el=$('w_'+k);if(el)el.oninput=e=>{W[k]=Math.max(0,+e.target.value||0);renderWif()}});
$('wUR').oninput=e=>{W.u=+e.target.value;renderWif()};
$('tSel').onchange=e=>{cur=+e.target.value;renderCalc()};
const setT=(k,v)=>{T[cur][k]=Math.max(0,+v||0);renderCalc();renderSum()};
$('price').oninput=e=>setT('p',e.target.value);$('priceR').oninput=e=>setT('p',e.target.value);$('dcR').oninput=e=>setT('dc',e.target.value);
$('mins').oninput=e=>setT('min',e.target.value);$('bdl').oninput=e=>setT('bdl',e.target.value);$('lab').oninput=e=>setT('lab',e.target.value);
$('dc').oninput=e=>setT('dc',e.target.value);$('sc').oninput=e=>setT('sc',e.target.value);
$('fee').oninput=e=>{S.fee=+e.target.value||0;renderCalc();renderSum()};
$('rec').oninput=e=>{const i=e.target.dataset.i;if(i!=null){T[cur].r[i][1]=+e.target.value||0;const c=calc(T[cur]);renderCalcLite()}};
function renderCalcLite(){const a=document.activeElement,id=a&&a.dataset.i;renderCalc();renderSum();if(id!=null){const el=document.querySelector(`#rec input[data-i="${id}"]`);if(el){el.focus();const v=el.value;el.value='';el.value=v}}}
$('rec').onclick=e=>{const d=e.target.dataset.del;if(d!=null){T[cur].r.splice(+d,1);renderCalc();renderSum()}};
$('addB').onclick=()=>{const k=$('addSel').value;if(k){T[cur].r.push([k,1]);renderCalc();renderSum()}};
const keep=(sel,fn)=>e=>{const t=e.target,key=sel(t);if(key==null)return;fn(t);all();const el=document.querySelector(key);if(el){el.focus();const v=el.value;el.value='';el.value=v}};
$('ohT').oninput=keep(t=>t.dataset.oh!=null?`#ohT input[data-oh="${t.dataset.oh}"]`:null,t=>OH[t.dataset.oh].v=+t.value||0);
$('matT').oninput=keep(t=>t.dataset.mk?`#matT input[data-mk="${t.dataset.mk}"][data-f="${t.dataset.f}"]`:null,t=>{const m=M[t.dataset.mk],v=Math.max(+t.value||0,0.0001);
  if(role==='owner'){m[t.dataset.f]=v;delete m.pend}else{m.pend=m.pend||{};m.pend[t.dataset.f]=v;if((m.pend.pk??m.pk)===m.pk&&(m.pend.q??m.q)===m.q)delete m.pend}});
$('pend').onclick=async e=>{const a=e.target.dataset.ap,j=e.target.dataset.rj;if(!a&&!j)return;await api('lulusHarga',a||j,!!a);if(a){Object.assign(M[a],{pk:M[a].pend.pk??M[a].pk,q:M[a].pend.q??M[a].q});delete M[a].pend}if(j)delete M[j].pend;snapshot();all();toast(a?'Harga diluluskan':'Ditolak')};
$('cUR').oninput=e=>{S.util=+e.target.value;all()};
[['cS','surg'],['cH','hrs'],['cU','util'],['drR','drRate']].forEach(([id,k])=>$(id).oninput=keep(()=>'#'+id,t=>S[k]=Math.max(+t.value||0,1)));
$('ohB').onclick=()=>{const n=$('ohN').value.trim();if(n){OH.push({n,v:0});$('ohN').value='';all()}};
$('p-set').oninput=keep(t=>t.dataset.st!=null?`#p-set input[data-st="${t.dataset.st}"]`:null,t=>{const x=SET[t.dataset.st];x[1][x[2]]=Math.max(0,+t.value||0)});
$('proL').onclick=e=>{const b=e.target.dataset;if(b.ps!=null){ps=+b.ps;renderPro()}if(b.new){PR.push({n:'Promo baru',per:'',done:0,note:'',it:[]});ps=PR.length-1;renderPro()}};
$('pHist').onclick=e=>{const i=e.target.dataset.rl;if(i!=null){const o=PR[+i];PR.push({n:o.n.replace(/\d{4}/,y=>+y+1),per:'',done:0,ref:+i,note:'',it:o.it.map(x=>({i:x.i,d:x.d,a:0}))});ps=PR.length-1;renderPro()}};
$('pN').oninput=e=>{PR[ps].n=e.target.value;renderPro()};$('pPer').oninput=e=>{PR[ps].per=e.target.value};$('pNote').oninput=e=>{PR[ps].note=e.target.value};
$('pT').oninput=keep(t=>t.dataset.pd!=null?`#pT input[data-pd="${t.dataset.pd}"]`:t.dataset.pa!=null?`#pT input[data-pa="${t.dataset.pa}"]`:null,t=>{const it=PR[ps].it;if(t.dataset.pd!=null)it[t.dataset.pd].d=Math.min(100,Math.max(0,+t.value||0));else it[t.dataset.pa].a=Math.max(0,+t.value||0)});
$('pT').onclick=e=>{const j=e.target.dataset.px;if(j!=null){PR[ps].it.splice(+j,1);renderPro()}};
$('pAddB').onclick=()=>{const v=$('pSel').value;if(v!==''){PR[ps].it.push({i:+v,d:10,a:0});renderPro()}};
$('conn').onclick=e=>{const k=e.target.dataset.cn;if(k){CN[k].on=1;renderConn()}};
$('conn').onchange=e=>{const d=e.target.dataset;if(d.cm){CN[d.cm].map[d.id]=e.target.value;renderConn()}};
$('tgt').oninput=e=>{S.target=+e.target.value||0;all()};$('tgtR').oninput=e=>{S.target=+e.target.value;all()};
$('sumT').oninput=keep(t=>t.dataset.k!=null?`#sumT input[data-k="${t.dataset.k}"]`:null,t=>T[t.dataset.k].k=Math.max(0,+t.value||0));
$('sumT').onclick=e=>{const b=e.target.closest('[data-s]'),g=e.target.closest('[data-go]');
  if(b){const i=+b.dataset.s;openS.has(i)?openS.delete(i):openS.add(i);renderSum()}
  if(g){cur=+g.dataset.go;$('tSel').value=cur;renderCalc();document.querySelector('[data-t=calc]').click();scrollTo(0,0)}};
$('tabs').onclick=e=>{const t=e.target.dataset.t;if(!t)return;document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b===e.target));document.querySelectorAll('.pane').forEach(p=>p.classList.toggle('on',p.id==='p-'+t))};
}
