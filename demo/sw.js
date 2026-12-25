const CACHE = "ritm-web-demo-v12-features";
const ASSETS = [
  "./ui/interface-polish.css?v=ui-11",
  "./",
  "./index.html",
  "./ui/refined62.js",
  "./journal/profiles.css",
  "./appearance/space.css",
  "./appearance/campus-windows.js",
  "./appearance/racing.css",
  "./ritmik/companion-core.js",
  "./ritmik/designer.css",
  "./schedule/exam-core.js",
  "./appearance/dynamic-icon-core.js",
  "./typography.css",
  "./home/dashboard-core.js",
  "./appearance/appearance.css",
  "./ui/modern-controls.css",
  "./icon-192.png",
  "./appearance/icon-studio.js",
  "./home/living.js",
  "./appearance/personal.js",
  "./schedule/exam.js",
  "./ui/mobile.css",
  "./ritmik/companion.css",
  "./journal/marks.css",
  "./ui/clean.js",
  "./ui/v2.css",
  "./journal/app.js",
  "./ritmik/studio.js",
  "./appearance/icon-studio.css",
  "./schedule/schedule-first.js?v=beta-fixes-9",
  "./appearance/campus-live.js",
  "./manifest.webmanifest",
  "./home/fluid.js",
  "./schedule/schedule.js?v=web-fix-6",
  "./schedule/practice-life.css",
  "./ui/mobile.js",
  "./appearance/redline.css",
  "./ui/native-features.js",
  "./appearance/vice.css",
  "./ui/flow.js",
  "./schedule/intelligence.css?v=6",
  "./home/overview.css",
  "./ui/refined.js",
  "./appearance/winter.css",
  "./ritmik/fashion.js",
  "./schedule/separated.css",
  "./ui/styles.css",
  "./ui/welcome.css",
  "./icon-512.png",
  "./ui/dock-core.js",
  "./appearance/atmosphere.css?v=desktop-10",
  "./appearance/atmosphere.js?v=desktop-10",
  "./schedule/practice-life-core.js",
  "./appearance/pixel-live.js",
  "./schedule/group-status.js",
  "./ui/splash.js",
  "./ui/next-level.js",
  "./schedule/practice-mode-core.js",
  "./appearance/identity.css",
  "./home/fluid-core.js",
  "./schedule/timeline.js",
  "./journal/grade-mode.js",
  "./home/living-core.js",
  "./schedule/separated-core.js",
  "./ui/header.css",
  "./ui/settings.css",
  "./data/scenario-picker.js",
  "./schedule/group-picker.js",
  "./ui/settings.js",
  "./ritmik/studio.css",
  "./ui/stability.css",
  "./appearance/launcher-gallery.js",
  "./ui/typography.js?v=beta-fixes-9",
  "./ui/polish.css",
  "./appearance/pixel-live.css",
  "./ritmik/mascot-core.js",
  "./schedule/compact-schedule.js",
  "./ui/next-experience.css",
  "./ui/clean.css",
  "./home/fluid.css",
  "./ui/polish.js",
  "./ui/splash.css",
  "./schedule/practice.js",
  "./appearance/air.js",
  "./appearance/appearance-init.js",
  "./ui/flow.css",
  "./ui/modern-controls.js",
  "./home/dashboard.css",
  "./ui/next-experience.js",
  "./appearance/personal.css",
  "./appearance/space.js",
  "./ui/header.js",
  "./appearance/identity.js",
  "./ui/v2.js",
  "./ui/refined.css",
  "./ui/fresh-buttons.css",
  "./schedule/schedule.css",
  "./schedule/timeline-core.js",
  "./ui/motion.css",
  "./ui/fresh-buttons.js",
  "./appearance/winter.js?v=web-fix-6",
  "./appearance/air.css",
  "./ui/stability.js",
  "./ui/refined70.js",
  "./schedule/timeline.css",
  "./home/dashboard.js",
  "./schedule/practice-life.js",
  "./home/smart.css",
  "./ui/next-level.css",
  "./ui/refined62.css",
  "./appearance/theme.css",
  "./appearance/campus-live.css",
  "./ui/motion.js",
  "./ritmik/companion.js",
  "./schedule/compact-schedule.css",
  "./home/overview.js",
  "./schedule/exam.css",
  "./appearance/vice.js",
  "./home/living.css",
  "./appearance/launcher-gallery.css",
  "./schedule/practice-prompt.js",
  "./home/overview-core.js",
  "./ui/refined70.css",
  "./schedule/schedule-first.css?v=desktop-10",
  "./schedule/intelligence.js?v=6",
  "./data/sample-data.js",
  "./ritmik/designer.js",
  "./appearance/solid-wallpaper.js",
  "./ui/dock.js",
  "./ui/dock.css",
  "./night.jpg",
  "./winter.jpg",
  "./morning.jpg",
  "./pixel-day.jpg",
  "./pixel-sunset.jpg",
  "./holiday.jpg",
  "./pixel-holiday.jpg",
  "./living-night.jpg",
  "./day.jpg",
  "./autumn.jpg",
  "./evening.jpg",
  "./ritmik-status/weekend.png",
  "./ritmik-status/remote.png",
  "./ritmik-status/study.png",
  "./ritmik-status/session.png",
  "./ritmik-status/work.png",
  "./ritmik-status/cancelled.png",
  "./ritmik-status/holiday.png",
  "./launcher-icons/2.png",
  "./launcher-icons/11.png",
  "./launcher-icons/1.png",
  "./launcher-icons/5.png",
  "./launcher-icons/4.png",
  "./launcher-icons/10.png",
  "./launcher-icons/9.png",
  "./launcher-icons/12.png",
  "./launcher-icons/7.png",
  "./launcher-icons/6.png",
  "./launcher-icons/original.png",
  "./launcher-icons/3.png",
  "./launcher-icons/8.png",
  "./fonts/tektur/regular.ttf",
  "./fonts/pixelifysans/regular.ttf",
  "./fonts/balsamiqsans/regular.ttf",
  "./fonts/russoone/regular.ttf",
  "./fonts/comfortaa/regular.ttf",
  "./fonts/oswald/regular.ttf",
  "./fonts/lobster/regular.ttf",
  "./fonts/playfairdisplay/regular.ttf",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.add("./index.html");
      await Promise.allSettled(
        ASSETS.filter((path) => path !== "./index.html").map((path) =>
          cache.add(path),
        ),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("ritm-web-demo-") && key !== CACHE)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (
    request.method !== "GET" ||
    new URL(request.url).origin !== self.location.origin
  )
    return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (response.ok)
          await cache.put(request, response.clone()).catch(() => {});
        return response;
      } catch (error) {
        const cached = await cache.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") {
          const fallback = await cache.match("./index.html");
          if (fallback) return fallback;
        }
        throw error;
      }
    })(),
  );
});
