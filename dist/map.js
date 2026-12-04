const languages=['vi','en','zh'];
const params=new URLSearchParams(location.search);
let language=languages.includes(params.get('lang'))?params.get('lang'):'vi';
const raw={vi:{edition:'SỐ 01 · 03.12.2026',title:'Xe điện chạy nghề',tag:'Khám phá thị trường xe điện 2 bánh qua năm điểm trong đô thị mô phỏng.',gesture:'Kéo xoay · Chụm hai ngón để thu phóng',desktop:'Kéo xoay · Cuộn thu phóng · Shift + kéo để di chuyển',close:'Đóng thông tin',home:'Về toàn cảnh',report:'Đọc báo cáo',open:'Mở mục nghiên cứu',nav:'Điểm trên bản đồ',map:'Bản đồ nghiên cứu 3D. Dùng phím mũi tên để xoay, cộng và trừ để thu phóng.',fallback:'Chế độ xem sơ đồ. Mở từng điểm nghiên cứu từ thanh điều hướng.',zones:[
 ['Khu thương mại','Thị trường','Hà Nội, TP.HCM và hai mốc gốc của nghiên cứu. Xem quy mô đã công bố và cách đặt số liệu vào đúng phạm vi.','735.000','xe điện 2W bán ra năm 2025 · IEA'],
 ['Trạm đổi pin','Xe & đối thủ','So sánh cấu hình, giá công khai, sạc và đổi pin. Xem các hệ sinh thái vận hành và đối tác liên quan.','10','doanh nghiệp và hệ sinh thái theo dõi'],
 ['Khu nghiên cứu','Kịch bản','Chuyển giữa Hà Nội, TP.HCM và toàn quốc. Xem tốc độ thay xe và hạ tầng tác động tới đội xe quy chiếu.','2027–31','20 quý mô phỏng, 3 kịch bản'],
 ['Trung tâm đội xe','Hiệu quả đầu tư','Thử giá thuê, tỷ lệ sử dụng và số phút mất mỗi ca. Xem các biến ảnh hưởng đến lợi nhuận trên xe.','43 phút','mỗi ca trong một kịch bản minh họa'],
 ['Kho dữ liệu','Nguồn','Tra cứu số liệu công khai, tình trạng bằng chứng và những giả định dùng trong mô hình.','50','nguồn công khai trong số 01']
 ]},en:{edition:'ISSUE 01 · DEC 2026',title:'Electric two-wheelers at work',tag:'Explore the commercial EV market through five sites in a model city.',gesture:'Drag to rotate · Pinch to zoom',desktop:'Drag to rotate · Scroll to zoom · Shift-drag to pan',close:'Close district details',home:'Reset view',report:'Read report',open:'Open research section',nav:'Map destinations',map:'3D research map. Use arrow keys to orbit and plus or minus to zoom.',fallback:'Schematic view. Use the district navigation to explore the research.',zones:[
 ['Market square','Market','Explore Hanoi and Ho Chi Minh City, published market size, and the two dates that anchor this study.','735,000','electric 2W sales in 2025 · IEA'],
 ['Battery-swapping station','Vehicles & rivals','Compare configurations, published prices, charging and swapping, and the networks that support fleet operators.','10','companies and networks tracked'],
 ['Research district','Scenarios','Switch between Hanoi, Ho Chi Minh City and Vietnam. Examine how vehicle replacement and infrastructure affect the reference fleet.','2027–31','20 simulated quarters, 3 scenarios'],
 ['Fleet depot','Economics','Change the rental rate, usage and minutes lost per shift to see the impact on vehicle economics.','43 min','per shift in one illustrative scenario'],
 ['Evidence archive','Sources','Check the public documents and the distinctions between published observations and model inputs.','50','public sources in issue 01']
 ]},zh:{edition:'第 01 期 · 2026 年 12 月',title:'跑单的电动两轮车',tag:'从微缩城市的五个地点探索越南商用电动车市场。',gesture:'拖动旋转 · 双指缩放',desktop:'拖动旋转 · 滚轮缩放 · Shift 加拖动平移',close:'关闭详情',home:'返回全景',report:'阅读报告',open:'打开研究章节',nav:'地图地点',map:'3D 研究地图。使用方向键旋转，加减键缩放。',fallback:'当前显示示意图。可通过下方导航打开各研究主题。',zones:[
 ['商业广场','市场','了解河内和胡志明市、已公开的市场规模，以及研究的两个基准日期。','73.5 万','2025 年电动两轮车销量 · IEA'],
 ['换电站','车型与对手','比较车辆配置、公开价格和充换电条件，查看服务车队的企业与网络。','10','家重点企业与网络'],
 ['研究区','情景','在河内、胡志明市和越南全国之间切换，查看车辆更新和补能网络如何影响模拟车队。','2027–31','20 个季度，3 种情景'],
 ['车队调度中心','运营效益','调整租金、利用率或每班损失的时间，观察单车收益变化。','43 分钟','一个示例情景中的每班时间'],
 ['资料档案馆','资料来源','查阅公开资料，识别已公布的数据与模型假设。','50','份第一期使用的公开资料']
 ]}};
const sections=['market','vehicles','forecast','economics','sources'];
const colors=['#ffe2a0','#b8eea6','#aee9f9','#ffc9ac','#d9c9ff'];
const symbols=['⌂','ϟ','⌁','₫','≡'];
const atlas=document.querySelector('.atlas');
const byId=id=>document.getElementById(id);
const set=(id,value)=>{byId(id).textContent=value;};
const pinButtons=[], dockButtons=[];
let city=null, selected=null, trigger=null;
const isTouch=matchMedia('(pointer: coarse)');
const formatReport=section=>'report.html?lang='+language+(section?'#'+section:'');
const originallyRequested=sections.includes(location.hash.slice(1))?location.hash.slice(1):null;

function districtButton(i,onMap) {
  const button=document.createElement('button');
  button.type='button';
  if(onMap){button.className='pin';button.hidden=true;}
  const icon=document.createElement('i'); icon.textContent=symbols[i]; icon.setAttribute('aria-hidden','true');
  const label=document.createElement('span');
  button.append(icon,label);
  button.style.setProperty('--accent',colors[i]);
  button.setAttribute('aria-controls','district');
  button.addEventListener('click',()=>pick(i,button));
  return button;
}
sections.forEach((_,i)=>{
  pinButtons.push(districtButton(i,true));byId('pins').append(pinButtons[i]);
  dockButtons.push(districtButton(i,false));byId('districts').append(dockButtons[i]);
});
function localize(){
  const t=raw[language];
  document.documentElement.lang=language==='zh'?'zh-CN':language;
  document.title=t.title+' · Vietnam EV Mobility Observatory';
  set('edition',t.edition);set('title',t.title);set('tagline',t.tag);
  set('home-label',t.home);byId('home').setAttribute('aria-label',t.home);
  byId('close-district').setAttribute('aria-label',t.close);
  set('gesture',isTouch.matches?t.gesture:t.desktop);
  set('read-report',t.report);
  byId('read-report').href=formatReport();
  byId('world').setAttribute('aria-label',t.map);
  byId('districts').setAttribute('aria-label',t.nav);
  document.querySelectorAll('[data-language]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.language===language)));
  t.zones.forEach((zone,i)=>{
    for(const b of [pinButtons[i],dockButtons[i]]){
      b.lastChild.textContent=zone[1];b.setAttribute('aria-label',zone[1]);
      b.setAttribute('aria-pressed',String(i===selected));
    }
  });
  set('map-status',atlas.classList.contains('map-static')?t.fallback:'');
  if(selected===null)return;
  const [type,title,summary,value,unit]=t.zones[selected];
  set('district-type',type);set('district-title',title);set('district-summary',summary);
  const strong=document.createElement('b');strong.textContent=value;
  const note=document.createElement('small');note.textContent=unit;
  byId('district-data').replaceChildren(strong,note);
  set('district-link',t.open);byId('district-link').href=formatReport(sections[selected]);
}
function pick(i,button){
  selected=i;trigger=button;
  const panel=byId('district');
  panel.hidden=false;panel.style.setProperty('--active-accent',colors[i]);
  atlas.setAttribute('data-inspecting','');
  localize();city?.focus(i);
  if(button?.matches(':focus-visible'))byId('close-district').focus({preventScroll:true});
}
function clearSelection(returnFocus=false){
  selected=null;
  byId('district').hidden=true;atlas.removeAttribute('data-inspecting');
  localize();
  if(returnFocus&&trigger)(trigger.hidden?dockButtons[pinButtons.indexOf(trigger)]:trigger)?.focus({preventScroll:true});
}
byId('close-district').addEventListener('click',()=>clearSelection(true));
byId('home').addEventListener('click',()=>{clearSelection();city?.home();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected!==null)clearSelection(true);});
document.querySelectorAll('[data-language]').forEach(button=>button.addEventListener('click',()=>{
  language=button.dataset.language;
  const url=new URL(location.href);url.searchParams.set('lang',language);
  history.replaceState(null,'',url);
  localize();
}));
isTouch.addEventListener('change',localize);
localize();
if(originallyRequested)pick(sections.indexOf(originallyRequested),null);

function showSchematic() {
  atlas.classList.add('map-static');
  const canvas=byId('world');
  const backdrop=document.createElement('canvas');
  backdrop.id='world';backdrop.setAttribute('aria-hidden','true');canvas.replaceWith(backdrop);
  const draw=()=>{
    const {width,height}=backdrop.getBoundingClientRect();
    backdrop.width=width;backdrop.height=height;
    const ctx=backdrop.getContext('2d');
    if(!ctx)return;
    ctx.fillStyle='#51837a';ctx.fillRect(0,0,width,height);
    ctx.translate(width*.54,height*.48);ctx.scale(Math.max(width,height)/500,Math.max(width,height)/500);
    ctx.transform(1,.45,-.7,.54,0,0);
    for(const [x,n] of [[-209,9],[43,7]]){
      ctx.fillStyle='#a8ad8c';ctx.fillRect(x,-161,n*22,323);
      for(let i=0;i<n;i++)for(let j=0;j<13;j++){
        const xx=x+5+i*22,zz=-154+j*24;
        ctx.fillStyle=(i+j)%4?'#c4b59a':'#7c9a70';ctx.fillRect(xx,zz,16,18);
        ctx.fillStyle='#7c8070';ctx.fillRect(xx+4,zz+3,9,10);
        ctx.fillStyle='#d9ccaf';ctx.fillRect(xx+4,zz+2,9,4);
      }
    }
    for(const z of [-90,0,91]){ctx.fillStyle='#777e77';ctx.fillRect(-11,z,56,6);}
  };
  draw();window.addEventListener('resize',draw);
  pinButtons.forEach(b=>b.hidden=true);
  localize();
}
async function init(){
  try{
    const {launch}=await import('./map-camera.js');
    city=launch(byId('world'),pinButtons,byId('compass'));
    if(selected!==null)city.focus(selected);
  }catch(error){
    console.warn('3D view unavailable',error);
    showSchematic();
  }
}
init();
