(()=>{
const home=document.getElementById('journal'),old=home?.querySelector('.home71-panel');if(!old)return;
const el=(tag,text,parent,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;parent?.append(n);return n};
const button=(text,parent,fn)=>{const b=el('button',text,parent);b.type='button';b.onclick=fn;return b};
const detailIcons={time:['M12 7v5l3 2','M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20'],room:['M3 21h18','M6 21V3h12v18','M14 12h.01'],teacher:['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8','M4 21v-2a8 8 0 0 1 16 0v2']};
function detailRow(parent,kind,text){const row=el('div','',parent,'sf-info-row');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);for(const d of detailIcons[kind]){const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);svg.append(path)}row.append(svg);el('span',text,row);return row}
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
const add=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const shiftMonth=(d,n)=>{const x=new Date(d.slice(0,7)+'-01T12:00:00Z');x.setUTCMonth(x.getUTCMonth()+n);return x.toISOString().slice(0,10)};
let selected=today(),lastToday=selected;const panel=el('section','',null,'schedule-first');old.before(panel);old.hidden=true;
// Keep the original mascot node and its existing event handlers.
const pet=home.querySelector('.studio-pet'), greeting=home.firstElementChild;
if(pet&&greeting){
 const face=pet.querySelector('strong'), status=pet.querySelector('p'), actions=pet.querySelector('.next-pet-actions');
 const row=el('div','',null,'sf-greeting-row');greeting.before(row);row.append(greeting,pet);greeting.classList.add('sf-greeting-text');pet.classList.add('sf-mini-pet');
 const trigger=button('',pet,()=>{if(!petDialog.open)petDialog.showModal()});trigger.className='sf-pet-trigger';trigger.setAttribute('aria-label','Открыть меню Ритмика');trigger.setAttribute('aria-haspopup','dialog');if(face)trigger.append(face);
 const petDialog=el('dialog','',document.body,'sf-pet-dialog');petDialog.setAttribute('aria-label','Ритмик');el('h2','Ритмик',petDialog);if(actions){for(const original of actions.querySelectorAll('button')){const label=original.title||original.getAttribute('aria-label')||original.textContent;button(label,petDialog,()=>{petDialog.close();original.click()})}}button('Настройки Ритмика',petDialog,()=>{petDialog.close();window.ritmOpenSettings?.('pet')});button('Закрыть',petDialog,()=>petDialog.close());
}
const head=el('div','',panel,'sf-head');el('h2','Расписание',head);const refresh=button('↻',head,()=>document.getElementById('scheduleRefresh')?.click());refresh.setAttribute('aria-label','Обновить расписание');
const syncLabel=el('small','Расписание ещё не синхронизировано',panel,'sf-sync');
syncLabel.setAttribute('role','status');
function updateSync(){
 const d=window.diarySchedule;
 if(window.ritmEntryMode==='demo'||d?.source==='demo'){
  const phase=window.diaryDemoScheduleLoadState;
  refresh.disabled=phase==='loading';
  let message;
  if(phase==='loading')message=d?.source==='demo'?'Обновляем деморасписание…':'Загружаем деморасписание…';
  else if(phase==='error')message=d?.source==='demo'?'Не удалось обновить деморасписание. Показаны предыдущие данные.':'Не удалось загрузить деморасписание.';
  else if(phase==='refreshed'){
   const date=new Date(d?.updatedAt);
   message='Деморасписание обновлено'+(Number.isFinite(+date)?' · '+date.toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'}):'');
  }else message=d?.source==='demo'?'Демонстрационное расписание · вымышленные данные':'Деморасписание ещё не загружено';
  if(syncLabel.textContent!==message)syncLabel.textContent=message;
  return;
 }
 if(d?.updatedAt&&['live','stale'].includes(d.source)){
  const date=new Date(d.updatedAt);
  if(Number.isFinite(+date))syncLabel.textContent=(d.source==='stale'?'Сохранённое расписание · ':'Обновлено: ')+date.toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 }else if(d?.source==='snapshot')syncLabel.textContent='Расписание из резервной копии';
}
window.addEventListener('diary-demo-schedule-load',updateSync);
const nav=el('div','',panel,'sf-nav');button('‹',nav,()=>{selected=add(selected,-7);draw()}).setAttribute('aria-label','Предыдущая неделя');const month=button('',nav,openCalendar);month.setAttribute('aria-label','Открыть календарь');month.setAttribute('aria-haspopup','dialog');button('›',nav,()=>{selected=add(selected,7);draw()}).setAttribute('aria-label','Следующая неделя');
const calendar=el('dialog','',document.body,'sf-calendar-screen');calendar.setAttribute('aria-label','Календарь');const bar=el('header','',calendar,'sf-calendar-bar');button('‹ Назад',bar,closeCalendar);el('h2','Календарь',bar);const calNav=el('div','',calendar,'sf-nav');let browsing=selected;button('‹',calNav,()=>{browsing=shiftMonth(browsing,-1);drawCalendar()}).setAttribute('aria-label','Предыдущий месяц');const calTitle=el('strong','',calNav);button('›',calNav,()=>{browsing=shiftMonth(browsing,1);drawCalendar()}).setAttribute('aria-label','Следующий месяц');const monthGrid=el('div','',calendar,'sf-week sf-month');el('p','• Занятия · Экз. — экзамены · Фиолетовый — учебная практика · Синий — производственная практика',calendar,'sf-calendar-legend');const examStatus=el('p','',calendar,'sf-calendar-legend');const week=el('div','',panel,'sf-week'),list=el('div','',panel,'sf-list');
function openCalendar(){if(calendar.open)return;browsing=selected;drawCalendar();calendar.showModal();window.ritmSyncExams?.();window.ritmSyncGroupStatus?.();document.documentElement.classList.add('sf-calendar-open')}
let closing=false;function closeCalendar(){if(!calendar.open||closing)return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){calendar.close();return}closing=true;calendar.classList.add('sf-closing');setTimeout(()=>{calendar.close();calendar.classList.remove('sf-closing');closing=false},220)}
calendar.addEventListener('cancel',e=>{e.preventDefault();closeCalendar()});
calendar.addEventListener('close',()=>{document.documentElement.classList.remove('sf-calendar-open');month.focus({preventScroll:true})});
window.ritmCloseCalendar=()=>{if(!calendar.open)return false;closeCalendar();return true};
function practiceDay(rows,d){const r=window.ritmGroupStatus?.(d);const k=window.RitmPracticeMode.statusKind(r?.status);return k==='Обучение'?'':k||window.RitmPracticeMode.day(rows,d)}
// A simulated day off overrides the demo fixtures, not real schedule data.
const demoDaysOff=new Set(['Каникулы','Занятия отменены','Выходной']);
function demoDayOff(kind){return window.ritmEntryMode==='demo'&&demoDaysOff.has(kind)}
function dayInfo(rows,date){
 const kind=practiceDay(rows,date),dayOff=demoDayOff(kind);
 const exams=dayOff?[]:window.ritmExamsForDay?.(date)||[];
 const lessons=!dayOff&&rows.some(r=>r.date===date)&&(window.ritmEntryMode!=='demo'||kind!=='Сессия');
 return {kind,exams,lessons};
}
function focusedDay(grid){
 const active=document.activeElement;
 return grid.contains(active)?active.getAttribute('aria-label'):null;
}
function restoreDayFocus(grid,date){
 if(date)[...grid.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')===date)?.focus({preventScroll:true});
}
function addDay(grid,date,current,rows,monthly){
 const b=button('',grid,()=>{selected=date;if(monthly)closeCalendar();draw()});
 if(!monthly)el('small',['Вс','Пн','Вт','Ср','Чт','Пт','Сб'][new Date(date+'T12:00:00Z').getUTCDay()],b);
 el('strong',String(+date.slice(8)),b);
 const {kind,exams,lessons}=dayInfo(rows,date);
 const practice=kind==='Учебная практика'||kind==='Производственная практика';
 el('span',exams.length?(monthly?'Экз. '+exams.length:'Экз.'):(practice||lessons)?'•':' ',b);
 if(kind)b.dataset.practice=kind;
 b.classList.toggle('exam-date',exams.length>0);
 b.setAttribute('aria-pressed',String(date===selected));
 b.setAttribute('aria-label',date);
 if(date===current)b.setAttribute('aria-current','date');
}
function drawCalendar(){
 examStatus.textContent=window.ritmExamStatus?.()||'';
 examStatus.hidden=!examStatus.textContent;
 const current=today(),rows=window.diaryActiveEntries?.()||[],first=browsing.slice(0,7)+'-01';
 const focused=focusedDay(monthGrid);
 calTitle.textContent=new Date(first+'T12:00:00Z').toLocaleDateString('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'});
 monthGrid.replaceChildren();
 for(const name of ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'])el('small',name,monthGrid);
 for(let i=0;i<(new Date(first+'T12:00:00Z').getUTCDay()+6)%7;i++)el('span','',monthGrid);
 for(let d=first;d.slice(0,7)===first.slice(0,7);d=add(d,1))addDay(monthGrid,d,current,rows,true);
 if(!closing)restoreDayFocus(monthGrid,focused);
}
function draw(){
 updateSync();
 const current=today();if(selected===lastToday)selected=current;lastToday=current;
 const rows=window.diaryActiveEntries?.()||[],start=add(selected,-((new Date(selected+'T12:00:00Z').getUTCDay()+6)%7));
 const focused=focusedDay(week);
 month.textContent=new Date(selected+'T12:00:00Z').toLocaleDateString('ru-RU',{month:'long',year:'numeric',timeZone:'UTC'});
 if(calendar.open)drawCalendar();
 week.replaceChildren();list.replaceChildren();
 for(let i=0;i<7;i++)addDay(week,add(start,i),current,rows,false);
 restoreDayFocus(week,focused);
const items=rows.filter(r=>r.date===selected).flatMap(r=>r.parts.map(p=>{const f=window.RitmSeparated.fields(p);return {time:r.time,title:f.subject||p.text,teacher:f.teacher,room:f.place,type:window.RitmPracticeMode.kind(f.subject||p.text,f.type)||f.type}}));for(const e of dayInfo(rows,selected).exams)items.push({time:e.start+'–'+e.end,title:e.subject,room:e.room,teacher:e.teacher,type:'Экзамен'});items.sort((a,b)=>a.time.localeCompare(b.time));const status=window.ritmGroupStatus?.(selected);const core=window.RitmPracticeMode;const practice=core.dayStatus(status?.status,items);const hasExam=items.some(i=>i.type==='Экзамен');const showStatus=practice&&(!hasExam||['Сессия','Дистанционное обучение'].includes(practice));if(showStatus){const block=el('div','',list,'sf-practice-state');block.dataset.kind=practice;const sprites={'Учебная практика':'study','Производственная практика':'work','Каникулы':'holiday','Сессия':'session','Дистанционное обучение':'remote','Занятия отменены':'cancelled','Выходной':'weekend'};const sprite=el('img','',block,'sf-status-ritmik');sprite.src='ritmik-status/'+sprites[practice]+'.png';sprite.alt='';sprite.decoding='async';sprite.width=320;sprite.height=220;sprite.addEventListener('error',()=>sprite.remove(),{once:true});el('strong',core.labels[practice],block);const descriptions={'Учебная практика':'Занятия проходят в формате учебной практики','Производственная практика':'Период практической подготовки','Каникулы':'Время отдохнуть','Сессия':'Экзамены по расписанию','Дистанционное обучение':'Занятия проходят дистанционно','Занятия отменены':'На выбранную дату занятия отменены','Выходной':'На выбранную дату занятий нет'};el('p',descriptions[practice],block,'sf-status-description');if(status){el('small',status.start.split('-').reverse().join('.')+' — '+status.end.split('-').reverse().join('.'),block);if(selected===current){const left=Math.round((Date.parse(status.end)-Date.parse(current))/86400000);el('small',left===0?'Последний день': 'До окончания: '+left+' дн.',block,'sf-status-remaining')}}if(!['Сессия','Дистанционное обучение'].includes(practice))return;}if(practice==='Сессия'&&showStatus){for(let i=items.length-1;i>=0;i--)if(items[i].type!=='Экзамен')items.splice(i,1);}if(!items.length&&!showStatus)el('p','Нет занятий в загруженных данных',list,'sf-empty');for(const item of items){const card=el('details','',list,'sf-card'),summary=el('summary','',card),meta=el('div','',summary,'sf-meta');const heading=el('div','',summary,'sf-title-row');el('strong',item.title,heading,'sf-title');if(item.type){const tag=el('span',item.type,heading,'sf-tag');tag.dataset.kind=item.type}detailRow(summary,'time',item.time||'Время не указано');const detail=el('div','',card,'sf-detail');detailRow(detail,'room','Кабинет: '+(item.room||'—'));if(item.teacher)detailRow(detail,'teacher',item.teacher);}}
let drawFrame=0;function queueDraw(){if(drawFrame)return;drawFrame=requestAnimationFrame(()=>{drawFrame=0;draw()})}for(const event of ['diary-active-schedule','diary-schedule','diary-profile-ready','ritm-exams','ritm-group-status'])window.addEventListener(event,queueDraw);document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});draw();
})();
