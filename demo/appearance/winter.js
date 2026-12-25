(()=>{
const $=id=>document.getElementById(id),root=document.documentElement;
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('ritm31-'+k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('ritm31-'+k,JSON.stringify(v))}catch{}};
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow'}).format(new Date());
const panel=(parent,title)=>{const e=document.createElement('section');e.className='winter-panel';const h=document.createElement('h3');h.textContent=title;e.append(h);parent.append(e);return e};
const node=(tag,text,parent)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
const hero=$('journal'), holiday=panel(hero,'С наступающим!'), garland=node('div','',holiday),count=node('p','',holiday);garland.className='winter-garland';const snow=node('div','',document.body);snow.className='winter-snow';snow.setAttribute('aria-hidden','true');for(let i=0;i<22;i++){const e=node('i','❄',snow);e.style.left=(i*37%100)+'%';e.style.animationDuration=(9+i%7)+'s';e.style.animationDelay=(-i*1.3)+'s'}
const motion=$('winterMotion');motion.checked=read('motion',true);motion.onchange=()=>{save('motion',motion.checked);appearance()};
function appearance(){const d=today(),m=Number(d.slice(5,7)),season=m===12||m===1&&Number(d.slice(8))<=7?'christmas':m<=2?'winter':m<=5?'spring':m<=8?'spring':'retro';root.dataset.season=season;const active=root.dataset.style==='seasonal'?season:root.dataset.style;holiday.hidden=active!=='christmas';snow.hidden=active!=='christmas'||!motion.checked;garland.classList.toggle('animated',motion.checked);}
new MutationObserver(appearance).observe(root,{attributes:true,attributeFilter:['data-style']});appearance();setInterval(appearance,60000);
const risk=panel(document.querySelector('.journal-section'),'Предметы, требующие внимания'),riskList=node('ul','',risk);node('small','Ориентир по средним баллам, не официальный список задолженностей.',risk);
function grades(){
  riskList.replaceChildren();
  const demo=window.ritmEntryMode==='demo';
  if(!demo&&$('connectButton')?.textContent!=='Выйти'){
    node('li','Войдите в журнал для анализа оценок.',riskList);
    return;
  }
  const graded=activeSubjects().map(subject=>({
    subject,
    average:Number(String(subject.average??'').replace(',','.')),
  })).filter(({average})=>Number.isFinite(average)&&average>=2&&average<=5);
  for(const {subject,average} of graded){
    if(average<3.5)node('li',subject.name+' — '+subject.average,riskList);
  }
  if(!riskList.children.length){
    const message=demo&&!graded.length?'В выбранном периоде пока нет оценок.':'Нет средних баллов ниже 3,5.';
    node('li',message,riskList);
  }
}
new MutationObserver(grades).observe($('subjectList'),{childList:true});grades();
})();
