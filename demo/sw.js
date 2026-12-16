const CACHE="ritm-web-demo-v11-profile-polish";
const ASSETS=["./interface-polish.css?v=ui-11","./","./index.html","./refined62.js","./profiles.css","./space.css","./campus-windows.js","./racing.css","./companion-core.js","./designer.css","./exam-core.js","./dynamic-icon-core.js","./typography.css","./dashboard-core.js","./appearance.css","./modern-controls.css","./icon-192.png","./icon-studio.js","./living.js","./personal.js","./exam.js","./mobile.css","./companion.css","./marks.css","./clean.js","./v2.css","./app.js","./studio.js","./icon-studio.css","./schedule-first.js?v=beta-fixes-9","./campus-live.js","./manifest.webmanifest","./fluid.js","./schedule.js?v=web-fix-6","./practice-life.css","./mobile.js","./redline.css","./native-features.js","./vice.css","./flow.js","./intelligence.css","./home71.css","./refined.js","./winter.css","./fashion.js","./separated.css","./styles.css","./welcome.css","./icon-512.png","./dock-core.js","./atmosphere.css?v=desktop-10","./atmosphere.js?v=desktop-10","./practice-life-core.js","./welcome-core.js","./pixel-live.js","./group-status.js","./splash74.js","./next-level.js","./practice-mode-core.js","./identity.css","./fluid-core.js","./timeline.js","./grade-mode.js","./living-core.js","./separated-core.js","./header721.css","./settings73.css","./demo-controls.js","./group-picker.js","./settings73.js","./studio.css","./stability.css","./launcher-gallery.js","./typography.js?v=beta-fixes-9","./polish.css","./pixel-live.css","./mascot-core.js","./compact-schedule.js","./next-experience.css","./clean.css","./fluid.css","./polish.js","./splash74.css","./practice.js","./air.js","./appearance-init.js","./flow.css","./modern-controls.js","./dashboard.css","./next-experience.js","./personal.css","./space.js","./header721.js","./identity.js","./v2.js","./refined.css","./fresh-buttons.css","./schedule.css","./timeline-core.js","./smooth78.css","./fresh-buttons.js","./winter.js?v=web-fix-6","./air.css","./stability.js","./refined70.js","./timeline.css","./dashboard.js","./practice-life.js","./smart.css","./next-level.css","./refined62.css","./theme.css","./campus-live.css","./smooth78.js","./companion.js","./compact-schedule.css","./home71.js","./exam.css","./vice.js","./living.css","./launcher-gallery.css","./practice-prompt.js","./home71-core.js","./refined70.css","./schedule-first.css?v=desktop-10","./intelligence.js","./welcome.js","./designer.js","./solid-wallpaper.js","./dock.js","./dock.css","./night.jpg","./winter.jpg","./morning.jpg","./pixel-day.jpg","./pixel-sunset.jpg","./holiday.jpg","./pixel-holiday.jpg","./living-night.jpg","./day.jpg","./autumn.jpg","./evening.jpg","./ritmik-status/weekend.png","./ritmik-status/remote.png","./ritmik-status/study.png","./ritmik-status/session.png","./ritmik-status/work.png","./ritmik-status/cancelled.png","./ritmik-status/holiday.png","./launcher-icons/2.png","./launcher-icons/11.png","./launcher-icons/1.png","./launcher-icons/5.png","./launcher-icons/4.png","./launcher-icons/10.png","./launcher-icons/9.png","./launcher-icons/12.png","./launcher-icons/7.png","./launcher-icons/6.png","./launcher-icons/original.png","./launcher-icons/3.png","./launcher-icons/8.png","./fonts/tektur/regular.ttf","./fonts/pixelifysans/regular.ttf","./fonts/balsamiqsans/regular.ttf","./fonts/russoone/regular.ttf","./fonts/comfortaa/regular.ttf","./fonts/oswald/regular.ttf","./fonts/lobster/regular.ttf","./fonts/playfairdisplay/regular.ttf"];
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.add("./index.html");
 await Promise.allSettled(ASSETS.filter(path=>path!=="./index.html").map(path=>cache.add(path)));
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith("ritm-web-demo-")&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET"||new URL(request.url).origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(request);
   if(response.ok)await cache.put(request,response.clone()).catch(()=>{});
   return response;
  }catch(error){
   const cached=await cache.match(request);
   if(cached)return cached;
   if(request.mode==="navigate"){
    const fallback=await cache.match("./index.html");
    if(fallback)return fallback;
   }
   throw error;
  }
 })());
});
