(function(){
  var D=window.SQN_DATA; if(!D) return;
  var CAMP={
    NB:{name:"NC_B2B_TB_SEARCH-NONBRANDED",short:"Google · Non-branded",p:"google",seg:"B2B"},
    RTG:{name:"NC_B2B_TB_PMAX-RTG",short:"Google · PMax retargeting",p:"google",seg:"B2B"},
    PRO:{name:"NC_B2B_TB_PMAX-PROSPECTING",short:"Google · PMax prospecting",p:"google",seg:"B2B"},
    BR:{name:"NC_B2B_TB_SEARCH-BRANDED",short:"Google · Branded",p:"google",seg:"B2B"},
    MB2B:{name:"NC_B2B_All-products_Evergreen_Lead-Gen",short:"Meta · B2B lead gen",p:"meta",seg:"B2B"},
    B2CS:{name:"NC_B2C_SALES_SEARCH",short:"Google · B2C search",p:"google",seg:"B2C"},
    B2CP:{name:"NC_B2C_SALES_PMAX-PROS_New",short:"Google · B2C PMax",p:"google",seg:"B2C"},
    MB2C:{name:"NC_B2C_All-products_Evergreen_Sales",short:"Meta · B2C sales",p:"meta",seg:"B2C"}
  };
  var GB2B=["NB","RTG","PRO","BR"], B2B=GB2B.concat(["MB2B"]), B2C=["B2CS","B2CP","MB2C"];
  var MS=864e5, t0=Date.parse(D.start+"T00:00:00Z"), last=iso(t0+(D.days-1)*MS);
  function iso(t){return new Date(t).toISOString().slice(0,10)}
  function idx(d){return Math.round((Date.parse(d+"T00:00:00Z")-t0)/MS)}
  function add(d,n){return iso(Date.parse(d+"T00:00:00Z")+n*MS)}
  function minS(a,b){return a<b?a:b} function maxS(a,b){return a>b?a:b}
  var MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function nice(d){var p=d.split("-"); return MON[+p[1]-1]+" "+(+p[2])}
  function niceR(a,b){return a===b?nice(a)+", "+a.slice(0,4):nice(a)+" – "+nice(b)+", "+b.slice(0,4)}
  function n0(v){return Math.round(v).toLocaleString("en-US")}
  function n1(v){return (Math.round(v*10)/10).toLocaleString("en-US")}
  function usd(v,dp){return isFinite(v)?"$"+v.toLocaleString("en-US",{minimumFractionDigits:dp||0,maximumFractionDigits:dp||0}):"–"}
  function pct(v){return isFinite(v)?(v*100).toFixed(1)+"%":"–"}
  function xr(v){return isFinite(v)&&v>0?v.toFixed(1)+"x":"–"}
  function div(a,b){return b?a/b:NaN}
  function cell(v,cls){return '<td class="num'+(cls?" "+cls:"")+(v==="–"?" muted":"")+'">'+v+"</td>"}

  function adsSum(keys,a,b){var r={c:0,s:0,v:0,x:0,y:0}; if(a>b) return r; var i0=Math.max(0,idx(a)),i1=Math.min(D.days-1,idx(b));
    keys.forEach(function(k){var rows=D.ads[k]; if(!rows) return; for(var i=i0;i<=i1;i++){var x=rows[i]; if(!x) continue;
      if(k.charAt(0)==="M"){r.c+=x[0];r.s+=x[1];r.v+=x[2];r.x+=x[3];r.y+=x[4];} else {r.c+=x[0];r.s+=x[1];r.v+=x[2];r.y+=x[3];}}});
    return r;}
  /* r.c clicks, r.s spend, r.v Google conversions or Meta leads, r.x Meta purchases, r.y value */
  var REJ=D.statuses.indexOf("Rejected"), CONV=D.statuses.indexOf("Converted"), NV=D.reasons.indexOf("Not valid");
  function leads(a,b,f){return D.leads.filter(function(l){return l[0]>=a&&l[0]<=b&&f(l)})}
  function deals(a,b,f){return D.deals.filter(function(x){return x[0]>=a&&x[0]<=b&&f(x)})}
  function sum(arr,i){return arr.reduce(function(s,x){return s+x[i]},0)}

  var st={from:D.start,to:last,p:"all"};
  var $=function(id){return document.getElementById(id)};

  function render(){
    var a=st.from,b=st.to, cb=minS(b,D.leadsThrough), crmOk=a<=D.leadsThrough;
    $("rng-label").textContent=niceR(a,b);
    $("cov").hidden=b<=D.leadsThrough;
    $("cov-txt").textContent=crmOk?"Lead metrics (leads, cost per lead, conversion and book rates) use "+niceR(a,cb)+": the latest Salesforce leads export ends "+nice(D.leadsThrough)+". Spend, clicks, deals and revenue cover the full range.":"The selected range starts after "+nice(D.leadsThrough)+", when the latest Salesforce leads export ends, so lead metrics are empty. Spend, clicks, deals and revenue still cover the full range.";
    var g=adsSum(GB2B,a,b), m=adsSum(["MB2B"],a,b), bk=deals(a,b,function(x){return x[2]==="B"&&(x[3]==="G"||x[3]==="M")});
    var rev=sum(bk,1), spend=g.s+m.s;
    var gC=adsSum(B2B,a,cb), lB2B=crmOk?leads(a,cb,function(l){return l[1]==="B2B"&&(l[2]==="G"||l[2]==="M")}):[];
    var c=adsSum(B2C,a,b);
    setK("k-rev",usd(rev),bk.length+" booked deals from paid ads");
    setK("k-roas",xr(div(rev,spend)),"On "+usd(spend)+" B2B ad spend");
    setK("k-cpl",crmOk?usd(div(gC.s,lB2B.length)):"–",crmOk?lB2B.length+" B2B CRM leads · "+niceR(a,cb):"No leads data for this range");
    setK("k-b2c",xr(div(c.y,c.s)),usd(c.y)+" tracked sales on "+usd(c.s));
    funnel(); attributed(a,b); cpl(a,cb,crmOk); quality(a,cb,crmOk); keywords(a,b,cb,crmOk); b2c(a,b);
    try{var u=new URL(location.href); u.searchParams.set("from",a); u.searchParams.set("to",b); history.replaceState(null,"",u.pathname+u.search+location.hash);}catch(e){}
    [].forEach.call(document.querySelectorAll(".dr-presets button"),function(btn){btn.setAttribute("aria-pressed",btn.dataset.f===a&&btn.dataset.t===b)});
    $("dr-from").value=a; $("dr-to").value=b;
  }
  function setK(id,v,sub){var e=$(id); e.querySelector(".value").textContent=v; e.querySelector(".sub").textContent=sub;}

  function funnel(){
    var a=st.from, b=minS(st.to,D.leadsThrough), ok=a<=b, P={all:["G","M"],google:["G"],meta:["M"]};
    function calc(p){var keys=p==="all"?B2B:p==="google"?GB2B:["MB2B"], ad=ok?adsSum(keys,a,b):{c:0,s:0};
      var L=ok?leads(a,b,function(l){return l[1]==="B2B"&&P[p].indexOf(l[2])>=0}):[];
      var Bk=ok?deals(a,b,function(x){return x[2]==="B"&&P[p].indexOf(x[3])>=0}):[];
      var rj=L.filter(function(l){return l[4]===REJ}).length, inv=L.filter(function(l){return l[5]===NV}).length;
      return {c:ad.c,s:ad.s,l:L.length,rj:rj,inv:inv,bk:Bk.length,rev:sum(Bk,1),cr:div(L.length,ad.c),br:div(Bk.length,L.length),rr:div(rj,L.length)};}
    var p=st.p, x=calc(p), o=p==="google"?"meta":p==="meta"?"google":null, y=o?calc(o):null, on=o==="meta"?"Meta":"Google";
    var R=$("funnel"); function s(k,v){var e=R.querySelector('[data-k="'+k+'"]'); if(e) e.textContent=v}
    function f(k,on2){var e=R.querySelector('[data-k="'+k+'"]'); if(e) e.hidden=!on2}
    $("fwin").textContent=ok?niceR(a,b):"no lead data in range";
    s("clicks",n0(x.c)); s("spend",usd(x.s)); s("cpc",usd(div(x.s,x.c),2));
    s("leads",n0(x.l)); s("cpl",usd(div(x.s,x.l))); s("cr",pct(x.cr)); s("cr2",pct(x.cr)); s("inv",n0(x.inv)); s("invr",x.l?"("+Math.round(x.inv/x.l*100)+"%)":""); s("rej",n0(x.rj)); s("rejr",isFinite(x.rr)?"("+Math.round(x.rr*100)+"%)":"");
    s("booked",n0(x.bk)); s("cpb",usd(div(x.s,x.bk))); s("br",pct(x.br)); s("br2",pct(x.br)); s("rev",usd(x.rev)); s("roas",x.rev?"("+xr(div(x.rev,x.s))+")":"");
    s("cr_cmp",o?"· "+on+" "+pct(y.cr):""); s("br_cmp",o?"· "+on+" "+pct(y.br):"");
    f("cr_leak",!!o&&x.cr<y.cr/2); f("br_leak",!!o&&x.br<y.br/2); f("rej_leak",!!o&&x.rr>y.rr*1.5);
    [].forEach.call(R.querySelectorAll(".fseg button"),function(btn){btn.setAttribute("aria-pressed",btn.dataset.p===p)});
  }

  function attributed(a,b){
    var rows="", T={n:0,r:0,s:0};
    ["BR","RTG","PRO","NB","MB2B","B2CS","B2CP"].forEach(function(k){
      var bk=deals(a,b,function(x){return x[2]==="B"&&x[4]===k}); if(!bk.length) return;
      var r=sum(bk,1), sp=adsSum([k],a,b).s; T.n+=bk.length; T.r+=r; T.s+=sp;
      rows+='<tr><td class="c">'+CAMP[k].name+(CAMP[k].seg==="B2C"?' <span class="tag">B2B deal</span>':"")+"</td>"+cell(n0(bk.length))+cell(usd(r))+cell(usd(sp))+cell(xr(div(r,sp)),"hl")+cell(usd(div(r,bk.length)))+"</tr>";});
    if(!rows) rows='<tr><td class="c" colspan="6">No booked deals traced to a campaign in this range.</td></tr>';
    else rows+='<tr class="total"><td>Attributed total</td>'+cell(n0(T.n))+cell(usd(T.r))+cell(usd(T.s))+cell(xr(div(T.r,T.s)),"hl")+cell(usd(div(T.r,T.n)))+"</tr>";
    $("t-attr").innerHTML=rows;
  }

  function cpl(a,b,ok){
    var rows="", T={s:0,p:0,c:0};
    B2B.forEach(function(k){var ad=ok?adsSum([k],a,b):{s:0,v:0}, L=ok?leads(a,b,function(l){return l[1]==="B2B"&&l[3]===k}).length:0;
      T.s+=ad.s; T.p+=ad.v; T.c+=L;
      rows+='<tr><td class="c">'+CAMP[k].short+"</td>"+cell(usd(ad.s))+cell(n1(ad.v))+cell(n0(L))+cell((L-ad.v>=0?"+":"−")+n1(Math.abs(L-ad.v)))+cell(usd(div(ad.s,ad.v)),"split")+cell(usd(div(ad.s,L)))+"</tr>";});
    rows+='<tr class="total"><td>Total B2B</td>'+cell(usd(T.s))+cell(n1(T.p))+cell(n0(T.c))+cell((T.c-T.p>=0?"+":"−")+n1(Math.abs(T.c-T.p)))+cell(usd(div(T.s,T.p)),"split")+cell(usd(div(T.s,T.c)),"hl")+"</tr>";
    $("t-cpl").innerHTML=rows; $("cplwin").textContent=ok?niceR(a,b):"no lead data in range";
  }

  var AG={FB:"196757588871",TB:"180225353887",CEE:"201575995660",HOL:"181839968770",TW:"174752288043",BR:"192508409662"};
  var KWROWS=[
    {grp:"Non-branded search"},
    {label:"fun activities for company events",ag:AG.FB,kw:"fun activities for company events",s:[["K_FUNACT",1]]},
    {label:"Other Fun Building keywords",ag:AG.FB,other:["fun activities for company events"],s:[["AG_FB",1],["K_FUNACT",-1]]},
    {label:"team building nyc",ag:AG.TB,kw:"team building nyc",s:[["K_TBNYC",1]]},
    {label:"team building activities nyc",ag:AG.TB,kw:"team building activities nyc",s:[["K_TBANYC",1]]},
    {label:"team building activities new york",ag:AG.TB,kw:"team building activities new york",s:[["K_TBANY",1]]},
    {label:"Other Team Building NYC keywords",ag:AG.TB,other:["team building nyc","team building activities nyc","team building activities new york"],s:[["AG_TB",1],["K_TBNYC",-1],["K_TBANYC",-1],["K_TBANY",-1]]},
    {label:"Corporate Events Evergreen · all keywords",ag:AG.CEE,s:[["AG_CEE",1]]},
    {label:"Holiday Events · all keywords",ag:AG.HOL,s:[["AG_HOL",1]]},
    {label:"teamwork workshops · all keywords",ag:AG.TW,s:[["@NB",1],["AG_FB",-1],["AG_TB",-1],["AG_CEE",-1],["AG_HOL",-1]]},
    {grp:"Branded search"},
    {label:"the squadron nyc",ag:AG.BR,kw:"the squadron nyc",s:[["K_SQNYC",1]]},
    {label:"nyc squadron",ag:AG.BR,kw:"nyc squadron",s:[["K_NYCSQ",1]]},
    {label:"Other branded keywords",ag:AG.BR,other:["the squadron nyc","nyc squadron"],s:[["@BR",1],["K_SQNYC",-1],["K_NYCSQ",-1]]}
  ];
  function kwSpend(r,a,b){var o={c:0,s:0}; if(a>b) return o; var i0=Math.max(0,idx(a)),i1=Math.min(D.days-1,idx(b));
    r.s.forEach(function(p){var rows=p[0].charAt(0)==="@"?D.ads[p[0].slice(1)]:D.kw[p[0]]; if(!rows) return; for(var i=i0;i<=i1;i++){var x=rows[i]; if(x){o.c+=p[1]*x[0]; o.s+=p[1]*x[1];}}});
    o.c=Math.max(0,o.c); o.s=Math.max(0,o.s); return o;}
  function kwHit(r,kw,ag){if(ag!==r.ag) return false; if(r.kw) return kw===r.kw; if(r.other) return r.other.indexOf(kw)<0; return true;}
  function keywords(a,b,cb,ok){
    var rows="";
    KWROWS.forEach(function(r){
      if(r.grp){rows+='<tr class="kwgrp"><td colspan="9">'+r.grp+"</td></tr>"; return;}
      var sp=kwSpend(r,a,b), spC=ok?kwSpend(r,a,cb):{s:0};
      var L=ok?leads(a,cb,function(l){return l[1]==="B2B"&&kwHit(r,l[6],l[7])}):[], rj=L.filter(function(l){return l[4]===REJ}).length, rr=div(rj,L.length);
      var bk=deals(a,b,function(x){return x[2]==="B"&&kwHit(r,x[6],x[7])}), rev=sum(bk,1);
      var flag=(L.length>=3&&rr>=0.6)?"neg":"", dead=sp.s>=500&&!bk.length&&L.length<=1;
      rows+='<tr'+(dead?' class="kwdead"':"")+'><td class="c">'+r.label+"</td>"+cell(usd(sp.s))+cell(n0(sp.c))+cell(n0(L.length))+cell(L.length?n0(rj)+" ("+Math.round(rr*100)+"%)":"–",flag)+cell(usd(div(spC.s,L.length)))+cell(n0(bk.length),bk.length?"hl":"")+cell(usd(rev))+cell(xr(div(rev,sp.s)))+"</tr>";});
    $("t-kw").innerHTML=rows; $("kwwin").textContent=ok?niceR(a,cb):"no lead data in range";
  }
  function quality(a,b,ok){
    var groups=[["BR","Google · Branded"],["RTG","Google · PMax retargeting"],["PRO","Google · PMax prospecting"],["NB","Google · Non-branded"],["MB2B","Meta · B2B lead gen"],["_","No paid ad tag"]], rows="";
    groups.forEach(function(gp){
      var L=ok?leads(a,b,function(l){return l[1]==="B2B"&&(gp[0]==="_"?B2B.indexOf(l[3])<0:l[3]===gp[0])}):[];
      var nv=L.filter(function(l){return l[5]===NV}).length, rj=L.filter(function(l){return l[4]===REJ}), cv=L.filter(function(l){return l[4]===CONV}).length, rr=div(rj.length,L.length);
      var rc={}; rj.forEach(function(l){var r=D.reasons[l[5]]||"Not given"; rc[r]=(rc[r]||0)+1});
      var top=Object.keys(rc).sort(function(p,q){return rc[q]-rc[p]})[0];
      rows+="<tr"+(gp[0]==="_"?' class="subtotal"':"")+'><td class="c">'+gp[1]+"</td>"+cell(n0(L.length))+cell(n0(cv))+cell(n0(L.length-cv-rj.length))+cell(n0(rj.length))+cell(L.length?Math.round(rr*100)+"%":"–",rr>=0.45?"neg":rr<=0.15&&L.length?"pos":"")+cell(L.length?n0(nv)+" ("+Math.round(nv/L.length*100)+"%)":"–",nv/L.length>=0.15?"neg":"")+"<td>"+(top?top+" ("+rc[top]+")":"–")+"</td></tr>";});
    $("t-qual").innerHTML=rows; $("qwin").textContent=ok?niceR(a,b):"no lead data in range";
  }

  function b2c(a,b){
    var rows="", G={s:0,v:0,y:0}, M={s:0,v:0,y:0};
    B2C.forEach(function(k){var ad=adsSum([k],a,b), conv=k==="MB2C"?ad.x:ad.v, T=CAMP[k].p==="meta"?M:G; T.s+=ad.s; T.v+=conv; T.y+=ad.y;
      rows+='<tr><td class="c">'+CAMP[k].name+'</td><td class="mt">'+(CAMP[k].p==="meta"?"Meta":"Google")+"</td>"+cell(usd(ad.s))+cell(n1(conv))+cell(usd(div(ad.s,conv)))+cell(xr(div(ad.y,ad.s)),"sec")+"</tr>";});
    function tot(lbl,t,cls){return '<tr class="'+cls+'"><td>'+lbl+"</td><td></td>"+cell(usd(t.s))+cell(n1(t.v))+cell(usd(div(t.s,t.v)),cls==="total"?"hl":"")+cell(xr(div(t.y,t.s)),"sec")+"</tr>"}
    rows+=tot("Google total",G,"subtotal")+tot("Meta total",M,"subtotal")+tot("Total B2C",{s:G.s+M.s,v:G.v+M.v,y:G.y+M.y},"total");
    $("t-b2c").innerHTML=rows;
  }

  function setRange(f,t){f=maxS(D.start,minS(f,last)); t=maxS(D.start,minS(t,last)); if(f>t){var z=f;f=t;t=z} st.from=f; st.to=t; render();}
  var pres=[["Last 7 days",add(last,-6),last],["Last 14 days",add(last,-13),last],["Last 30 days",add(last,-29),last],["This month",last.slice(0,8)+"01",last],["Last month",add(last.slice(0,8)+"01",-1).slice(0,8)+"01",add(last.slice(0,8)+"01",-1)],["All dates",D.start,last]];
  $("dr-presets").innerHTML=pres.map(function(p){return '<button type="button" data-f="'+p[1]+'" data-t="'+p[2]+'">'+p[0]+"</button>"}).join("");
  [].forEach.call(document.querySelectorAll(".dr-presets button"),function(btn){btn.addEventListener("click",function(){setRange(btn.dataset.f,btn.dataset.t)})});
  ["dr-from","dr-to"].forEach(function(id){var e=$(id); e.min=D.start; e.max=last;});
  $("dr-apply").addEventListener("click",function(){var f=$("dr-from").value,t=$("dr-to").value; if(!f||!t){$("dr-err").hidden=false;return} $("dr-err").hidden=true; setRange(f,t)});
  [].forEach.call(document.querySelectorAll("#funnel .fseg button"),function(btn){btn.addEventListener("click",function(){st.p=btn.dataset.p; funnel()})});
  $("asof").textContent="Ads through "+nice(last)+" · Leads through "+nice(D.leadsThrough)+" · Deals through "+nice(D.oppsAsOf);
  var q=new URLSearchParams(location.search), qf=q.get("from"), qt=q.get("to");
  if(qf&&qt&&/^\d{4}-\d\d-\d\d$/.test(qf)&&/^\d{4}-\d\d-\d\d$/.test(qt)) setRange(qf,qt); else render();
})();

(function(){
  var tabs=[].slice.call(document.querySelectorAll(".tabs [role=tab]"));
  function fit(fr){try{var d=fr.contentDocument; if(!d||!d.body) return; fr.style.height=Math.max(d.documentElement.scrollHeight,d.body.scrollHeight)+"px";}catch(e){}}
  function load(panel){var fr=panel.querySelector("iframe[data-src]"); if(!fr||fr.src) return; fr.addEventListener("load",function(){
      try{var d=fr.contentDocument, s=d.createElement("style"); s.textContent=".tabs{display:none!important} .sheet{padding-left:0!important;padding-right:0!important}"; d.head.appendChild(s);
        if(window.ResizeObserver) new ResizeObserver(function(){fit(fr)}).observe(d.body);}catch(e){} fit(fr); setTimeout(function(){fit(fr)},600);});
    fr.src=fr.dataset.src;}
  function show(id,push){tabs.forEach(function(t){var on=t.getAttribute("aria-controls")===id, p=document.getElementById(t.getAttribute("aria-controls")); t.setAttribute("aria-selected",on); p.hidden=!on; if(on) load(p);});
    if(push) history.replaceState(null,"",location.pathname+location.search+"#"+id);}
  tabs.forEach(function(t){t.addEventListener("click",function(){show(t.getAttribute("aria-controls"),true); window.scrollTo(0,0);})});
  var h=location.hash.slice(1); if(h&&document.getElementById(h)&&document.getElementById(h).classList.contains("tab-panel")) show(h,false);
})();
