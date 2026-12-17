(()=>{'use strict';
const KEY='ramadan-daily-table-v1', $=s=>document.querySelector(s);
const defaultGoals=['الصلاة في وقتها','قراءة القرآن الكريم','كثرة الأذكار','الصدقة ولو بالقليل','الابتعاد عن الهاتف والمشتتات','التحلي بالصبر والرضا'];
let data;try{data=JSON.parse(localStorage.getItem(KEY))||{}}catch{data={}}
data.days=data.days||{};data.goals=data.goals||defaultGoals.map((text,i)=>({id:'g'+i,text,done:false}));
data.audience=data.audience||'all';
const save=()=>{
 try{
  localStorage.setItem(KEY,JSON.stringify(data));
  $('#savedLabel').textContent='✓ تم الحفظ تلقائياً على هذا الجهاز';
  updateStats();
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
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('#addGoal').onclick=()=>{let input=$('#goalInput'),text=input.value.trim();if(!text)return;data.goals.push({id:'g'+Date.now(),text,done:false});input.value='';renderGoals();save()};$('#goalInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('#addGoal').click()});$('#printBtn').onclick=()=>window.print();$('#resetBtn').onclick=()=>{if(confirm('هل تريد إعادة ضبط جميع علامات الإنجاز والأهداف والملاحظات؟ لا يمكن التراجع عن ذلك.')){let audience=data.audience;data={days:{},goals:defaultGoals.map((text,i)=>({id:'g'+i,text,done:false})),audience};save();renderDays();renderGoals();toast('تمت إعادة ضبط الجدول')}closeSettings()};
function toast(msg){let el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200)}
renderDays();renderGoals();updateStats();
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
document.addEventListener('click',event=>{
 if(!event.target.closest('.settings-wrap'))closeSettings();
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape')closeSettings();
});
document.body.classList.add('welcome-open');
function closeWelcomeModal(){
 $('#welcomeModal').classList.add('hidden');
 document.body.classList.remove('welcome-open');
 $('#welcomeModal').setAttribute('aria-hidden','true');
}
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
  data={days:restored.days||{},goals:restored.goals,audience:['all','girls','boys'].includes(restored.audience)?restored.audience:'all'};
  save();
  renderDays();
  renderGoals();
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
  if(installPrompt){
   installPrompt.prompt();
   const choice=await installPrompt.userChoice;
   installPrompt=null;
   if(choice.outcome==='accepted'){
    installBtn.textContent='تم تثبيت التطبيق';
   }else{
    closeWelcomeModal();
   }
   return;
  }
  const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
  toast(isIOS?'للتثبيت: اضغط مشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية»':'للتثبيت: افتح قائمة المتصفح ⋮ ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»');
  setTimeout(closeWelcomeModal,600);
 });
}
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
})();
