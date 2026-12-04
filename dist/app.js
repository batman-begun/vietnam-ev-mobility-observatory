const {copy,evidence,sources} = window.observatory;
const app=document.querySelector('#app');
const state={lang:['vi','en','zh'].includes(new URLSearchParams(location.search).get('lang'))?new URLSearchParams(location.search).get('lang'):'vi',region:'hn',scenario:'base',filter:'all',limit:10,params:{...model.initial}};
const anchors=['market','vehicles','forecast','economics','sources'];
const requestedSection = location.hash.slice(1);
const mapLinkLabels = {vi:'Bản đồ 3D',en:'3D map',zh:'3D 地图'};
const configKeys=['rent','use','loss','service','km','downtime','hourly','petrol'];
const limits=[[0,20000000,50000],[0,100,1],[0,100,.5],[0,5000000,50000],[0,12000,100],[0,360,1],[1,200000,100],[0,10000000,10000]];
const escapeHTML=(x)=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cite=ids=>ids.filter(id=>sources[id]).map(id=>'<a href="#src-'+id+'">['+id+']</a>').join(' ');
const labels={vi:['Tất cả','Sạc','Đổi pin','Số đối thủ','Lịch sử dữ liệu','Sơ đồ cụm nghiên cứu','Tải sổ dữ liệu'],en:['All','Plug-in','Swap','Number to compare','Event chronology','Study cluster diagram','Download evidence ledger'],zh:['全部','充电','换电','对比数量','事件时间线','研究片区示意图','下载数据登记表']};
const nf=(n,f=0)=>new Intl.NumberFormat(copy[state.lang].lang,{maximumFractionDigits:f}).format(n);
const article=([title,body,codes])=>'<article class="card"><h3>'+title+'</h3><p>'+body+'</p><div class="codes">'+cite(codes.split(','))+'</div></article>';
const cellTable=(columns,rows)=>'<div class="tablebox"><table><thead><tr>'+columns.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(item=>'<tr>'+item.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function draw() {
  const c=copy[state.lang], l=labels[state.lang];
  document.documentElement.lang=c.lang;
  document.title=c.title+' | Vietnam EV Mobility Observatory';
  app.innerHTML='<header class="mast"><div class="wrap"><div class="top"><span class="brand">Vietnam EV Mobility Observatory</span><div class="langs">'+[['vi','VI'],['en','EN'],['zh','中文']].map(([id,title])=>'<button type="button" data-lang="'+id+'" aria-pressed="'+(state.lang===id)+'">'+title+'</button>').join('')+'</div></div>'+
    '<div class="hero"><div><div class="issue">'+c.issue+'</div><h1>'+c.title+'</h1><p class="deck">'+c.subtitle+'</p><p>'+c.summary+'</p><p><strong>'+c.author+'</strong></p></div>'+
    '<div class="map"><svg viewBox="0 0 280 240" role="img" aria-label="'+l[5]+'"><path class="map-bg" d="M98 22l36 6 19 20 24 5-16 18-22 9 11 20 21 20 12 26 0 25-13 19-23 16-10 16-23-4-10 10-17-12 5-18 25-22 10-25-13-22-15-25-17-20-11-29 13-9z"/><path d="M128 57Q87 125 136 183" fill="none" stroke="currentColor" stroke-dasharray="5 5"/><circle class="active-point" cx="128" cy="57" r="6"/><circle class="active-point" cx="136" cy="183" r="6"/><text x="143" y="56" fill="currentColor" font-size="13">'+c.regions[1]+'</text><text x="150" y="187" fill="currentColor" font-size="13">'+(state.lang==='en'?'HCMC':c.regions[2])+'</text></svg><div class="mini-links"><button data-region="hn">'+c.regions[1]+'</button><button data-region="hcm">'+c.regions[2]+'</button></div></div></div></div></header>'+
    '<nav><div class="wrap nav">'+anchors.map((id,i)=>'<a href="#'+id+'">'+c.nav[i]+'</a>').join('')+'<a href="./?lang='+state.lang+'">'+mapLinkLabels[state.lang]+'</a><a href="report-'+state.lang+'.pdf">'+c.pdf+'</a></div></nav>'+
    '<main class="wrap"><div class="numbers">'+[735000,406453,20].map((v,i)=>'<div><b>'+nf(v)+'</b><small>'+c.metrics[i]+'</small></div>').join('')+'</div>'+
    '<section id="market"><h2>'+c.market+'</h2><div class="story">'+c.sections.slice(0,4).map(article).join('')+'</div><details><summary>'+l[4]+'</summary><ul>'+evidence.events.map(row=>'<li>'+row[0]+' · '+row[1]+' · '+escapeHTML(row[3])+' '+cite([row[2]])+'</li>').join('')+'</ul></details></section>'+
    '<section id="vehicles"><h2>'+c.vehicles+'</h2><p>'+c.quotes+'</p><div class="tools"><label>'+c.columns[1]+' <select id="vehicle-filter">'+['all','charge','swap'].map((id,i)=>'<option value="'+id+'" '+(id===state.filter?'selected':'')+'>'+l[i]+'</option>').join('')+'</select></label></div><div id="vehicle-table"></div><div class="story">'+c.sections.slice(4,6).map(article).join('')+'</div><h3 style="margin-top:18px">'+c.competitors+'</h3><div class="tools"><label>'+l[3]+' <select id="competitor-limit">'+[3,5,10].map(x=>'<option '+(x===state.limit?'selected':'')+'>'+x+'</option>').join('')+'</select></label></div><ol id="watch-list" class="watch"></ol></section>'+
    '<section id="forecast"><h2>'+c.forecast+'</h2><p>'+c.scenario+'</p><div class="tools"><select id="region" aria-label="'+c.market+'">'+['vn','hn','hcm'].map((id,i)=>'<option value="'+id+'" '+(state.region===id?'selected':'')+'>'+c.regions[i]+'</option>').join('')+'</select><select id="scenario" aria-label="'+c.forecast+'">'+['slow','base','fast'].map((id,i)=>'<option value="'+id+'" '+(state.scenario===id?'selected':'')+'>'+c.cases[i]+'</option>').join('')+'</select></div><div id="chart" class="chart"></div><a class="download" href="quarterly.csv">'+c.quarters+'</a><details><summary>2027–2031</summary><div id="forecast-table"></div></details><div class="story">'+c.sections.slice(6,8).map(article).join('')+'</div></section>'+
    '<section id="economics"><h2>'+c.economics+'</h2><p>'+c.assumptions+'</p><div class="fields">'+configKeys.map((key,i)=>'<label>'+c.fields[i]+'<input type="number" inputmode="decimal" min="'+limits[i][0]+'" max="'+limits[i][1]+'" step="'+limits[i][2]+'" value="'+(key==='use'||key==='loss'?Math.round(state.params[key]*1000)/10:state.params[key])+'" data-field="'+key+'"></label>').join('')+'</div><div class="pills" id="economics-values" aria-live="polite"></div><a class="download" href="pnl.csv">'+c.pnl+'</a><div class="story">'+c.sections.slice(8).map(article).join('')+'</div></section>'+
    '<section id="sources"><h2>'+c.source+'</h2><p>'+c.sourceIntro+'</p><a class="download" href="evidence.csv">'+l[6]+' (CSV)</a><ul class="sources">'+Object.entries(sources).map(([id,[name,href]])=>'<li id="src-'+id+'"><a href="'+escapeHTML(href)+'">['+id+'] '+escapeHTML(name)+'</a></li>').join('')+'</ul></section><footer>'+c.author+' · '+c.issue+'</footer></main>';
  showWatch();showVehicles();showForecast();showEconomics();
}
function showVehicles(){
  const c=copy[state.lang];
  document.querySelector('#vehicle-table').innerHTML=cellTable(c.columns,evidence.vehicles.filter(v=>state.filter==='all'||v[8]===state.filter).map(v=>[v[0],v[1],v[2]===null?'—':nf(v[2],2),v[3]??'—',v[4]?v[4]+' km'+(v[1]==='Evo Grand II'?' (×2)':''):'—',cite([...new Set([v[6],v[7]])])]));
}
function showWatch(){
  const c=copy[state.lang];
  document.querySelector('#watch-list').innerHTML=evidence.competitors.slice(0,state.limit).map(([name,desc,...ids],i)=>'<li><strong>'+name+'</strong><br>'+(c.competitorNotes?.[i]??desc)+'<br><span class="codes">'+cite(ids)+'</span></li>').join('');
}
function showForecast(){
  const c=copy[state.lang], readings=model.scenario(state.region,state.scenario), palette={slow:'#99702a',base:'#097d68',fast:'#345da8'};
  const point=(r,i)=>[62+i*32,222-r.electric/10000*186];
  const grid=[0,2500,5000,7500,10000].map(n=>{const y=point({electric:n},0)[1];return '<line x1="62" x2="670" y1="'+y+'" y2="'+y+'" stroke="#d1ded4"/><text x="55" y="'+(y+4)+'" text-anchor="end">'+nf(n)+'</text>';}).join('');
  const chart=Object.keys(palette).map(name=>{const series=model.scenario(state.region,name);return '<polyline points="'+series.map(point).map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+palette[name]+'" stroke-width="'+(name===state.scenario?4:2)+'" opacity="'+(name===state.scenario?1:.55)+'"/>';}).join('');
  document.querySelector('#chart').innerHTML='<svg viewBox="0 0 710 275" role="img" aria-label="'+c.forecast+'" font-family="system-ui" font-size="14" fill="#526764">'+grid+chart+readings.filter((_,i)=>i%4===0).map((r,i)=>'<text x="'+(62+i*128)+'" y="248">'+r.period.slice(0,4)+'</text>').join('')+'</svg><div aria-label="'+c.forecast+'">'+Object.entries(palette).map(([key,color],i)=>'<span style="margin-right:16px;color:'+color+'">● '+c.cases[i]+'</span>').join('')+'</div>';
  document.querySelector('#forecast-table').innerHTML=cellTable(c.qcols,readings.map(r=>[r.period,nf(r.electric),nf(r.electricReplacements),nf(r.policy,2),nf(100*r.infra,1)+'%']));
}
function showEconomics(){
  const c=copy[state.lang],e=model.economics(state.params);
  document.querySelector('#economics-values').innerHTML=[nf(e.profit)+' ₫',Number.isFinite(e.utilization)?nf(e.utilization*100,1)+'%':'—',nf(e.energy)+' ₫',nf(e.downtimeValue)+' ₫'].map((v,i)=>'<div><b>'+v+'</b><small>'+c.outputs[i]+'</small></div>').join('');
}
app.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b?.dataset.lang){state.lang=b.dataset.lang;const url=new URL(location.href);url.searchParams.set('lang',state.lang);history.replaceState(null,'',url);draw();document.querySelector('[data-lang="'+state.lang+'"]').focus({preventScroll:true});}
  if(b?.dataset.region){state.region=b.dataset.region;document.querySelector('#region').value=state.region;showForecast();document.querySelector('#forecast').scrollIntoView();}
});
app.addEventListener('change',e=>{
  const {id,value}=e.target;
  if(id==='vehicle-filter'){state.filter=value;showVehicles();}
  if(id==='competitor-limit'){state.limit=Number(value);showWatch();}
  if(id==='region'||id==='scenario'){state[id]=value;showForecast();}
});
app.addEventListener('input',e=>{
  const el=e.target,key=el.dataset.field;
  if(!key||el.value===''||!Number.isFinite(el.valueAsNumber))return;
  const bounded=Math.max(Number(el.min),Math.min(Number(el.max),el.valueAsNumber));
  state.params[key]=bounded/(key==='use'||key==='loss'?100:1);showEconomics();
});
draw();

if (anchors.includes(requestedSection) || document.getElementById(requestedSection)) {
  requestAnimationFrame(() => document.getElementById(requestedSection)?.scrollIntoView());
}
