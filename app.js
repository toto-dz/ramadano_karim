(()=>{'use strict';
const KEY='ramadan-daily-table-v1', $=s=>document.querySelector(s);
const defaultGoals=['الصلاة في وقتها','قراءة القرآن الكريم','كثرة الأذكار','الصدقة ولو بالقليل','الابتعاد عن الهاتف والمشتتات','التحلي بالصبر والرضا'];
let data;try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch{data={}}
data.days=data.days||{};data.goals=data.goals||defaultGoals.map((text,i)=>({id:'g'+i,text,done:false}));
data.audience=data.audience||'all';
data.tasbih=data.tasbih||{count:0,target:33};
if(![33,66,99].includes(data.tasbih.target))data.tasbih.target=33;
if(!Number.isFinite(data.tasbih.count)||data.tasbih.count<0)data.tasbih.count=0;
const dhikrItems=[
 {id:'subhanallah',name:'سبحان الله',kind:'praise',target:100},
 {id:'subhanallahWabihamdih',name:'سبحان الله وبحمده',kind:'praise',target:100},
 {id:'subhanallahAlazeem',name:'سبحان الله العظيم',kind:'praise',target:100},
 {id:'astaghfirullah',name:'أستغفر الله',kind:'istighfar',target:100},
 {id:'astaghfirullahWaAtubu',name:'أستغفر الله وأتوب إليه',kind:'istighfar',target:100},
 {id:'longIstighfar',name:'الاستغفار الطويل',kind:'istighfar',target:33}
];
const todayKey=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function normalizeDhikr(){
 const old=data.dhikr&&typeof data.dhikr==='object'?data.dhikr:{};
 data.dhikr={selected:dhikrItems.some(x=>x.id===old.selected)?old.selected:'subhanallah',goals:{},history:old.history&&typeof old.history==='object'?old.history:{},milestones:old.milestones&&typeof old.milestones==='object'?old.milestones:{}};
 dhikrItems.forEach(item=>{const saved=old.goals?.[item.id];data.dhikr.goals[item.id]={enabled:typeof saved?.enabled==='boolean'?saved.enabled:true,target:Number.isFinite(saved?.target)&&saved.target>0?Math.round(saved.target):item.target};});
 const today=data.dhikr.history[todayKey()]||(data.dhikr.history[todayKey()]={counts:{},goals:{}});
 if(data.tasbih.count>0&&!Number.isFinite(today.counts.subhanallah))today.counts.subhanallah=data.tasbih.count;
 dhikrItems.forEach(item=>{if(!Number.isFinite(today.counts[item.id])||today.counts[item.id]<0)today.counts[item.id]=0;if(!Number.isFinite(today.goals[item.id]))today.goals[item.id]=data.dhikr.goals[item.id].enabled?data.dhikr.goals[item.id].target:0;});
 data.tasbih.count=today.counts[data.dhikr.selected]||0;
}
normalizeDhikr();
const save=()=>{
 try{
  localStorage.setItem(KEY,JSON.stringify(data));
  $('#savedLabel').textContent='✓ تم الحفظ تلقائياً على هذا الجهاز';
  updateStats();
  if(typeof updateMotivationStats==='function')updateMotivationStats();
  return true;
 }catch(error){
  $('#savedLabel').textContent='⚠ تعذر الحفظ على هذا الجهاز';
  toast('تعذر حفظ البيانات: استخدم وضعاً محلياً أو تحقّق من مساحة التخزين');
  return false;
 }
};
let saveTimer;
const scheduleSave=()=>{clearTimeout(saveTimer);saveTimer=setTimeout(save,150)};
function renderDays(){let html='';for(let d=1;d<=30;d++){let x=data.days[d]||{checks:[false,false,false,false,false],note:''};html+=`<tr data-day-row="${d}" class="${x.checks.every(Boolean)?'day-complete':''}"><td class="day">اليوم ${d}</td>${x.checks.map((v,i)=>`<td><input type="checkbox" aria-label="اليوم ${d} - ${['الصلاة','القرآن','الأذكار','الصدقة','عمل نافع'][i]}" data-day="${d}" data-col="${i}" ${v?'checked':''}></td>`).join('')}<td class="note"><input class="note-input" maxlength="70" placeholder="..." aria-label="ملاحظة اليوم ${d}" data-note="${d}" value="${escapeHtml(x.note||'')}"></td></tr>`}$('#daysBody').innerHTML=html;
 document.querySelectorAll('[data-day]').forEach(el=>el.addEventListener('change',()=>{let d=el.dataset.day,c=+el.dataset.col;data.days[d]=data.days[d]||{checks:[false,false,false,false,false],note:''};data.days[d].checks[c]=el.checked;refreshRow(d);save()}));
 document.querySelectorAll('[data-note]').forEach(el=>{
  el.addEventListener('input',()=>{
   let d=el.dataset.note;
   data.days[d]=data.days[d]||{checks:[false,false,false,false,false],note:''};
   data.days[d].note=el.value;
   scheduleSave();
  });
  el.addEventListener('change',()=>{
   let d=el.dataset.note;
   data.days[d]=data.days[d]||{checks:[false,false,false,false,false],note:''};
   data.days[d].note=el.value;
   save();
  });
 });
}
function refreshRow(d){let row=document.querySelector(`[data-day-row="${d}"]`);if(row)row.classList.toggle('day-complete',[...row.querySelectorAll('[data-col]')].every(x=>x.checked))}
function renderGoals(){$('#goals').innerHTML=data.goals.map(g=>`<label class="goal-item"><input type="checkbox" data-goal="${g.id}" ${g.done?'checked':''}><span>${escapeHtml(g.text)}</span><button type="button" data-remove-goal="${g.id}" aria-label="حذف الهدف">×</button></label>`).join('');document.querySelectorAll('[data-goal]').forEach(el=>el.onchange=()=>{let g=data.goals.find(x=>x.id===el.dataset.goal);if(g)g.done=el.checked;save()});document.querySelectorAll('[data-remove-goal]').forEach(el=>el.onclick=()=>{data.goals=data.goals.filter(g=>g.id!==el.dataset.removeGoal);renderGoals();save()})}
function updateStats(){let total=0,started=0;for(let d=1;d<=30;d++){let c=(data.days[d]?.checks||[]);let n=c.filter(Boolean).length;total+=n;if(n)started++}let pct=Math.round(total/150*100);$('#daysStarted').textContent=`${started} / 30` ;$('#totalDone').textContent=total;$('#overall').textContent=pct+'%';$('#overallBar').style.width=pct+'%'}
function currentDhikrDay(){const key=todayKey();if(!data.dhikr.history[key])data.dhikr.history[key]={counts:{},goals:{}};const day=data.dhikr.history[key];day.counts=day.counts||{};day.goals=day.goals||{};dhikrItems.forEach(item=>{if(!Number.isFinite(day.counts[item.id]))day.counts[item.id]=0;if(!Number.isFinite(day.goals[item.id]))day.goals[item.id]=data.dhikr.goals[item.id].enabled?data.dhikr.goals[item.id].target:0});return day}
const milestones=[{at:25,text:'بدأت بداية طيبة'},{at:50,text:'وصلت إلى نصف هدفك'},{at:75,text:'اقتربت من تحقيق هدفك'},{at:100,text:'أحسنت، حققت هدفك اليومي'},{at:150,text:'رائع، تجاوزت هدفك'},{at:200,text:'إنجاز استثنائي'}];
function checkMilestones(id){const goal=data.dhikr.goals[id];if(!goal?.enabled||goal.target<=0)return;const count=currentDhikrDay().counts[id]||0,pct=count/goal.target*100,key=todayKey();data.dhikr.milestones[key]=data.dhikr.milestones[key]||{};data.dhikr.milestones[key][id]=data.dhikr.milestones[key][id]||{};for(const step of milestones){if(pct>=step.at&&!data.dhikr.milestones[key][id][step.at]){data.dhikr.milestones[key][id][step.at]=true;toast(`${dhikrItems.find(x=>x.id===id).name}: ${step.text}`)}}}
function updateTasbih(){
 const id=data.dhikr.selected,item=dhikrItems.find(x=>x.id===id),day=currentDhikrDay(),count=day.counts[id]||0,goal=data.dhikr.goals[id];data.tasbih.count=count;data.tasbih.target=goal.enabled?goal.target:0;
 $('#tasbihCount').textContent=count;$('#tasbihTarget').textContent=goal.enabled?goal.target:'—';$('#tasbihProgress').style.width=goal.enabled?Math.min(100,count/goal.target*100)+'%':'0%';if($('#countText'))$('#countText').textContent=String(count).padStart(4,'0');
 document.querySelectorAll('[data-tasbih-target]').forEach(button=>button.classList.toggle('active',goal.enabled&&Number(button.dataset.tasbihTarget)===goal.target));
 const select=$('#dailyDhikrSelect'),input=$('#dailyDhikrGoal'),enabled=$('#dailyDhikrEnabled');if(select)select.value=id;if(input){input.value=goal.target;input.disabled=!goal.enabled}if(enabled)enabled.checked=goal.enabled;
 const pct=goal.enabled?Math.round(count/goal.target*100):0,ratio=$('#dailyDhikrRatio');if(ratio)ratio.textContent=goal.enabled?`${pct}% من الهدف · ${count} / ${goal.target}`:`${count} مرة · الهدف متوقف`;
 const current=$('#dailyDhikrCurrent');if(current)current.textContent=`الذكر الحالي: ${item.name}`;
 updateMotivationStats();
}
function incrementTasbih(){const id=data.dhikr.selected,day=currentDhikrDay();day.counts[id]=(day.counts[id]||0)+1;data.tasbih.count=day.counts[id];checkMilestones(id);updateTasbih();save();if(navigator.vibrate)navigator.vibrate(18)}
function resetTasbih(){const id=data.dhikr.selected;currentDhikrDay().counts[id]=0;data.tasbih.count=0;updateTasbih();save();if(navigator.vibrate)navigator.vibrate([25,35,25]);toast('تم تصفير عدّاد هذا الذكر لليوم')}
function buildMotivationControls(){
 const card=document.querySelector('.tasbih-card'),targets=card?.querySelector('.tasbih-targets');if(!card||!targets)return;
 const controls=document.createElement('div');controls.id='motivationControls';controls.dir='rtl';controls.style.cssText='display:grid;gap:7px;margin:8px 0;font:12px Cairo,Tahoma,sans-serif;color:#54234f;text-align:right';
 controls.innerHTML=`<label style="display:grid;gap:4px">الذكر <select id="dailyDhikrSelect" style="font:inherit;padding:6px;border:1px solid #d9a9ca;border-radius:8px;background:#fff;color:inherit"></select></label><div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><label style="display:flex;align-items:center;gap:4px"><input id="dailyDhikrEnabled" type="checkbox"> تفعيل الهدف</label><label style="display:flex;align-items:center;gap:4px">الهدف <input id="dailyDhikrGoal" type="number" min="1" step="1" style="width:68px;font:inherit;padding:5px;border:1px solid #d9a9ca;border-radius:8px"> مرة</label></div><div id="dailyDhikrCurrent" style="font-weight:700"></div><div id="dailyDhikrRatio" aria-live="polite"></div><button id="suggestDhikrGoal" type="button" style="font:inherit;padding:6px 9px;border:0;border-radius:8px;background:#f3e4f0;color:#54234f;cursor:pointer">اقترح هدفاً تدريجياً (اختياري)</button><div id="suggestDhikrText" aria-live="polite"></div>`;
 targets.insertAdjacentElement('afterend',controls);
 const select=$('#dailyDhikrSelect');dhikrItems.forEach(item=>{const option=document.createElement('option');option.value=item.id;option.textContent=item.name;select.append(option)});
 select.onchange=()=>{data.dhikr.selected=select.value;updateTasbih();save()};
 $('#dailyDhikrEnabled').onchange=e=>{const id=data.dhikr.selected,goal=data.dhikr.goals[id];goal.enabled=e.target.checked;currentDhikrDay().goals[id]=goal.enabled?goal.target:0;if(goal.enabled)checkMilestones(id);updateTasbih();save()};
 const setGoal=()=>{const value=Math.max(1,Math.floor(Number($('#dailyDhikrGoal').value)||1)),id=data.dhikr.selected,goal=data.dhikr.goals[id];goal.target=value;goal.enabled=true;currentDhikrDay().goals[id]=value;$('#dailyDhikrEnabled').checked=true;checkMilestones(id);updateTasbih();save()};
 $('#dailyDhikrGoal').onchange=setGoal;$('#dailyDhikrGoal').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();setGoal()}};
 $('#suggestDhikrGoal').onclick=()=>{const id=data.dhikr.selected,keys=[];for(let offset=6;offset>=0;offset--){const date=new Date();date.setDate(date.getDate()-offset);keys.push(todayKeyFrom(date))}const sum=keys.reduce((n,k)=>n+(Number(data.dhikr.history[k]?.counts?.[id])||0),0),avg=Math.round(sum/7),suggestion=Math.max(1,Math.ceil(avg*1.1));$('#suggestDhikrText').textContent=`متوسط آخر 7 أيام: ${avg} مرة يومياً. اقتراح اختياري: ${suggestion} مرة.`;const apply=document.createElement('button');apply.type='button';apply.textContent='اعتماد الاقتراح';apply.style.cssText='margin-inline-start:6px;font:inherit;padding:4px 8px;border:0;border-radius:7px;background:#8d4b83;color:#fff;cursor:pointer';apply.onclick=()=>{$('#dailyDhikrGoal').value=suggestion;setGoal();$('#suggestDhikrText').textContent=`تم اعتماد هدف ${suggestion} مرة.`};$('#suggestDhikrText').append(apply)};
 const dashboard=document.createElement('div');dashboard.id='motivationDashboard';dashboard.dir='rtl';dashboard.style.cssText='display:grid;gap:3px;margin-top:9px;padding:8px;border-radius:10px;background:#fff8fc;font:11px/1.6 Cairo,Tahoma,sans-serif;color:#593c58;text-align:right';dashboard.innerHTML='<strong>متابعة الورد</strong><div id="motivationToday"></div><div id="motivationPraise"></div><div id="motivationIstighfar"></div><div id="motivationPercent"></div><div id="motivationBest"></div><div id="motivationStreak"></div><div id="motivationRows"></div>';
 card.append(dashboard);
}
function updateMotivationStats(){const today=currentDhikrDay(),enabled=dhikrItems.filter(item=>data.dhikr.goals[item.id].enabled),total=Object.values(today.counts).reduce((a,b)=>a+(Number(b)||0),0),done=enabled.filter(item=>(today.counts[item.id]||0)>=data.dhikr.goals[item.id].target).length,pct=enabled.length?Math.round(enabled.reduce((n,item)=>n+Math.min(100,(today.counts[item.id]||0)/data.dhikr.goals[item.id].target*100),0)/enabled.length):0;
 const perDay={};Object.entries(data.dhikr.history).forEach(([key,day])=>{const active=dhikrItems.filter(item=>Number(day.goals?.[item.id])>0),hit=active.filter(item=>(day.counts?.[item.id]||0)>=Number(day.goals[item.id])).length;perDay[key]={hit,total:active.length,pct:active.length?Math.round(hit/active.length*100):0}});
 const best=Object.entries(perDay).sort((a,b)=>b[1].pct-a[1].pct||b[0].localeCompare(a[0]))[0],achieved=key=>perDay[key]?.total>0&&perDay[key].hit===perDay[key].total;let streak=0,stamp=new Date();if(!achieved(todayKey()))stamp.setDate(stamp.getDate()-1);while(achieved(todayKeyFrom(stamp))){streak++;stamp.setDate(stamp.getDate()-1)}
 const set=(id,value)=>{const el=$('#'+id);if(el)el.textContent=value};set('motivationToday',`إنجاز اليوم: ${done} من ${enabled.length} أهداف · ${total} مرة`);set('motivationPraise',`مجموع التسبيح: ${dhikrItems.filter(x=>x.kind==='praise').reduce((n,x)=>n+sumHistory(x.id),0)}`);set('motivationIstighfar',`مجموع الاستغفار: ${dhikrItems.filter(x=>x.kind==='istighfar').reduce((n,x)=>n+sumHistory(x.id),0)}`);set('motivationPercent',`نسبة تحقيق الأهداف: ${pct}%`);set('motivationBest',best?`أفضل يوم: ${best[0]} · ${best[1].pct}%`:'أفضل يوم: لا توجد بيانات بعد');set('motivationStreak',`سلسلة الأيام المكتملة: ${streak}`);
 const rows=$('#motivationRows');if(rows)rows.innerHTML=dhikrItems.map(item=>{const g=data.dhikr.goals[item.id],n=today.counts[item.id]||0;return `<div>${escapeHtml(item.name)}: ${n}${g.enabled?` / ${g.target} (${Math.round(n/g.target*100)}%)`:' · الهدف متوقف'}</div>`}).join('');
 function sumHistory(id){return Object.values(data.dhikr.history).reduce((n,day)=>n+(Number(day.counts?.[id])||0),0)}
}
function todayKeyFrom(date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`}
function bindTasbihAction(id,action){
 const element=document.getElementById(id);
 if(!element)return;
 element.addEventListener('click',action);
 element.addEventListener('keydown',event=>{
  if(event.key==='Enter'||event.key===' '){
   event.preventDefault();
   action();
  }
 });
}
bindTasbihAction('tasbihButton',incrementTasbih);
bindTasbihAction('countLabel',incrementTasbih);
bindTasbihAction('tasbihReset',resetTasbih);
bindTasbihAction('resetLabel',resetTasbih);
document.querySelectorAll('[data-tasbih-target]').forEach(button=>{
 button.onclick=()=>{
  const id=data.dhikr.selected,goal=data.dhikr.goals[id];goal.target=Number(button.dataset.tasbihTarget);goal.enabled=true;currentDhikrDay().goals[id]=goal.target;
  checkMilestones(id);
  updateTasbih();
  save();
 };
});
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('#addGoal').onclick=()=>{let input=$('#goalInput'),text=input.value.trim();if(!text)return;data.goals.push({id:'g'+Date.now(),text,done:false});input.value='';renderGoals();save()};$('#goalInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('#addGoal').click()});$('#printBtn').onclick=()=>window.print();$('#resetBtn').onclick=()=>{if(confirm('هل تريد إعادة ضبط جميع علامات الإنجاز والأهداف والملاحظات؟ لا يمكن التراجع عن ذلك.')){let audience=data.audience;data={days:{},goals:defaultGoals.map((text,i)=>({id:'g'+i,text,done:false})),audience,tasbih:{count:0,target:33},dhikr:{selected:'subhanallah',goals:{},history:{},milestones:{}}};normalizeDhikr();save();renderDays();renderGoals();updateTasbih();toast('تمت إعادة ضبط الجدول')}closeSettings()};
function toast(msg){let el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}
buildMotivationControls();renderDays();renderGoals();updateStats();updateTasbih();
let motivationDate=todayKey();setInterval(()=>{const date=todayKey();if(date!==motivationDate){motivationDate=date;currentDhikrDay();updateTasbih();save()}},60000);
function closeSettings(){
 $('#settingsMenu').hidden=true;
 $('#settingsBtn').setAttribute('aria-expanded','false');
 $('#settingsMenu').style.removeProperty('top');
 $('#settingsMenu').style.removeProperty('right');
 $('#settingsMenu').style.removeProperty('left');
}
$('#settingsBtn').onclick=()=>{
 const menu=$('#settingsMenu');
 const willOpen=menu.hidden;
 menu.hidden=!willOpen;
 $('#settingsBtn').setAttribute('aria-expanded',String(willOpen));
 if(willOpen){
  const rect=$('#settingsBtn').getBoundingClientRect();
  if(window.innerWidth<=560){
   const menuWidth=Math.min(230,window.innerWidth-20);
   const menuLeft=Math.max(10,Math.min(rect.left,window.innerWidth-menuWidth-10));
   menu.style.position='fixed';
   menu.style.top=(rect.bottom+6)+'px';
   menu.style.left=menuLeft+'px';
   menu.style.right='auto';
   menu.style.width=menuWidth+'px';
  }
 }
};
$('#mobilePrintBtn').onclick=()=>{closeSettings();window.print()};
$('#tasbihJumpBtn').onclick=()=>{
 closeSettings();
 const card=document.querySelector('.tasbih-card');
 if(card){
  card.scrollIntoView({behavior:'smooth',block:'center'});
  card.classList.remove('tasbih-highlight');
  void card.offsetWidth;
  card.classList.add('tasbih-highlight');
  setTimeout(()=>card.classList.remove('tasbih-highlight'),1800);
 }
};
document.addEventListener('click',event=>{
 if(!event.target.closest('.settings-wrap'))closeSettings();
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape')closeSettings();
});
const DEDICATION_KEY='ramadan-dedication-seen-v1';
let dedicationLeadsToWelcome=false;
function showWelcomeModal(){const modal=$('#welcomeModal');modal.classList.remove('hidden');modal.setAttribute('aria-hidden','false');document.body.classList.add('welcome-open')}
function showDedicationModal(leadsToWelcome){dedicationLeadsToWelcome=leadsToWelcome;const modal=$('#dedicationModal');modal.classList.remove('hidden');modal.setAttribute('aria-hidden','false');document.body.classList.add('welcome-open');closeSettings();$('#continueFromDedication').focus()}
function hideDedicationModal(){const modal=$('#dedicationModal');modal.classList.add('hidden');modal.setAttribute('aria-hidden','true');if(dedicationLeadsToWelcome)showWelcomeModal();else document.body.classList.remove('welcome-open')}
let dedicationSeen=false;try{dedicationSeen=localStorage.getItem(DEDICATION_KEY)==='1'}catch(error){}
if(dedicationSeen)showWelcomeModal();else showDedicationModal(true);
function closeWelcomeModal(){
 $('#welcomeModal').classList.add('hidden');
 document.body.classList.remove('welcome-open');
 $('#welcomeModal').setAttribute('aria-hidden','true');
}
$('#continueFromDedication').onclick=()=>{try{localStorage.setItem(DEDICATION_KEY,'1')}catch(error){}hideDedicationModal()};
$('#showDedicationBtn').onclick=()=>showDedicationModal(false);
$('#closeWelcome').onclick=closeWelcomeModal;
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!$('#welcomeModal').classList.contains('hidden'))closeWelcomeModal();
});
function findNextRamadan(){
 const fallback=[
  new Date(2027,1,8,0,0,0),
  new Date(2028,0,28,0,0,0),
  new Date(2029,0,15,0,0,0),
  new Date(2029,11,27,0,0,0)
 ];
 try{
  const formatter=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric',day:'numeric',year:'numeric'});
  const now=new Date();
  for(let i=0;i<400;i++){
   const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,0,0,0);
   const parts=Object.fromEntries(formatter.formatToParts(date).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
   const month=Number(parts.month);
   const day=Number(parts.day);
   if(month===9&&day===1&&date>=now)return date;
  }
 }catch(error){}
 return fallback.find(date=>date>new Date())||new Date(2030,11,16,0,0,0);
}
let ramadanTarget=findNextRamadan();
let ramadanTimerId;
function getHijriInfo(date){
 try{
  const formatter=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric',day:'numeric',year:'numeric'});
  const parts=Object.fromEntries(formatter.formatToParts(date).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
  return {month:Number(parts.month),day:Number(parts.day),year:Number(parts.year)};
 }catch(error){
  return null;
 }
}
function formatExpectedRamadanDate(date){
 const hijri=date.toLocaleDateString('ar-SA-u-ca-islamic-umalqura',{year:'numeric',month:'long',day:'numeric'});
 const gregorian=date.toLocaleDateString('ar-SA-u-ca-gregory',{year:'numeric',month:'long',day:'numeric'});
 return `${hijri} هـ / ${gregorian} م`;
}
function updateRamadanTimer(){
 const now=new Date();
 const hijri=getHijriInfo(now);
 if(hijri&&hijri.month===9){
  ['timerDays','timerHours','timerMinutes','timerSeconds'].forEach(id=>{$('#'+id).textContent='0'});
  $('#ramadanTimerTitle').textContent='رمضان مبارك';
   const todayHijri=now.toLocaleDateString('ar-SA-u-ca-islamic-umalqura',{year:'numeric',month:'long',day:'numeric'});
   const todayGregorian=now.toLocaleDateString('ar-SA-u-ca-gregory',{year:'numeric',month:'long',day:'numeric'});
   $('#ramadanDate').textContent=`${todayHijri} هـ / ${todayGregorian} م`;
  if(ramadanTimerId)clearInterval(ramadanTimerId);
  ramadanTimerId=null;
  return;
 }
 let remaining=Math.max(0,ramadanTarget.getTime()-Date.now());
 const day=Math.floor(remaining/86400000);
 const hour=Math.floor(remaining%86400000/3600000);
 const minute=Math.floor(remaining%3600000/60000);
 const second=Math.floor(remaining%60000/1000);
 $('#timerDays').textContent=day;
 $('#timerHours').textContent=String(hour).padStart(2,'0');
 $('#timerMinutes').textContent=String(minute).padStart(2,'0');
 $('#timerSeconds').textContent=String(second).padStart(2,'0');
 $('#ramadanDate').textContent='التاريخ المتوقع: '+formatExpectedRamadanDate(ramadanTarget);
}
updateRamadanTimer();
if(!ramadanTimerId){
 const hijri=getHijriInfo(new Date());
 if(!(hijri&&hijri.month===9))ramadanTimerId=setInterval(updateRamadanTimer,1000);
}
$('#exportBtn').onclick=()=>{
 const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob);
 const link=document.createElement('a');
 link.href=url;
 link.download='ramadan-daily-table-backup.json';
 link.click();
 URL.revokeObjectURL(url);
 toast('تم إنشاء النسخة الاحتياطية');
 closeSettings();
};
$('#importBtn').onclick=()=>{closeSettings();$('#importFile').click()};
$('#importFile').onchange=async()=>{
 const file=$('#importFile').files[0];
 if(!file)return;
 try{
  const restored=JSON.parse(await file.text());
  if(!restored||typeof restored!== 'object'||typeof restored.days!== 'object'||!Array.isArray(restored.goals)){
   throw new Error('Invalid backup');
  }
  data={
   days:restored.days||{},
   goals:restored.goals,
   audience:['all','girls','boys'].includes(restored.audience)?restored.audience:'all',
   tasbih:{
    count:Number.isFinite(restored.tasbih?.count)&&restored.tasbih.count>=0?restored.tasbih.count:0,
    target:[33,66,99].includes(restored.tasbih?.target)?restored.tasbih.target:33
   },
   dhikr:restored.dhikr&&typeof restored.dhikr==='object'?restored.dhikr:undefined
  };
  normalizeDhikr();
  save();
  renderDays();
  renderGoals();
  updateTasbih();
  setAudience(data.audience);
  toast('تمت استعادة النسخة الاحتياطية');
 }catch(error){
  toast('تعذر استعادة الملف: تأكد أنه نسخة احتياطية صالحة');
 }finally{
  $('#importFile').value='';
 }
};
window.addEventListener('beforeunload',save);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')save()});
function setAudience(audience){data.audience=audience;document.body.dataset.audience=audience;document.querySelectorAll('[data-audience]').forEach(el=>el.classList.toggle('active',el.dataset.audience===audience));let isGirls=audience==='girls',isBoys=audience==='boys';$('#goalHint').textContent=isGirls?'اختاري أهدافاً بسيطة تودين المحافظة عليها':isBoys?'اختر أهدافاً بسيطة تود المحافظة عليها':'اختر أهدافاً بسيطة تود المحافظة عليها';$('#goalInput').placeholder=isGirls?'أضيفي هدفاً...':isBoys?'أضف هدفاً...':'أضف هدفاً...';save()}
document.querySelectorAll('.audience-switch [data-audience]').forEach(el=>el.addEventListener('click',()=>setAudience(el.dataset.audience)));
setAudience(data.audience);
let installPrompt=null;
const installBtn=$('#installBtn');
const installHelp=$('#installHelp');
function openInChromeIfNeeded(){
 const userAgent=navigator.userAgent;
 const isAndroid=/android/i.test(userAgent);
 const isChrome=/\bChrome\//i.test(userAgent)&&!/\b(?:EdgA|OPR|SamsungBrowser)\//i.test(userAgent);
 const isEmbeddedBrowser=/FBAN|FBAV|Instagram|; wv\)/i.test(userAgent);
 if(!isAndroid||!window.isSecureContext||isChrome&&!isEmbeddedBrowser)return false;
 const page=new URL(window.location.href);
 const fallback=encodeURIComponent(page.href);
 const intent=`intent://${page.host}${page.pathname}${page.search}#Intent;scheme=https;package=com.android.chrome;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;S.browser_fallback_url=${fallback};end`;
 window.location.href=intent;
 return true;
}
$('#shareAppBtn').addEventListener('click',async()=>{
 if(openInChromeIfNeeded())return;
 const shareData={title:'جدولي الرمضاني',text:'شارك تطبيق جدولي الرمضاني لتعم الفائدة والأجر بإذن الله.',url:window.location.href};
 const help=$('#shareHelp');
 help.hidden=true;
 try{
  if(navigator.share){
   await navigator.share(shareData);
   toast('بارك الله فيك على مشاركة التطبيق');
   return;
  }
  if(navigator.clipboard&&window.isSecureContext){
   await navigator.clipboard.writeText(shareData.url);
   toast('تم نسخ رابط التطبيق، شاركه لتعم الفائدة');
   return;
  }
  help.hidden=false;
  help.textContent=`انسخ رابط التطبيق وشاركه: ${shareData.url}`;
 }catch(error){
  if(error.name==='AbortError')return;
  help.hidden=false;
  help.textContent=`تعذرت المشاركة تلقائياً. انسخ رابط التطبيق وشاركه: ${shareData.url}`;
 }
});
const isStandalone=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
if(isStandalone()){
 installBtn.textContent='دخول إلى الجدول';
 installBtn.addEventListener('click',closeWelcomeModal);
}else{
 installBtn.hidden=false;
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  installPrompt=event;
  installBtn.textContent='＋ تثبيت التطبيق';
 });
 window.addEventListener('appinstalled',()=>{
  installPrompt=null;
  installBtn.textContent='تم تثبيت التطبيق';
  toast('تم تثبيت التطبيق بنجاح');
  setTimeout(closeWelcomeModal,700);
 });
 installBtn.addEventListener('click',async()=>{
  if(openInChromeIfNeeded())return;
  const isAndroid=/android/i.test(navigator.userAgent);
  const isSecure=window.isSecureContext;
  if(isAndroid&&isSecure&&!installPrompt&&'serviceWorker' in navigator){
   await Promise.race([
    navigator.serviceWorker.ready.catch(()=>{}),
    new Promise(resolve=>setTimeout(resolve,1500))
   ]);
  }
  if(installPrompt){
   installPrompt.prompt();
   const choice=await installPrompt.userChoice;
   installPrompt=null;
   if(choice.outcome==='accepted'){
    installBtn.textContent='تم تثبيت التطبيق';
    installHelp.hidden=true;
   }else{
    installHelp.hidden=false;
    installHelp.textContent='لم يتم تأكيد التثبيت. يمكنك المحاولة مرة أخرى من زر التثبيت أو اختيار «إضافة إلى الشاشة الرئيسية» من قائمة المتصفح.';
   }
   return;
  }
  const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
  if(isAndroid&&isSecure){
   installHelp.hidden=true;
   closeWelcomeModal();
   return;
  }
  installHelp.hidden=false;
  if(!isSecure){
   installHelp.textContent='التثبيت متاح فقط عند فتح الرابط عبر HTTPS أو localhost، وليس عند فتح الملف مباشرة.';
  }else if(isIOS){
   installHelp.textContent='على iPhone: افتح الموقع في Safari، اضغط المشاركة ⬆، ثم «إضافة إلى الشاشة الرئيسية».';
  }else{
   installHelp.textContent='في Chrome: افتح قائمة المتصفح ⋮، ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». إن لم يظهر الخيار، افتح الصفحة عبر رابط HTTPS وليس عبر ملف محلي.';
  }
 });
}
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
})();
