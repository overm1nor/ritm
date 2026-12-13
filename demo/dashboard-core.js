(function(root){
function timeRange(value){const matches=[...String(value||'').matchAll(/\b(\d{1,2})[.:](\d{2})\b/g)].map(m=>Number(m[1])*60+Number(m[2])).filter(n=>n>=0&&n<1440);return matches.length>=2&&matches.at(-1)>matches[0]?{start:matches[0],end:matches.at(-1)}:null;}
function lessonState(entries,minute){const pairs=entries.map(p=>({...p,range:timeRange(p.time)})).filter(p=>p.range).sort((a,b)=>a.range.start-b.range.start);const current=pairs.find(p=>p.range.start<=minute&&minute<p.range.end);const next=pairs.find(p=>p.range.start>minute);return {current,next};}
function analytics(subjects){const values=subjects.map(s=>({...s,value:Number(String(s.average||'').replace(',','.'))})).filter(s=>s.value>=2&&s.value<=5);return {total:subjects.length,graded:values.length,average:values.length?values.reduce((a,s)=>a+s.value,0)/values.length:null,best:[...values].sort((a,b)=>b.value-a.value)[0],bands:[values.filter(s=>s.value>=4.8).length,values.filter(s=>s.value>=4&&s.value<4.8).length,values.filter(s=>s.value<4).length]};}
function isRemote(part){return /дистант|дистанционн|(?:^|\s)онлайн(?:\s|$)/iu.test([part.text,part.room].join(' '));}
function dayFinished(entries,minute){const active=entries.filter(p=>p.parts.some(x=>x.change!=='cancelled'));return active.length>0&&active.every(p=>{const r=timeRange(p.time);return r&&r.end<=minute;});}
root.DiaryDashboard={timeRange,lessonState,analytics,isRemote,dayFinished};
})(globalThis);
