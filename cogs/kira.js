// COGS: kiraan + paparan semua tab (dari mockup yang dikunci)
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true});
const $=id=>document.getElementById(id);
const rm=v=>(v<0?'−':'')+'RM'+Math.abs(v).toLocaleString('en-MY',{minimumFractionDigits:2,maximumFractionDigits:2});
const rm0=v=>(v<0?'−':'')+'RM'+Math.round(Math.abs(v)).toLocaleString('en-MY');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let role='owner';
let ACT={};
let S={};
let OH=[];
let M={};
let T=[];
let cur=0;
const sv=(id,v)=>{const el=$(id);if(el!==document.activeElement||el.type==='range')el.value=v};
const unit=k=>M[k].pk/M[k].q;
const ohTot=()=>OH.reduce((a,o)=>a+(+o.v||0),0);
const ohMin=()=>ohTot()/(S.surg*S.hrs*S.wk*(S.util/100)*60);
function calc(t,dcOverride,ohm){
  const dc=(dcOverride??t.dc)/100,sc=t.sc/100,fee=S.fee/100,P=+t.p||0;
  const mat=t.r.reduce((a,[k,q])=>a+unit(k)*q,0),oh=t.min*(ohm??ohMin()),drB=S.drRate/60*t.min;
  const drC=dc*Math.max(P-t.lab,0),pf=fee*P,st=sc*P;
  const cost=mat+t.lab+oh+drB+drC+pf+st,profit=P-cost;
  const fixed=mat+t.lab+oh+drB-dc*t.lab,den=x=>1-dc-fee-sc-x;
  const be=fixed/den(0),fl=fixed/den(S.floor/100),std=fixed/den(S.target/100);
  const mx=P>t.lab?(P-(mat+t.lab+oh+drB)-(fee+sc+S.target/100)*P)/(P-t.lab):0;
  const bp=t.lab-(t.bdl||0);
  return{bp,gp:profit+(t.lab>0?bp:0),P,mat,lab:t.lab,oh,drB,drC,pf,st,cost,profit,m:P?profit/P:0,be,fl,std,prem:std*(1+S.prem/100),mx:Math.max(0,mx)};
}
const COL=[['Bahan','mat','#8c8c8c'],['Lab fee','lab','#5b6ee1'],['Overhead (minit kerusi)','oh','#3a3a3a'],['Gaji asas Dr','drB','#b08a2e'],['Komisen Dr','drC','#D2B243'],['Insentif staf','st','#d77a3d'],['Caj bayaran','pf','#c9c3b3']];
function renderCalc(){
  const t=T[cur],c=calc(t),ro=role!=='owner';
  sv('price',t.p);sv('priceR',t.p);sv('dc',t.dc);sv('dcR',t.dc);$('mins').value=t.min;sv('bdl',t.bdl||0);$('bdlF').style.display=t.lab>0?'':'none';$('lab').value=t.lab;$('sc').value=t.sc;$('fee').value=S.fee;
  $('dcL').textContent='% lepas tolak lab fee';$('pL').textContent='RM';
  $('rec').innerHTML=t.r.map(([k,q],i)=>`<tr><td>${esc(M[k].n)}</td><td><input data-i="${i}" type="number" step="0.1" value="${q}" aria-label="Kuantiti ${esc(M[k].n)}"></td><td class="lock">${esc(M[k].u)}</td><td class="num">${rm(unit(k)*q)}</td><td><button class="x" data-del="${i}" aria-label="Buang">×</button></td></tr>`).join('');
  $('addSel').innerHTML=Object.keys(M).filter(k=>!t.r.some(r=>r[0]===k)).map(k=>`<option value="${k}">${esc(M[k].n)}</option>`).join('');
  ['price','priceR','mins','lab','bdl','dc','dcR','sc','fee','addSel','addB'].forEach(id=>$(id).disabled=ro);
  document.querySelectorAll('#rec input,#rec .x').forEach(el=>el.disabled=ro);
  $('rName').textContent=t.n+' @ '+rm0(c.P);
  $('rProfit').textContent=rm(c.profit);$('rProfit').style.color=c.profit<0?'var(--bad)':'';
  const mc=c.m*100;$('rMargin').textContent=mc.toFixed(1)+'%';$('rMargin').style.color=mc>=S.target?'var(--ok)':mc>=0?'var(--warn)':'var(--bad)';
  const tot=Math.max(c.cost,c.P);
  $('bar').innerHTML=COL.map(([n,k,col])=>c[k]>0?`<i style="width:${c[k]/tot*100}%;background:${col}" title="${n}"></i>`:'').join('')+(c.profit>0?`<i style="width:${c.profit/tot*100}%;background:var(--ok)" title="Untung"></i>`:'');
  $('leg').innerHTML=COL.filter(([,k])=>c[k]>0).map(([n,k,col])=>`<tr><td><span class="dot" style="background:${col}"></span>${n}</td><td class="num">${rm(c[k])}</td></tr>`).join('')+`<tr><td><b>Kos penuh</b></td><td class="num"><b>${rm(c.cost)}</b></td></tr>`;
  const pts=[['Pulang modal',c.be],['Promo min',c.fl],['Standard',c.std],['Premium',c.prem]],hi=Math.max(c.prem,c.P)*1.12,x=v=>Math.min(97,Math.max(3,v/hi*100));
  $('ladder').innerHTML='<div class="lad-l"></div>'+pts.map(([n,v],i)=>`<div class="tick ${i%2?'t2':''}" style="left:${x(v)}%">${i%2?n+'<br>'+rm0(v):''}${i%2?'':'<span style="display:block;margin-top:30px">'+n+'<br>'+rm0(v)+'</span>'}</div>`).join('')+`<div class="pin" style="left:${x(c.P)}%" title="Harga sekarang"></div>`;
  $('ladder').style.marginBottom='56px';
  $('chips').innerHTML=`<div class="chip">Komisen Dr maksimum<b>${(c.mx*100).toFixed(0)}%</b>kekal margin ${S.target}%</div>${t.lab>0?`<div class="chip">Untung group (klinik + BDL)<b>${rm0(c.gp)}</b>BDL untung ${rm0(c.bp)} dari lab fee</div>`:''}<div class="chip">Diskaun maksimum<b>${rm0(Math.max(0,c.P-c.fl))}</b>sebelum bawah promo min</div>`;
  $('tip').innerHTML=c.profit<0?`<b>Rugi ${rm(-c.profit)}</b> setiap rawatan. Harga perlu sekurang-kurangnya ${rm0(c.be)} untuk pulang modal.`:mc<S.target?`Masih untung, tapi bawah sasaran ${S.target}%. Naikkan harga ke ${rm0(c.std)} atau kurangkan komisen ke ${(c.mx*100).toFixed(0)}%.`:`Sihat. Ada ruang ${rm0(c.P-c.fl)} untuk promo tanpa jatuh bawah margin ${S.floor}%.`;
}
function renderOH(){
  const ed=role==='owner';
  $('ohT').innerHTML=OH.map((o,i)=>`<tr><td>${esc(o.n)}${ed?` <button class="x" data-ohx="${i}" aria-label="Buang ${esc(o.n)}">×</button>`:''}</td><td class="num">${o.p&&!ed?'<span class="lock">Tersembunyi</span>':ed?`<input type="number" data-oh="${i}" value="${o.v}" aria-label="${esc(o.n)}">`:rm0(o.v)}</td></tr>`).join('')+`<tr><td><b>Jumlah</b></td><td class="num"><b>${rm0(ohTot())}</b></td></tr>`;
  ['cS','cH','cU','cUR','drR','ohN','ohB'].forEach(id=>$(id).disabled=!ed);
  $('cS').value=S.surg;$('cH').value=S.hrs;sv('cU',S.util);sv('cUR',S.util);$('drR').value=S.drRate;$('cUL').textContent='%';
  const hrs=S.surg*S.hrs*S.wk*S.util/100;
  $('ohK').innerHTML=`<div><b>${Math.round(hrs)}</b><span>jam kerusi produktif / bulan</span></div><div><b>${rm(ohMin()*60)}</b><span>overhead sejam kerusi</span></div><div><b>${rm(ohMin())}</b><span>overhead seminit</span></div>`;
}
function renderUse(){
  $('gapL').textContent=S.gap+'%';
  $('useT').innerHTML=Object.entries(M).map(([k,m])=>{const th=T.reduce((a,t)=>a+t.r.filter(x=>x[0]===k).reduce((b,x)=>b+x[1],0)*t.k,0),ac=ACT[k];
   if(!th)return'';if(ac==null)return`<tr><td>${esc(m.n)}</td><td class="num">${+th.toFixed(1)} ${esc(m.u)}</td><td class="num lock">—</td><td class="num lock">—</td><td class="num lock">—</td></tr>`;
   const d=(ac-th)/th*100,f=Math.abs(d)>S.gap;return`<tr><td>${esc(m.n)}</td><td class="num">${+th.toFixed(1)} ${esc(m.u)}</td><td class="num">${ac} ${esc(m.u)}</td><td class="num"><span class="tag ${f?(d>0?'r':'y'):'g'}">${d>0?'+':''}${d.toFixed(0)}%</span></td><td class="num">${rm0((ac-th)*unit(k))}</td></tr>`}).join('');
}
function renderMat(){renderUse();
  const mg=role!=='owner',val=(m,f)=>m.pend&&f in m.pend?m.pend[f]:m[f];
  $('matT').innerHTML=Object.entries(M).map(([k,m])=>`<tr><td>${esc(m.n)}${mg?'':` <button class="x" data-mx="${k}" aria-label="Buang ${esc(m.n)}">×</button>`}${m.pend?'<br><span class="wait">Menunggu kelulusan owner</span>':''}</td><td class="num"><input type="number" data-mk="${k}" data-f="pk" value="${mg?val(m,'pk'):m.pk}"></td><td class="num"><input type="number" data-mk="${k}" data-f="q" value="${mg?val(m,'q'):m.q}"></td><td>${esc(m.u)}</td><td class="num">${rm(unit(k))}</td></tr>`).join('');
  const P=Object.entries(M).filter(([,m])=>m.pend);
  $('pend').innerHTML=!P.length?'':mg?`<div class="pb"><b>${P.length} perubahan harga dihantar.</b> Kos rawatan masih guna harga lama sampai owner luluskan.</div>`:
   `<div class="pb"><b>${P.length} perubahan harga dari manager menunggu kelulusan</b>${P.map(([k,m])=>{const np=val(m,'pk'),nq=val(m,'q');return`<div class="pr"><span>${esc(m.n)}<br><small class="lock">${rm(m.pk)} / ${m.q} ${esc(m.u)} → <b>${rm(np)} / ${nq} ${esc(m.u)}</b> (seunit ${rm(m.pk/m.q)} → ${rm(np/nq)})</small></span><span class="act"><button class="ok" data-ap="${k}">Lulus</button><button data-rj="${k}">Tolak</button></span></div>`}).join('')}</div>`;
}
function renderSum(){
  const rows=T.map(t=>({n:t.n,v:calc(t).profit*t.k})).sort((a,b)=>b.v-a.v),mx=Math.max(1,...rows.map(x=>x.v)),tot=rows.reduce((a,x)=>a+x.v,0);
  $('mBars').innerHTML=rows.map(x=>`<div class="mb"><span>${esc(x.n)}</span><span class="t"><i style="width:${Math.max(0,x.v)/mx*100}%"></i></span><span class="num">${rm0(x.v)}</span></div>`).join('')+`<div class="mb" style="font-weight:800"><span>Jumlah</span><span></span><span class="num">${rm0(tot)}</span></div>`;
  sv('tgt',S.target);sv('tgtR',S.target);$('tgt').disabled=$('tgtR').disabled=role!=='owner';$('tgtL').textContent=S.target+'%';$('tgtL2').textContent='%';
  $('sumT').innerHTML=T.map((t,i)=>{const c=calc(t),m=c.m*100,cl=m>=S.target?'g':m>=0?'y':'r',o=openS.has(i);return`<tr class="${o?'open':''}"><td><button class="rowb" data-s="${i}" aria-expanded="${o}"><i>›</i>${esc(t.n)}</button></td><td class="num">${rm0(c.P)}</td><td class="num">${rm0(c.cost)}</td><td class="num">${rm0(c.profit)}</td><td><span class="tag ${cl}">${m.toFixed(0)}%</span></td><td class="num">${rm0(c.be)}</td><td class="num">${(c.mx*100).toFixed(0)}%</td><td class="num"><input class="ki" type="number" data-k="${i}" value="${t.k}" ${role!=='owner'?'disabled':''} aria-label="Kes sebulan"></td><td class="num">${rm0(c.profit*t.k)}</td></tr>`+(o?`<tr class="det"><td colspan="9" data-l="">${detail(t,c,i)}</td></tr>`:'')}).join('');
}
const openS=new Set();
function detail(t,c,i){
  const L=(a,b,v)=>`<div class="bl"><span>${a}${b?`<small>${b}</small>`:''}</span><span class="num">${rm(v)}</span></div>`;
  return `<div class="bd"><h4>Bahan</h4>${t.r.map(([k,q])=>L(esc(M[k].n),`${q} ${esc(M[k].u)} × ${rm(unit(k))}`,unit(k)*q)).join('')||'<div class="bl"><span class="lock">Tiada bahan</span></div>'}
  ${L('<b>Jumlah bahan</b>','',c.mat)}
  <h4>Kos lain</h4>${c.lab?L('Lab fee','',c.lab):''}${L('Overhead',`${t.min} minit × ${rm(ohMin())}/minit`,c.oh)}${L('Gaji asas Dr',`${t.min} minit × ${rm(S.drRate)}/jam`,c.drB)}${L('Komisen Dr',`${t.dc}% × ${rm(Math.max(c.P-c.lab,0))}`,c.drC)}${c.st?L('Insentif staf',`${t.sc}% × ${rm(c.P)}`,c.st):''}${L('Caj bayaran',`${S.fee}% × ${rm(c.P)}`,c.pf)}
  <div class="bl tot"><span>Kos penuh</span><span class="num">${rm(c.cost)}</span></div>
  <div class="bl tot" style="padding-top:0;color:${c.profit<0?'var(--bad)':'var(--ok)'}"><span>Untung klinik (harga ${rm0(c.P)})</span><span class="num">${rm(c.profit)}</span></div>
  ${c.lab>0?`${L('Untung BDL',`lab fee ${rm0(c.lab)} − kos BDL ${rm0(t.bdl||0)}`,c.bp)}<div class="bl tot" style="padding-top:0"><span>Untung group</span><span class="num">${rm(c.gp)}</span></div>`:''}
  ${role==='owner'?`<button class="go" data-go="${i}">Edit dalam Kalkulator</button>`:''}</div>`;
}
let PK={};
const W={s:1,g:2200,rn:0,rb:0,re:0,bo:0,ap:0,dp:0,lt:60,li:3.5,sg:0,o:0,k:0,u:60};
function renderPak(){
  const sel=PK.od.map(i=>T[i]),sum=sel.reduce((a,t)=>a+t.p,0);
  $('odC').innerHTML=T.map((t,i)=>`<label class="ck"><input type="checkbox" data-od="${i}" ${PK.od.includes(i)?'checked':''} ${role!=='owner'?'disabled':''}>${esc(t.n)}<span class="num" style="margin-left:auto">${rm0(t.p)}</span></label>`).join('');
  const comb={p:PK.odP,min:sel.reduce((a,t)=>a+t.min,0),lab:sel.reduce((a,t)=>a+t.lab,0),dc:PK.odDc,sc:sel.length?Math.max(...sel.map(t=>t.sc)):0,r:sel.flatMap(t=>t.r)};
  const c=calc(comb);sv('odP',PK.odP);sv('odR',PK.odP);['odP','odR'].forEach(id=>$(id).disabled=role!=='owner');
  $('odO').innerHTML=`<div class="vs"><span>Kalau buat berasingan</span><b class="num">${rm0(sum)}</b><span></span><span>Harga pakej</span><b class="num">${rm0(PK.odP)}</b><span class="lock">jimat pesakit ${rm0(sum-PK.odP)}</span><span>Kos penuh (${comb.min} minit)</span><b class="num">${rm0(c.cost)}</b><span></span><span>Promo min pakej</span><b class="num">${rm0(c.fl)}</b><span></span></div>
   <div class="big2 num" style="margin-top:12px;color:${c.profit<0?'var(--bad)':''}">${rm(c.profit)}</div><div class="sub">untung pakej · margin ${(c.m*100).toFixed(1)}%</div>`;
  ['bP','bV','bB','bM'].forEach((id,j)=>{sv(id,PK[['bP','bV','bB','bM'][j]]);$(id).disabled=role!=='owner'});$('bA').value=PK.bA;$('bAL').textContent=PK.bA+' / '+PK.bN;
  const v=PK.bA,rev=PK.bP-PK.bV*Math.max(0,PK.bN-v),visit={p:PK.bV,min:PK.bM,lab:0,dc:PK.bDc,sc:0,r:[['glove',2],['mask',1],['bib',1],['pouch',1]]},bond={p:0,min:PK.bBondMin,lab:0,dc:0,sc:0,r:[['glove',4],['mask',2],['bib',1],['pouch',2]]};
  const vc=calc(visit),bc=calc(bond),cost=PK.bB+bc.cost+v*vc.cost+(v>=PK.bN?PK.bD:0),pr=rev-cost;
  $('bO').innerHTML=`<div class="vs"><span>Pesakit bayar (${v} lawatan)</span><b class="num">${rm0(rev)}</b><span></span><span>Kos bonding + ${v} lawatan${v>=PK.bN?' + debond/retainer':''}</span><b class="num">${rm0(cost)}</b><span></span><span>Untung se-lawatan review</span><b class="num">${rm(vc.profit)}</b><span></span></div>
   <div class="big2 num" style="margin-top:12px;color:${pr<0?'var(--bad)':''}">${rm0(pr)}</div><div class="sub">untung keseluruhan kes · ${v<PK.bN?`pesakit lari ${PK.bN-v} lawatan = hilang ${rm0(PK.bV*(PK.bN-v))} hasil`:'pesakit datang cukup'}</div>
   <div class="tip">Tarik slider ke bawah untuk nampak kesan pesakit berhenti datang sebelum debond.</div>`;
}
function renderWif(){
  Object.keys(W).forEach(k=>$('w_'+k)&&sv('w_'+k,W[k]));sv('wUR',W.u);
  const car=1+S.car/100,fin=Math.max(0,W.ap-W.dp),inst=W.lt>0?(fin+fin*W.li/100*W.lt/12)/W.lt:0,intr=fin*W.li/100*W.lt/12;
  const L=[['Staf baru',W.s*W.g*car],['Naik basic',W.rn*W.rb*car],['Naik elaun tetap',W.rn*W.re],['Bonus (sebulan purata)',W.bo*car/12],['Ansuran loan aset',inst],['Kos lain',W.o]].filter(x=>x[1]>0);
  const extra=L.reduce((a,x)=>a+x[1],0),base=ohMin(),after=(ohTot()+extra)/((S.surg+W.sg)*S.hrs*S.wk*(W.u/100)*60);
  const b=T.map(t=>calc(t)),a=T.map(t=>calc(t,null,after));
  const pB=b.reduce((x,c,i)=>x+c.profit*T[i].k,0),pA=a.reduce((x,c,i)=>x+c.profit*T[i].k*(1+W.k/100),0),cases=T.reduce((x,t)=>x+t.k,0),avg=pB/cases;
  const need=avg>0?Math.ceil(extra/avg):0,d=pA-pB;
  $('wO2').innerHTML=`<div class="sub" style="margin:0">Untung sebulan selepas perubahan</div><div class="big2 num" style="color:${d<0?'var(--bad)':'var(--ok)'}">${d<0?'':'+'}${rm0(d)}</div>
   <div class="vs" style="margin:12px 0"><span>Sekarang</span><b class="num">${rm0(pB)}</b><span></span><span>Selepas</span><b class="num">${rm0(pA)}</b><span></span></div>
   <h4 class="wh" style="border:0;padding:0">Kos tambahan sebulan</h4>
   <div class="vs">${L.map(x=>`<span>${x[0]}</span><b class="num">${rm0(x[1])}</b><span></span>`).join('')||'<span class="lock">Tiada</span><b></b><span></span>'}<span><b>Jumlah</b></span><b class="num">${rm0(extra)}</b><span></span><span>Overhead seminit</span><b class="num">${rm(base)} → ${rm(after)}</b><span></span></div>
   ${extra>0?`<div class="tip">Kos tambahan ${rm0(extra)} sebulan perlu lebih kurang <b>${need} kes tambahan</b> sebulan (≈ ${Math.ceil(need/S.days)} sehari) untuk pulang modal, ikut untung purata ${rm0(avg)} se-kes.</div>`:''}
   ${W.ap>0?`<div class="tip">Aset ${rm0(W.ap)}: bayar tunai ${rm0(W.dp)}, loan ${rm0(fin)} × ${W.lt} bulan = ansuran <b>${rm0(inst)}</b>/bulan (jumlah faedah ${rm0(intr)}). ${d>0?`Duit tunai pulang dalam ≈ <b>${Math.ceil(W.dp/d)||0} bulan</b>. `:''}Lepas loan habis, untung naik lagi ${rm0(inst)} sebulan.</div>`:''}
   ${W.rn*W.rb>0||W.bo>0?`<p class="sub" style="margin-top:10px">Basic & bonus termasuk caruman majikan ${S.car}%. Elaun tetap tanpa caruman (dibayar sebagai service charge). Ubah di Tetapan.</p>`:''}
   <table class="tbl" style="margin-top:12px"><thead><tr><th>Rawatan</th><th class="num">Margin sekarang</th><th class="num">Selepas</th></tr></thead><tbody>${T.map((t,i)=>`<tr><td>${esc(t.n)}</td><td class="num">${(b[i].m*100).toFixed(0)}%</td><td class="num">${(a[i].m*100).toFixed(0)}%</td></tr>`).join('')}</tbody></table>`;
}
let qi=0,qp=0;
function renderQuo(){
  $('qT').value=qi;const t=T[qi],c=calc(t);sv('qP',qp);sv('qR',qp);$('qR').max=Math.ceil(c.prem*1.3/10)*10;
  const st=qp>=c.std?['g','Harga standard — boleh hantar terus']:qp>=c.fl?['y','Diskaun dalam had — boleh hantar']:qp>=c.be?['y','Bawah promo min — perlu kelulusan owner']:['r','Bawah kos — perlu kelulusan owner (rugi)'];
  $('qO').innerHTML=`<div class="qs tag ${st[0]}" style="display:block;border-radius:14px">${st[1]}</div>`;
  $('qL').innerHTML=`<span>Harga standard</span><b class="num">${rm0(c.std)}</b><span class="tag g">OK</span><span>Promo min</span><b class="num">${rm0(c.fl)}</b><span class="tag y">Had diskaun</span><span>Pulang modal</span><b class="num">${rm0(c.be)}</b><span class="tag r">Owner sahaja</span>`;
}
let SET=[];
function buildSET(){SET=[
 ['A',S,'target','Margin sasaran','%','Harga standard, warna Ringkasan, komisen Dr maks'],
 ['A',S,'floor','Margin promo minimum','%','Had diskaun Quotation Builder'],
 ['A',S,'prem','Harga premium lebih dari standard','%','Tangga harga'],
 ['A',S,'fee','Caj bayaran purata (kad / QR)','%','Semua rawatan'],
 ['A',S,'drRate','Gaji asas doktor','RM / jam','Kos doktor ikut minit kerusi'],
 ['B',PK,'odDc','Komisen Dr pakej ODD','%','Tab Pakej — One-Day Dentistry'],
 ['B',PK,'bN','Lawatan review dalam pakej braces','lawatan','Tab Pakej — Braces'],
 ['B',PK,'bDc','Komisen Dr se-lawatan review braces','%','Tab Pakej — Braces'],
 ['B',PK,'bBondMin','Masa kerusi bonding','minit','Tab Pakej — Braces'],
 ['B',PK,'bD','Kos debond + retainer','RM','Tab Pakej — Braces'],
 ['A',S,'gap','Beza stok teori vs sebenar ditanda','%','Tab Bahan — guna stok'],
 ['C',S,'wk','Minggu sebulan','minggu','Overhead seminit'],
 ['C',S,'days','Hari kerja sebulan','hari','What-if — kes sehari'],
 ['C',S,'car','Caruman majikan (KWSP + PERKESO + SIP)','%','What-if — gaji asas & bonus']];}
function renderSet(){
  const ro=role!=='owner';
  ['A','B','C'].forEach(g=>$('set'+g).innerHTML=SET.map((x,i)=>x[0]!==g?'':`<div class="f"><label>${x[3]} <span>${x[4]}</span></label><input type="number" step="any" class="num" data-st="${i}" value="${x[1][x[2]]}" ${ro?'disabled':''}><div class="lock" style="margin-top:3px">Guna dalam: ${x[5]}</div></div>`).join(''));
}
let PR=[];
let ps=0;
function pRow(x){const t=T[x.i],c0=calc(t),pp=t.p*(1-x.d/100),c=calc({...t,p:pp}),base=c0.profit*t.k,need=c.profit>0?Math.ceil(base/c.profit):null;return{t,c0,pp,c,need}}
function renderPro(){
  if(!PR.length)PR.push({n:'Promo baru',per:'',done:0,note:'',it:[]});if(ps>=PR.length)ps=PR.length-1;
  const p=PR[ps],ro=role!=='owner',ref=p.ref!=null?PR[p.ref]:null;
  $('proL').innerHTML=PR.map((x,i)=>`<button data-ps="${i}" class="${i===ps?'on':''}">${esc(x.n)}${x.done?'':' · aktif'}</button>`).join('')+(ro?'':'<button data-new="1">+ Promo baru</button>');
  sv('pN',p.n);sv('pPer',p.per);sv('pNote',p.note);['pN','pPer','pNote','pSel','pAddB'].forEach(id=>$(id).disabled=ro);
  let tn=0,ta=0;
  $('pT').innerHTML=p.it.map((x,j)=>{const r=pRow(x),pc=r.need?x.a/r.need*100:0;tn+=r.need||0;ta+=x.a;const old=ref&&ref.it.find(y=>y.i===x.i),on=old&&pRow(old).need;
   return`<tr><td>${esc(r.t.n)}${r.pp<r.c0.fl?'<br><span class="tag y">Bawah promo min</span>':''}${old?`<div class="ref">Tahun lepas: ${old.d}% · ${old.a}/${on??'rugi'} kes</div>`:''}</td><td class="num"><input type="number" data-pd="${j}" value="${x.d}" ${ro?'disabled':''}></td><td class="num">${rm0(r.pp)}</td><td class="num">${rm0(r.c.profit)}</td><td class="num">${r.need??'<span class="tag r">Rugi</span>'}</td><td class="num"><input type="number" data-pa="${j}" value="${x.a}" ${ro?'disabled':''}></td><td>${r.need?`<span class="tag ${pc>=100?'g':pc>=70?'y':'r'}">${pc.toFixed(0)}%</span>`:'—'}</td><td>${ro?'':`<button class="x" data-px="${j}" aria-label="Buang">×</button>`}</td></tr>`}).join('');
  $('pSel').innerHTML=T.map((t,i)=>p.it.some(x=>x.i===i)?'':`<option value="${i}">${esc(t.n)}</option>`).join('');
  const pc=tn?ta/tn*100:0;
  $('pSum').innerHTML=`<div class="big2 num">${ta} / ${tn} kes</div><div class="pg"><i style="width:${Math.min(100,pc)}%"></i></div>
   <div class="sub">${pc>=100?'Capai — untung bulan promo sama atau lebih dari bulan biasa.':`Capai ${pc.toFixed(0)}% — perlu ${Math.max(0,tn-ta)} kes lagi untuk untung sama macam bulan biasa.`}</div>
   ${ref?`<div class="tip">Rujukan: <b>${esc(ref.n)}</b> — ${esc(ref.note||'tiada nota')}</div>`:''}
   <p class="sub">"Kes perlu" = kes supaya untung sebulan masa promo sama dengan bulan biasa. Kes sebenar nanti auto dari Kumodent.</p>`;
  $('pHist').innerHTML=PR.map((x,i)=>{if(!x.done)return'';let n=0,a=0;x.it.forEach(y=>{n+=pRow(y).need||0;a+=y.a});const pc=n?a/n*100:0;
   return`<div class="hist"><b>${esc(x.n)}</b> <span class="lock">${esc(x.per)}</span><br>${x.it.map(y=>esc(T[y.i].n)+' '+y.d+'%').join(' · ')}<div class="pg"><i style="width:${Math.min(100,pc)}%"></i></div>${a}/${n} kes (${pc.toFixed(0)}%) — <i>${esc(x.note)}</i>${ro?'':`<div><button class="go" data-rl="${i}">Ulang tahun ni</button></div>`}</div>`}).join('');
}
function renderConn(){
  $('conn').innerHTML=[['Stock & Inventori','Sheet Stock (owner portal)','Harga pek bahan + stok keluar (teori vs sebenar)'],['Kumodent (CSV)','Sheet Bayaran Dr — tab Sales','Kes sebulan (Ringkasan) + kes sebenar (Promo)']].map(c=>`<div class="hist" style="margin:0"><b>${c[0]}</b><div class="lock">Sumber: ${c[1]}<br>Guna untuk: ${c[2]}</div><div style="margin-top:10px"><span class="tag y">Fasa 2</span> <span class="lock">Belum disambung — guna angka manual</span></div></div>`).join('');
}
const all=()=>{renderSet();renderConn();renderPro();renderCalc();renderOH();renderMat();renderSum();renderPak();renderWif();renderQuo()};
