(function(root){
function practicePart(p){return p.change!=='cancelled'&&/(?:учебн[а-яё]*|производственн[а-яё]*)\s+практик[а-яё]*/iu.test(p.text||'');}
function days(rows){const map=new Map();for(const r of rows){if(!r.parts.some(practicePart))continue;const a=map.get(r.date)||[];a.push(r);map.set(r.date,a)}return map;}
function ranges(rows,parse){const a=rows.map(r=>parse(r.time)).filter(Boolean).sort((a,b)=>a.start-b.start);return a.length?{start:a[0].start,end:Math.max(...a.map(r=>r.end))}:null;}
root.RitmPracticeLife={practicePart,days,ranges};
})(globalThis);
