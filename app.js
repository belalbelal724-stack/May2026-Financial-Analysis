/* ===== تحليل فروع قطر — بلبن قطر | إدارة تشغيل قطر ===== */
const D = JSON.parse(document.getElementById('DATA').textContent);
const BR = Object.keys(D.branches);
const fmt = n => Math.round(n).toLocaleString('en-US');
const fmt1 = n => (Math.round(n*10)/10).toLocaleString('en-US');
const QAR = n => fmt(n) + ' ر.ق';

const CH = [
  {k:'visa',  ar:'فيزا',     c:'#FF7A00'},
  {k:'bank',  ar:'توريد بنك', c:'#FF9E2C'},
  {k:'snoonu',ar:'سنونو',    c:'#FFC93C'},
  {k:'rafeeq',ar:'رفيق',     c:'#E0552B'},
  {k:'talabat',ar:'طلبات',   c:'#C2410C'},
  {k:'keeta', ar:'كيتا',     c:'#FFB85C'},
  {k:'custody',ar:'عهدة المدير',c:'#8A5A2B'},
];
const PAL = ['#FF7A00','#FFC93C','#E0552B','#FFB85C','#C2410C','#FF9E2C','#9A6324'];

let theme = 'dark';
const C = () => ({
  text: theme==='dark' ? '#A9A39A' : '#6B655C',
  grid: theme==='dark' ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.07)',
  tick: theme==='dark' ? '#F4F1EC' : '#1B1A18'
});
Chart.defaults.font.family = "'Tajawal','Cairo',sans-serif";
Chart.defaults.font.size = 12;
const charts = [];
function reg(c){charts.push(c);return c;}
function gradient(ctx,h,c1,c2){const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,c1);g.addColorStop(1,c2);return g;}

/* ---------- KPI helpers ---------- */
function kpi(label,value,unit,meta){
  return `<div class="card kpi">
    <div class="label"><span class="dot"></span>${label}</div>
    <div class="value">${value}${unit?` <small>${unit}</small>`:''}</div>
    ${meta?`<div class="meta">${meta}</div>`:''}
  </div>`;
}
function pageSign(){
  return `<div class="page-sign"><span class="sg">بلال الأنصاري</span>
    <span class="sg-gm">مقدم إلى السيد المدير العام / خالد محمد</span>
    <small>إدارة تشغيل قطر · مدير عام بلبن قطر</small></div>`;
}
function secHead(t,s){return `<div class="sec-head"><div class="bar"></div><div><h3>${t}</h3>${s?`<p>${s}</p>`:''}</div></div>`;}
function chartCard(id,title,hint,cls=''){
  return `<div class="card chart-card"><h4>${title}</h4>${hint?`<div class="hint">${hint}</div>`:''}
    <div class="chart-wrap ${cls}"><canvas id="${id}"></canvas></div></div>`;
}

/* ---------- derived totals ---------- */
const grand = D.grand_total;
const sortedBranches = [...BR].sort((a,b)=>D.branches[b].total-D.branches[a].total);
function channelTotalAll(k){return BR.reduce((s,b)=>s+(D.branches[b].channels[k]||0),0);}
const deliveryAll = BR.reduce((s,b)=>s+D.branches[b].delivery,0);
const directAll = BR.reduce((s,b)=>s+D.branches[b].direct,0);

/* =========================================================
   PAGES
========================================================= */
const PAGES = {};

/* ---------- OVERVIEW ---------- */
PAGES.overview = () => {
  const top = sortedBranches[0], low = sortedBranches[sortedBranches.length-1];
  const avgAll = grand/ (BR.length);
  const bestWk = Object.entries(D.weekday).sort((a,b)=>b[1]-a[1])[0];
  return `
  ${secHead('نظرة عامة شاملة','الأداء المجمّع لفروع قطر الأربعة خلال شهر مايو 2026')}
  <div class="grid g4">
    ${kpi('إجمالي إيرادات الفروع', fmt(grand),'ر.ق',`<b>4 فروع</b> · 31 يوم تشغيل`)}
    ${kpi('متوسط إيراد الفرع', fmt(avgAll),'ر.ق','للفرع الواحد خلال الشهر')}
    ${kpi('أعلى فرع أداءً', top,'',`<b>${fmt(D.branches[top].total)}</b> ر.ق`)}
    ${kpi('أدنى فرع أداءً', low,'',`<b class="dn">${fmt(D.branches[low].total)}</b> ر.ق`)}
  </div>
  <div class="grid g4" style="margin-top:16px">
    ${kpi('إيراد التوصيل', fmt(deliveryAll),'ر.ق',`<b>${fmt1(deliveryAll/grand*100)}%</b> من الإجمالي`)}
    ${kpi('الإيراد المباشر', fmt(directAll),'ر.ق',`فيزا + توريد بنك`)}
    ${kpi('أقوى أيام الأسبوع', bestWk[0],'',`متوسط <b>${fmt(bestWk[1])}</b> ر.ق/فرع`)}
    ${kpi('متوسط الإيراد اليومي', fmt(grand/31),'ر.ق','لكل الفروع مجتمعة')}
  </div>

  <div class="grid g2" style="margin-top:18px">
    ${chartCard('ov_branch','إيرادات الفروع — مايو 2026','إجمالي المبيعات لكل فرع (ر.ق)')}
    ${chartCard('ov_share','حصة كل فرع من الإجمالي','نسبة مساهمة الفرع في إيراد الشهر')}
  </div>
  <div class="grid g2" style="margin-top:16px">
    ${chartCard('ov_trend','المنحنى اليومي المجمّع','إجمالي إيراد الفروع الأربعة يوماً بيوم','tall')}
    ${chartCard('ov_channel','توزيع الإيراد حسب القناة','إجمالي كل القنوات عبر الفروع','tall')}
  </div>
  ${pageSign()}`;
};
PAGES.overview.charts = () => {
  const cc = C();
  // branch bar
  let cv = document.getElementById('ov_branch'), ctx=cv.getContext('2d');
  reg(new Chart(cv,{type:'bar',data:{labels:sortedBranches,datasets:[{
    data:sortedBranches.map(b=>D.branches[b].total),
    backgroundColor:sortedBranches.map((_,i)=>gradient(ctx,300,PAL[i%PAL.length],'rgba(255,122,0,.15)')),
    borderRadius:10,borderSkipped:false}]},
    options:baseOpt(cc,true)}));
  // share doughnut
  cv=document.getElementById('ov_share');
  reg(new Chart(cv,{type:'doughnut',data:{labels:sortedBranches,datasets:[{
    data:sortedBranches.map(b=>D.branches[b].total),
    backgroundColor:PAL,borderColor:theme==='dark'?'#141417':'#fff',borderWidth:3}]},
    options:doughOpt(cc,'%')}));
  // daily combined trend
  cv=document.getElementById('ov_trend');ctx=cv.getContext('2d');
  const days=[...Array(31)].map((_,i)=>i+1);
  const combined=days.map(dn=>BR.reduce((s,b)=>{const r=D.branches[b].days.find(x=>x.day===dn);return s+(r?r.sales:0)},0));
  reg(new Chart(cv,{type:'line',data:{labels:days,datasets:[{
    label:'إجمالي الفروع',data:combined,borderColor:'#FF7A00',borderWidth:3,
    backgroundColor:gradient(ctx,360,'rgba(255,122,0,.35)','rgba(255,122,0,0)'),
    fill:true,tension:.4,pointRadius:3,pointBackgroundColor:'#FFC93C'}]},
    options:lineOpt(cc)}));
  // channel doughnut
  cv=document.getElementById('ov_channel');
  reg(new Chart(cv,{type:'polarArea',data:{labels:CH.map(c=>c.ar),datasets:[{
    data:CH.map(c=>channelTotalAll(c.k)),backgroundColor:CH.map(c=>c.c+'cc'),
    borderColor:theme==='dark'?'#141417':'#fff',borderWidth:2}]},
    options:polarOpt(cc)}));
};

/* ---------- BRANCHES (per-branch, uses selectedBranch) ---------- */
let selectedBranch = sortedBranches[0];
PAGES.branches = () => {
  const b = selectedBranch, d = D.branches[b];
  const rank = sortedBranches.indexOf(b)+1;
  const dlvShare = d.delivery/d.total*100;
  return `
  ${secHead('تحليل فرع: '+b, 'اختر الفرع من الشريط العلوي لعرض تفاصيله الكاملة')}
  <div class="grid g4">
    ${kpi('إجمالي إيراد الفرع', fmt(d.total),'ر.ق',`الترتيب <b class="${rank<=2?'':'dn'}">#${rank}</b> من ${BR.length}`)}
    ${kpi('متوسط الإيراد اليومي', fmt(d.avg),'ر.ق','على مدار 31 يوم')}
    ${kpi('أعلى يوم', fmt(d.peak),'ر.ق','ذروة المبيعات')}
    ${kpi('أدنى يوم', fmt(d.low),'ر.ق','أضعف يوم تشغيلي')}
  </div>
  <div class="grid g4" style="margin-top:16px">
    ${kpi('نسبة التوصيل', fmt1(dlvShare),'%',`<b>${fmt(d.delivery)}</b> ر.ق`)}
    ${kpi('الإيراد المباشر', fmt(d.direct),'ر.ق','فيزا + بنك')}
    ${kpi('حصة من إجمالي الشركة', fmt1(d.total/grand*100),'%','مساهمة الفرع')}
    ${kpi('تذبذب الأداء', fmt1((d.peak-d.low)/d.avg*100),'%','مدى التذبذب اليومي')}
  </div>
  <div class="grid g2" style="margin-top:18px">
    ${chartCard('br_daily','المنحنى اليومي للمبيعات','أداء الفرع يوماً بيوم خلال مايو','tall')}
    ${chartCard('br_ch','توزيع قنوات الإيراد','مساهمة كل قناة في إيراد الفرع','tall')}
  </div>
  <div class="grid g2" style="margin-top:16px">
    ${chartCard('br_stack','تركيب الإيراد اليومي','القنوات الرئيسية مكدّسة يومياً')}
    ${chartCard('br_cum','الإيراد التراكمي','تصاعد الإيراد المتراكم خلال الشهر')}
  </div>
  ${pageSign()}`;
};
PAGES.branches.charts = () => {
  const cc=C(), b=selectedBranch, d=D.branches[b];
  const days=d.days.map(x=>x.day);
  let cv=document.getElementById('br_daily'),ctx=cv.getContext('2d');
  reg(new Chart(cv,{type:'line',data:{labels:days,datasets:[{
    label:b,data:d.days.map(x=>x.sales),borderColor:'#FF7A00',borderWidth:3,
    backgroundColor:gradient(ctx,360,'rgba(255,122,0,.4)','rgba(255,122,0,0)'),
    fill:true,tension:.4,pointRadius:3,pointBackgroundColor:'#FFC93C'}]},options:lineOpt(cc)}));

  cv=document.getElementById('br_ch');
  reg(new Chart(cv,{type:'doughnut',data:{labels:CH.map(c=>c.ar),datasets:[{
    data:CH.map(c=>d.channels[c.k]||0),backgroundColor:CH.map(c=>c.c),
    borderColor:theme==='dark'?'#141417':'#fff',borderWidth:3}]},options:doughOpt(cc)}));

  cv=document.getElementById('br_stack');ctx=cv.getContext('2d');
  const mainCh=['visa','snoonu','talabat','keeta'];
  const stColors={visa:'#FF7A00',snoonu:'#FFC93C',talabat:'#C2410C',keeta:'#FFB85C'};
  reg(new Chart(cv,{type:'bar',data:{labels:days,datasets:mainCh.map(k=>({
    label:CH.find(c=>c.k===k).ar,data:d.days.map(x=>x[k]||0),
    backgroundColor:stColors[k],borderRadius:3,stack:'s'}))},
    options:{...baseOpt(cc,false),scales:{x:{stacked:true,ticks:{color:cc.text},grid:{display:false}},
      y:{stacked:true,ticks:{color:cc.text},grid:{color:cc.grid}}},plugins:{legend:{display:true,labels:{color:cc.tick}}}}}));

  cv=document.getElementById('br_cum');ctx=cv.getContext('2d');
  let run=0;const cum=d.days.map(x=>run+=x.sales);
  reg(new Chart(cv,{type:'line',data:{labels:days,datasets:[{
    label:'تراكمي',data:cum,borderColor:'#FFC93C',borderWidth:3,
    backgroundColor:gradient(ctx,300,'rgba(255,201,60,.3)','rgba(255,201,60,0)'),
    fill:true,tension:.3,pointRadius:0}]},options:lineOpt(cc)}));
};

/* ---------- TOTAL ---------- */
PAGES.total = () => {
  let rows = sortedBranches.map(b=>{const d=D.branches[b];
    return `<tr><td>${b}</td><td>${fmt(d.total)}</td><td>${fmt(d.avg)}</td>
      <td>${fmt(d.channels.visa)}</td><td>${fmt(d.channels.bank)}</td>
      <td>${fmt(d.channels.snoonu)}</td><td>${fmt(d.channels.talabat)}</td>
      <td>${fmt(d.channels.keeta)}</td><td>${fmt1(d.delivery/d.total*100)}%</td></tr>`}).join('');
  return `
  ${secHead('الإجمالي المجمّع للفروع','مجموع كل القنوات والبنود عبر الفروع الأربعة')}
  <div class="grid g4">
    ${kpi('إجمالي الإيرادات', fmt(grand),'ر.ق','المجموع الكلي')}
    ${kpi('إجمالي فيزا', fmt(channelTotalAll('visa')),'ر.ق',`${fmt1(channelTotalAll('visa')/grand*100)}% مباشر`)}
    ${kpi('إجمالي التوريد البنكي', fmt(channelTotalAll('bank')),'ر.ق','نقدي مودع')}
    ${kpi('إجمالي عُهد المديرين', fmt(channelTotalAll('custody')),'ر.ق','عهدة نقدية')}
  </div>
  <div class="grid g4" style="margin-top:16px">
    ${kpi('إجمالي طلبات', fmt(channelTotalAll('talabat')),'ر.ق','أكبر منصة توصيل')}
    ${kpi('إجمالي كيتا', fmt(channelTotalAll('keeta')),'ر.ق','منصة Keeta')}
    ${kpi('إجمالي سنونو', fmt(channelTotalAll('snoonu')),'ر.ق','منصة Snoonu')}
    ${kpi('إجمالي رفيق', fmt(channelTotalAll('rafeeq')),'ر.ق','منصة Rafeeq')}
  </div>
  <div class="grid g2" style="margin-top:18px">
    ${chartCard('to_chan','إجمالي الإيراد حسب القناة','كل القنوات مجتمعة عبر الفروع','tall')}
    ${chartCard('to_dlv','التوصيل مقابل المباشر','هيكل الإيراد على مستوى الشركة','tall')}
  </div>
  <div class="card" style="margin-top:16px">
    <h4 style="font-family:var(--head);font-weight:800;margin-bottom:12px">جدول الإجماليات التفصيلي (ر.ق)</h4>
    <div style="overflow-x:auto"><table>
      <thead><tr><th>الفرع</th><th>الإجمالي</th><th>المتوسط اليومي</th><th>فيزا</th><th>توريد بنك</th>
      <th>سنونو</th><th>طلبات</th><th>كيتا</th><th>نسبة التوصيل</th></tr></thead>
      <tbody>${rows}
      <tr class="tot-row"><td>الإجمالي</td><td>${fmt(grand)}</td><td>${fmt(grand/31)}</td>
        <td>${fmt(channelTotalAll('visa'))}</td><td>${fmt(channelTotalAll('bank'))}</td>
        <td>${fmt(channelTotalAll('snoonu'))}</td><td>${fmt(channelTotalAll('talabat'))}</td>
        <td>${fmt(channelTotalAll('keeta'))}</td><td>${fmt1(deliveryAll/grand*100)}%</td></tr>
      </tbody></table></div>
  </div>
  ${pageSign()}`;
};
PAGES.total.charts = () => {
  const cc=C();
  let cv=document.getElementById('to_chan'),ctx=cv.getContext('2d');
  const chData=CH.map(c=>channelTotalAll(c.k));
  reg(new Chart(cv,{type:'bar',data:{labels:CH.map(c=>c.ar),datasets:[{
    data:chData,backgroundColor:CH.map(c=>c.c),borderRadius:8,borderSkipped:false}]},
    options:baseOpt(cc,true)}));
  cv=document.getElementById('to_dlv');
  reg(new Chart(cv,{type:'doughnut',data:{labels:['توصيل','مباشر (فيزا+بنك)','عهدة'],datasets:[{
    data:[deliveryAll,directAll,channelTotalAll('custody')],
    backgroundColor:['#FF7A00','#FFC93C','#8A5A2B'],borderColor:theme==='dark'?'#141417':'#fff',borderWidth:3}]},
    options:doughOpt(cc,'%')}));
};

/* ---------- COMPARE ---------- */
PAGES.compare = () => `
  ${secHead('المقارنات بين الفروع','مقارنة شاملة عبر كل البنود والقنوات')}
  <div class="grid g2">
    ${chartCard('cmp_total','مقارنة إجمالي الإيرادات','ترتيب الفروع حسب الأداء')}
    ${chartCard('cmp_avg','مقارنة المتوسط اليومي','معدل الإيراد اليومي لكل فرع')}
  </div>
  <div class="grid g2" style="margin-top:16px">
    ${chartCard('cmp_radar','بصمة الأداء (رادار)','مقارنة القنوات الرئيسية بين الفروع','tall')}
    ${chartCard('cmp_dlv','نسبة الاعتماد على التوصيل','حصة التوصيل من إيراد كل فرع','tall')}
  </div>
  <div class="card" style="margin-top:16px">
    ${chartCard('cmp_stack','تركيب القنوات لكل فرع','القنوات مكدّسة — رؤية هيكلية للاعتماد')}
  </div>
  ${pageSign()}`;
PAGES.compare.charts = () => {
  const cc=C();
  let cv=document.getElementById('cmp_total'),ctx=cv.getContext('2d');
  reg(new Chart(cv,{type:'bar',data:{labels:sortedBranches,datasets:[{
    data:sortedBranches.map(b=>D.branches[b].total),
    backgroundColor:sortedBranches.map((_,i)=>PAL[i%PAL.length]),borderRadius:10,borderSkipped:false}]},
    options:baseOpt(cc,true)}));
  cv=document.getElementById('cmp_avg');
  reg(new Chart(cv,{type:'bar',data:{labels:sortedBranches,datasets:[{
    data:sortedBranches.map(b=>D.branches[b].avg),
    backgroundColor:sortedBranches.map((_,i)=>PAL[(i+2)%PAL.length]),borderRadius:10,borderSkipped:false}]},
    options:baseOpt(cc,true)}));
  // radar
  cv=document.getElementById('cmp_radar');
  const radarCh=['visa','snoonu','talabat','keeta','rafeeq'];
  reg(new Chart(cv,{type:'radar',data:{labels:radarCh.map(k=>CH.find(c=>c.k===k).ar),
    datasets:BR.map((b,i)=>({label:b,data:radarCh.map(k=>D.branches[b].channels[k]||0),
      borderColor:PAL[i%PAL.length],backgroundColor:PAL[i%PAL.length]+'33',borderWidth:2,pointRadius:3}))},
    options:{responsive:true,maintainAspectRatio:false,
      scales:{r:{angleLines:{color:cc.grid},grid:{color:cc.grid},pointLabels:{color:cc.tick,font:{size:12}},ticks:{display:false}}},
      plugins:{legend:{labels:{color:cc.tick}}}}}));
  // delivery share bar
  cv=document.getElementById('cmp_dlv');ctx=cv.getContext('2d');
  reg(new Chart(cv,{type:'bar',data:{labels:sortedBranches,datasets:[
    {label:'توصيل %',data:sortedBranches.map(b=>D.branches[b].delivery/D.branches[b].total*100),
      backgroundColor:'#FF7A00',borderRadius:8,stack:'s'},
    {label:'مباشر/أخرى %',data:sortedBranches.map(b=>(1-D.branches[b].delivery/D.branches[b].total)*100),
      backgroundColor:'#FFC93C',borderRadius:8,stack:'s'}]},
    options:{...baseOpt(cc,false),scales:{x:{stacked:true,grid:{display:false},ticks:{color:cc.text}},
      y:{stacked:true,max:100,ticks:{color:cc.text,callback:v=>v+'%'},grid:{color:cc.grid}}},
      plugins:{legend:{labels:{color:cc.tick}}}}}));
  // stacked channels per branch
  cv=document.getElementById('cmp_stack');
  reg(new Chart(cv,{type:'bar',data:{labels:sortedBranches,datasets:CH.map(c=>({
    label:c.ar,data:sortedBranches.map(b=>D.branches[b].channels[c.k]||0),backgroundColor:c.c,borderRadius:3,stack:'s'}))},
    options:{...baseOpt(cc,false),indexAxis:'y',scales:{x:{stacked:true,ticks:{color:cc.text},grid:{color:cc.grid}},
      y:{stacked:true,ticks:{color:cc.tick,font:{weight:'700'}},grid:{display:false}}},
      plugins:{legend:{labels:{color:cc.tick}}}}}));
};

/* ---------- ANALYTICS ---------- */
PAGES.analytics = () => {
  const bestWk=Object.entries(D.weekday).sort((a,b)=>b[1]-a[1]);
  return `
  ${secHead('التحليلات الذكية','أنماط الطلب، الموسمية، وكفاءة القنوات')}
  <div class="grid g2">
    ${chartCard('an_weekday','نمط الطلب حسب أيام الأسبوع','متوسط إيراد اليوم لكل فرع')}
    ${chartCard('an_growth','الزخم خلال الشهر','مقارنة النصف الأول والثاني من مايو')}
  </div>
  <div class="grid g2" style="margin-top:16px">
    ${chartCard('an_multi','المنحنيات اليومية لكل الفروع','مقارنة بصرية لاتجاهات الفروع','tall')}
    ${chartCard('an_platform','حصة منصات التوصيل','أيّ منصة تقود الطلب الرقمي','tall')}
  </div>
  <div class="card" style="margin-top:16px">
    <h4 style="font-family:var(--head);font-weight:800;margin-bottom:6px">قراءة المحلّل الاستراتيجي</h4>
    <p class="lead">أقوى أيام التشغيل عبر الشبكة هي <b>${bestWk[0][0]}</b> و<b>${bestWk[1][0]}</b> بمتوسط يتجاوز
      <b>${fmt(bestWk[0][1])} ر.ق</b> للفرع، بينما يمثل <b>${bestWk[6][0]}</b> و<b>${bestWk[5][0]}</b> أضعف الأيام —
      ما يستدعي إعادة توزيع العمالة والعروض الترويجية نحو ذروة نهاية الأسبوع.</p>
    <p class="lead">تعتمد الشبكة على التوصيل بنسبة <b>${fmt1(deliveryAll/grand*100)}%</b> من إجمالي الإيراد، وهو تركّز مرتفع
      يجعل الربحية حساسة لعمولات المنصّات (طلبات / كيتا / سنونو). فرع <b>الغرافة</b> يمثل الحالة القصوى باعتماد شبه كامل على التوصيل.</p>
    <div class="pill-list">
      <span class="pill">إجمالي الشبكة: <b>${fmt(grand)} ر.ق</b></span>
      <span class="pill">متوسط يومي للشبكة: <b>${fmt(grand/31)} ر.ق</b></span>
      <span class="pill">قائد التوصيل: <b>طلبات ${fmt(channelTotalAll('talabat'))} ر.ق</b></span>
      <span class="pill">الفرق في التسويات: <b>متوازن (0)</b></span>
    </div>
  </div>
  ${pageSign()}`;
};
PAGES.analytics.charts = () => {
  const cc=C();
  let cv=document.getElementById('an_weekday'),ctx=cv.getContext('2d');
  const wd=Object.keys(D.weekday);
  reg(new Chart(cv,{type:'bar',data:{labels:wd,datasets:[{
    data:wd.map(w=>D.weekday[w]),backgroundColor:wd.map((_,i)=>gradient(ctx,260,PAL[i%PAL.length],'rgba(255,122,0,.1)')),
    borderRadius:8,borderSkipped:false}]},options:baseOpt(cc,true)}));
  // growth first vs second half
  cv=document.getElementById('an_growth');
  const h1=BR.map(b=>D.branches[b].days.filter(x=>x.day<=15).reduce((s,x)=>s+x.sales,0));
  const h2=BR.map(b=>D.branches[b].days.filter(x=>x.day>15).reduce((s,x)=>s+x.sales,0));
  reg(new Chart(cv,{type:'bar',data:{labels:BR,datasets:[
    {label:'1–15 مايو',data:h1,backgroundColor:'#FFC93C',borderRadius:6},
    {label:'16–31 مايو',data:h2,backgroundColor:'#FF7A00',borderRadius:6}]},
    options:{...baseOpt(cc,false),plugins:{legend:{labels:{color:cc.tick}}},
      scales:{x:{ticks:{color:cc.tick},grid:{display:false}},y:{ticks:{color:cc.text},grid:{color:cc.grid}}}}}));
  // multi line
  cv=document.getElementById('an_multi');
  const days=[...Array(31)].map((_,i)=>i+1);
  reg(new Chart(cv,{type:'line',data:{labels:days,datasets:BR.map((b,i)=>({
    label:b,data:days.map(dn=>{const r=D.branches[b].days.find(x=>x.day===dn);return r?r.sales:null}),
    borderColor:PAL[i%PAL.length],borderWidth:2,tension:.4,pointRadius:0,fill:false}))},
    options:{...lineOpt(cc),plugins:{legend:{display:true,labels:{color:cc.tick}}}}}));
  // platform doughnut
  cv=document.getElementById('an_platform');
  const plat=['talabat','keeta','snoonu','rafeeq'];
  reg(new Chart(cv,{type:'doughnut',data:{labels:plat.map(k=>CH.find(c=>c.k===k).ar),datasets:[{
    data:plat.map(k=>channelTotalAll(k)),backgroundColor:['#C2410C','#FFB85C','#FFC93C','#E0552B'],
    borderColor:theme==='dark'?'#141417':'#fff',borderWidth:3}]},options:doughOpt(cc,'%')}));
};

/* ---------- RECOMMENDATIONS ---------- */
PAGES.recs = () => {
  const top=sortedBranches[0], low=sortedBranches[sortedBranches.length-1];
  return `
  ${secHead('التوصيات وخطة الشهر القادم','رؤية تشغيلية واستراتيجية مبنية على بيانات مايو 2026')}
  <div class="sec-head" style="margin-top:6px"><div class="bar" style="background:linear-gradient(var(--good),#9be8b8)"></div>
    <div><h3 style="font-size:18px">نقاط القوة</h3></div></div>
  <div class="grid g2">
    <div class="rec good"><div class="ic">🏆</div><div><h5>قيادة فرع ${top}</h5>
      <p>الفرع الأعلى أداءً بإيراد ${fmt(D.branches[top].total)} ر.ق ومتوسط يومي ${fmt(D.branches[top].avg)} ر.ق — يُتخذ نموذجاً تشغيلياً تُنقل ممارساته لبقية الفروع.</p></div></div>
    <div class="rec good"><div class="ic">📈</div><div><h5>ذروة نهاية الأسبوع</h5>
      <p>الخميس والجمعة يحققان أعلى المتوسطات. تعزيز الطاقة التشغيلية والعروض في هذين اليومين يرفع الإيراد دون زيادة تكاليف ثابتة.</p></div></div>
  </div>

  <div class="sec-head"><div class="bar" style="background:linear-gradient(var(--bad),#ff9a9d)"></div>
    <div><h3 style="font-size:18px">المخاطر والأخطاء الواجب تجنّبها</h3></div></div>
  <div class="grid g2">
    <div class="rec warn"><div class="ic">⚠️</div><div><h5>فرط الاعتماد على التوصيل</h5>
      <p>التوصيل يشكّل ${fmt1(deliveryAll/grand*100)}% من إيراد الشبكة (والغرافة شبه كلي). عمولات المنصّات تقضم الربحية — يجب بناء قناة بيع مباشر وولاء العملاء لتقليل الاعتماد.</p></div></div>
    <div class="rec warn"><div class="ic">🔻</div><div><h5>تذبذب فرع ${low}</h5>
      <p>الفرع الأدنى بإيراد ${fmt(D.branches[low].total)} ر.ق وأدنى يوم ${fmt(D.branches[low].low)} ر.ق. يحتاج خطة إنعاش: تسويق محلي، مراجعة الموقع/الخدمة، وتحفيز الفريق.</p></div></div>
    <div class="rec warn"><div class="ic">🧾</div><div><h5>أخطاء الإدخال في الملفات</h5>
      <p>وُجدت قيم خطأ (#NAME?) في أعمدة "أخرى" و"إجمالي المبيعات" بالملفات الأصلية. توحيد قالب اليومية وإصلاح الصيغ يمنع تشوّه التقارير مستقبلاً.</p></div></div>
    <div class="rec warn"><div class="ic">💳</div><div><h5>ضعف التوريد البنكي ببعض الفروع</h5>
      <p>الغرافة والوكرة سجّلتا توريداً بنكياً صفرياً تقريباً — ما يرفع مخاطر العهدة النقدية. يجب فرض دورة توريد يومية موثّقة.</p></div></div>
  </div>

  <div class="sec-head"><div class="bar"></div><div><h3 style="font-size:18px">خطة العمل للشهر القادم (يونيو 2026)</h3></div></div>
  <div class="grid g2">
    <div class="rec"><div class="ic">🎯</div><div><h5>أهداف نمو مُجزّأة</h5>
      <p>استهداف +8% للشبكة (≈ ${fmt(grand*1.08)} ر.ق): +5% للفروع القائدة و+15% لفرعي ${low} والوكرة عبر حملات استرداد العملاء.</p></div></div>
    <div class="rec"><div class="ic">🤝</div><div><h5>إعادة التفاوض على عمولات المنصّات</h5>
      <p>الاستفادة من حجم طلبات (${fmt(channelTotalAll('talabat'))} ر.ق) وكيتا للتفاوض على شرائح عمولة أقل أو رسوم تسويق مشترك.</p></div></div>
    <div class="rec"><div class="ic">📅</div><div><h5>جدولة ذكية للعمالة</h5>
      <p>مواءمة الورديات مع منحنى الطلب اليومي/الأسبوعي لخفض ساعات الذروة المنخفضة ورفع الخدمة في الجمعة/الخميس.</p></div></div>
    <div class="rec"><div class="ic">📊</div><div><h5>لوحة متابعة يومية موحّدة</h5>
      <p>اعتماد هذه اللوحة كأداة متابعة شهرية ثابتة مع توحيد قوالب اليومية للفروع الأربعة وإصلاح صيغ الإكسل.</p></div></div>
  </div>
  ${pageSign()}`;
};
PAGES.recs.charts = () => {};

/* =========================================================
   Chart option presets
========================================================= */
function baseOpt(cc,money){return{responsive:true,maintainAspectRatio:false,
  plugins:{legend:{display:false},tooltip:tt(money)},
  scales:{x:{ticks:{color:cc.tick,font:{weight:'700'}},grid:{display:false}},
    y:{ticks:{color:cc.text,callback:v=>fmt(v)},grid:{color:cc.grid}}}};}
function lineOpt(cc){return{responsive:true,maintainAspectRatio:false,
  plugins:{legend:{display:false},tooltip:tt(true)},
  scales:{x:{ticks:{color:cc.text},grid:{display:false}},y:{ticks:{color:cc.text,callback:v=>fmt(v)},grid:{color:cc.grid}}}};}
function doughOpt(cc,suffix){return{responsive:true,maintainAspectRatio:false,cutout:'58%',
  plugins:{legend:{position:'bottom',labels:{color:cc.tick,padding:14,font:{size:12}}},
    tooltip:{callbacks:{label:c=>{const t=c.dataset.data.reduce((a,b)=>a+b,0);
      return ` ${c.label}: ${fmt(c.raw)} ر.ق (${fmt1(c.raw/t*100)}%)`}}}}};}
function polarOpt(cc){return{responsive:true,maintainAspectRatio:false,
  scales:{r:{ticks:{display:false},grid:{color:cc.grid},angleLines:{color:cc.grid}}},
  plugins:{legend:{position:'bottom',labels:{color:cc.tick,padding:12,font:{size:11}}},tooltip:tt(true)}};}
function tt(money){return{callbacks:{label:c=>` ${money?fmt(c.raw)+' ر.ق':fmt(c.raw)}`}}}

/* =========================================================
   ROUTER
========================================================= */
let current='overview';
function render(p){
  charts.forEach(c=>c.destroy());charts.length=0;
  current=p;
  document.getElementById('app').innerHTML=`<div class="page active">${PAGES[p]()}</div>`;
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===p));
  document.getElementById('branchbar').style.display = (p==='branches')?'flex':'none';
  requestAnimationFrame(()=>PAGES[p].charts&&PAGES[p].charts());
  window.scrollTo({top:0,behavior:'smooth'});
}
document.getElementById('nav').addEventListener('click',e=>{if(e.target.dataset.page)render(e.target.dataset.page)});

/* branch selector bar */
const bb=document.getElementById('branchbar');
bb.innerHTML=BR.map((b,i)=>`<button data-b="${b}" class="${b===selectedBranch?'active':''}">
  ${b}<small>${fmt(D.branches[b].total)} ر.ق</small></button>`).join('');
bb.addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn)return;
  selectedBranch=btn.dataset.b;
  bb.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x.dataset.b===selectedBranch));
  if(current==='branches')render('branches');});

/* theme toggle */
document.getElementById('themeToggle').addEventListener('click',()=>{
  theme=theme==='dark'?'light':'dark';
  document.documentElement.setAttribute('data-theme',theme);
  render(current);
});

render('overview');
