const fs=require('node:fs');
const copy=require('./copy.json'), evidence=require('./evidence.json'), sources=require('./sources.json'),m=require('./dist/model.js');
const out='dist/';
const esc=s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
const cite=ids=>ids.filter(x=>x&&sources[x]).map(x=>'<a href="#'+x+'">['+x+']</a>').join(' ');
const table=(cols,rows)=>'<table><thead><tr>'+cols.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+(x??'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
const csv=(name,rows)=>fs.writeFileSync(out+name+'.csv',rows.map(line=>line.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n')+'\n');
fs.writeFileSync(out+'data.js','window.observatory='+JSON.stringify({copy,evidence,sources})+';\n');
const scenarios=Object.keys(m.config), regions=Object.keys(m.regions);
csv('quarterly',[['geography','scenario','quarter','electric_per_10000','electric_replacements','policy_assumption_0_1','infra_cap_0_1','electric_share_of_replacements'],...regions.flatMap(r=>scenarios.flatMap(c=>m.scenario(r,c).map(d=>[r,c,d.period,d.electric,d.electricReplacements,d.policy.toFixed(4),d.infra.toFixed(4),d.share.toFixed(4)])))]);
csv('pnl',[['scenario','quarter','vehicles','revenue_vnd','pretax_vnd','capex_vnd','new_working_capital_vnd','cashflow_vnd','cumulative_vnd'],...scenarios.flatMap(c=>m.cashflow(c).map(d=>[c,...Object.values(d)]))]);
csv('evidence',[['source_id','period','scope','metric','value','unit','definition_limit','public_url'],...evidence.metrics.map(d=>[...d,sources[d[0]][1]])]);
csv('events',[['date','geography','source_id','event','status','public_url'],...evidence.events.map(d=>[...d,sources[d[2]][1]])]);
csv('vehicle-catalog',[['brand','model','price_vnd_m','packs_included','claimed_range_km','configuration','price_source_id','spec_source_id','energy_type'],...evidence.vehicles]);
const titles={vi:['Tóm tắt','Tồn lượng đến Q4/2031 trên 10.000 xe quy chiếu','Cụm', 'Nguồn công khai','Tệp bổ sung','Lịch sử chính sách và thị trường','Mốc','Phạm vi','Trạng thái','Phương pháp kiểm tra'],en:['Abstract','Q4 2031 electric stock per 10,000 reference vehicles','Region','Public references','Supporting files','Policy and market chronology','Date','Geography','Status','Replication notes'],zh:['摘要','2031 年第 4 季度每万辆中的电动车','地域','公开参考资料','补充文件','政策与市场时间线','日期','地域','状态','复核说明']};
const notes={
 vi:'Chi phí SME = khấu hao theo đường thẳng + vốn quy ước + bảo dưỡng + quản lý. Doanh thu thu được = giá thuê × tỷ lệ thuê × (1 − hao hụt thu). Đội xe giữ nguyên tổng số; số xe điện kỳ sau = xe điện kỳ trước − xe điện loại bỏ + lượt thay mới × tỷ lệ chọn điện. Các hệ số là kịch bản. Bảng CSV chứa đầu ra 20 quý. Xem website để thay tham số.',
 en:'SME cost uses straight-line depreciation, imputed funding cost, service and overhead. Collected rent equals monthly tariff times occupancy times the collection fraction. The reference fleet is fixed. Electric stock equals prior electric stock minus retiring electric vehicles plus replacement events multiplied by the electric choice fraction. Inputs are scenario assumptions. Use the CSV for all 20 quarters and the website to adjust inputs.',
 zh:'成本由直线折旧、估算资金成本、维保及管理构成。实收租金等于月租乘付费出租率，再乘回收比例。总车队规模固定。期末电动车数等于期初数量减退出数量，加更换辆次乘电动车选择比例。参数均为条件情景。二十个季度的数据见 CSV，各参数可在网站调整。'
};
for(const [lang,c] of Object.entries(copy)){
  const t=titles[lang];
  const styled='<style>@page{size:A4;margin:17mm 17mm 17mm}*{box-sizing:border-box}body{font:10.8pt/1.48 "Noto Sans CJK SC","DejaVu Sans",sans-serif;color:#172b28}h1{font-size:36pt;line-height:1.06;margin:16pt 0 10pt}h2{font-size:16pt;margin:17pt 0 8pt;break-after:avoid}p{margin:4pt 0 8pt}a{color:#087563;text-decoration:none}.cover{background:#152e2a;color:white;padding:26pt;border-radius:12pt;margin-bottom:16pt}.cover p{color:#e5f4eb}.issue{color:#a8ecb2;font-weight:700}table{border-collapse:collapse;width:100%;font-size:9pt;margin:7pt 0 12pt}td,th{border:1px solid #cadbd1;padding:5pt;vertical-align:top;text-align:left}th{background:#e9f1eb}thead{display:table-header-group}tr{break-inside:avoid}.source{font-size:9pt;overflow-wrap:anywhere;break-inside:avoid}.c{font-size:9pt}.chapter{break-after:avoid}ol{padding-left:20pt}</style>';
  const science=c.sections.map(([heading,body,ids])=>'<section><h2>'+heading+'</h2><p>'+body+'</p><div class="c">'+cite(ids.split(','))+'</div></section>').join('');
  const market=table([t[2],...c.cases],regions.map((r,i)=>[c.regions[i],...scenarios.map(k=>m.scenario(r,k).at(-1).electric)]));
  const catalog=table(c.columns,evidence.vehicles.map(([brand,vehicle,price,packs,range,note,p,s])=>[brand,vehicle,price,packs,range?range+' km'+(vehicle==='Evo Grand II'?' (×2)':''):'—',cite([...new Set([p,s])])]));
  const watch='<ol>'+evidence.competitors.map(([name,desc,...ids],i)=>'<li><b>'+name+'</b> · '+(c.competitorNotes?.[i]??desc)+' '+cite(ids)+'</li>').join('')+'</ol>';
  const chronology=table([t[6],t[7],c.nav[4]],evidence.events.map(([date,g,src])=>[date,g,cite([src])]));
  const refs=Object.entries(sources).map(([id,[title,uri]])=>'<p class="source" id="'+id+'"><b>['+id+']</b> '+esc(title)+'<br><a href="'+esc(uri)+'">'+esc(uri)+'</a></p>').join('');
  const site='https://vietnam-ev-mobility-observatory.batmanbegun.chatgpt.site';
  if (process.env.EV_PRINT_HTML_DIR) fs.writeFileSync(require('node:path').join(process.env.EV_PRINT_HTML_DIR, 'ev-print-'+lang+'.html'),'<!doctype html><html lang="'+c.lang+'"><meta charset="utf-8"><title>'+c.title+'</title>'+styled+'<div class="cover"><div class="issue">'+c.issue+'</div><h1>'+c.title+'</h1><p>'+c.subtitle+'</p><p><b>'+c.author+'</b> · Vietnam EV Mobility Observatory</p></div><h2>'+t[0]+'</h2><p>'+c.summary+'</p>'+science+'<h2>'+c.vehicles+'</h2><p>'+c.quotes+'</p>'+catalog+'<h2>'+c.competitors+'</h2>'+watch+'<h2>'+t[1]+'</h2><p>'+c.scenario+'</p>'+market+'<h2>'+t[9]+'</h2><p>'+notes[lang]+'</p><h2>'+t[5]+'</h2>'+chronology+'<h2>'+t[4]+'</h2><p><a href="'+site+'/?lang='+lang+'">'+site+'</a> · <a href="'+site+'/quarterly.csv">'+c.quarters+'</a> · <a href="'+site+'/pnl.csv">'+c.pnl+'</a></p><h2>'+t[3]+'</h2><p>'+c.sourceIntro+'</p>'+refs+'</html>');
}
for(const name of scenarios)for(const r of regions){const rows=m.scenario(r,name);if(rows.length!==20||rows.some(row=>row.electric<0||row.electric>10000||row.share>row.infra+1e-12))throw Error('Scenario constraint');}
if(m.selex(2600)!==1112400||m.selex(4000)!==1596800||m.economics(m.initial).profit!==695050)throw Error('Financial check');
if(evidence.metrics.some(r=>!sources[r[0]])||evidence.events.some(r=>!sources[r[2]])||evidence.vehicles.some(r=>!sources[r[6]]||!sources[r[7]]))throw Error('Source lookup');
