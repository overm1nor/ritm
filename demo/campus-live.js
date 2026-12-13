(()=>{
const root=document.documentElement, ns='http://www.w3.org/2000/svg', windows=window.ritmCampusWindows||[];
const hour=()=>Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Moscow',hour:'2-digit',hourCycle:'h23'}).format(new Date()));
const create=(tag,attrs={})=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el};
const svg=create('svg',{viewBox:'0 0 394 700',preserveAspectRatio:'xMidYMid slice','aria-hidden':'true',class:'campus-live-lights'}),defs=create('defs');svg.append(defs);
const lights=windows.map((poly,i)=>{const clip=create('clipPath',{id:`campus-window-${i}`});clip.append(create('polygon',{points:poly.map(p=>p.join(',')).join(' ')}));defs.append(clip);const img=create('image',{href:'atmosphere/night.jpg',width:394,height:700,preserveAspectRatio:'none','clip-path':`url(#campus-window-${i})`,opacity:0});svg.append(img);return img});
let timer=null,wasOpen=false;
function stop(){if(timer!==null)clearInterval(timer);timer=null;wasOpen=false;svg.remove();lights.forEach(el=>el.setAttribute('opacity',0))}
function tick(){const layer=document.querySelector('.atmosphere-layer.visible');if(document.hidden||root.dataset.atmosphere!=='living-night'||root.hasAttribute('data-solid-wallpaper')||!layer){stop();return}if(svg.parentNode!==layer)layer.append(svg);const h=hour(),open=h>=8&&h<19;if(!open){lights.forEach(el=>el.setAttribute('opacity',0))}else if(!wasOpen){lights.forEach((el,i)=>el.setAttribute('opacity',i%3===0?1:0))}else if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&root.dataset.atmosphereMotion!=='off'){const el=lights[Math.floor(Math.random()*lights.length)];if(el)el.setAttribute('opacity',el.getAttribute('opacity')==='1'?0:1)}wasOpen=open;}
function sync(){if(document.hidden||root.dataset.atmosphere!=='living-night'||root.hasAttribute('data-solid-wallpaper')){stop();return}tick();if(timer===null)timer=setInterval(tick,5000)}
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-atmosphere','data-solid-wallpaper','data-atmosphere-motion']});document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',stop);window.addEventListener('pageshow',sync);sync();
})();
