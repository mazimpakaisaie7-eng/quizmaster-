
/* =========================================================
   🇷🇼 QUIZ MASTER RWANDA
   SERVICE WORKER — VERSION 4.7.0

   Compatible with:
   - questions.js VERSION 4.4.0 (existing quiz engine; unchanged)

   Features:
   - Reliable cache management
   - Automatic app updates
   - Network-first HTML pages
   - Network-first JSON data
   - Network-first JavaScript and CSS
   - Offline page fallback
   - Cache-first images, audio and static assets
   - Safe old-cache cleanup
   - Safe handling of external and API requests
   - Protection against caching failed responses
   ========================================================= */

"use strict";

/* =========================================================
   1. CACHE CONFIGURATION
   ========================================================= */

const CACHE_PREFIX = "quizmaster-cache-";
const CACHE_VERSION = "4.7.0";
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;

/* =========================================================
   2. APP FILES TO PRE-CACHE

   Missing files will not prevent installation.
   The optional music file is fetched and cached only when requested,
   avoiding a large audio download during the first app installation.
   ========================================================= */

const APP_SHELL = [
  "./",
  "./index.html",
  "./quizmaster-kigali-hero.webp",
  "./offline.html",

  "./questions.js",
  "./road-signs.js",
  "./ai-tutor.js",
  "./questions.json",
  "./articles.json",
  "./road-signs.json",
  "./road-lessons.json",
  "./road-scenarios/signalised-junction.webp",
  "./road-scenarios/pedestrian-crossing.webp",
  "./road-scenarios/roundabout.webp",
  "./road-scenarios/roadworks.webp",

  "./road-signs/crossroads.svg",
  "./road-signs/t-junction.svg",
  "./road-signs/roundabout.svg",
  "./road-signs/bend-right.svg",
  "./road-signs/double-bend.svg",
  "./road-signs/steep-descent.svg",
  "./road-signs/pedestrians.svg",
  "./road-signs/children.svg",
  "./road-signs/roadworks.svg",
  "./road-signs/traffic-lights.svg",
  "./road-signs/stop.svg",
  "./road-signs/no-entry.svg",
  "./road-signs/no-overtaking.svg",
  "./road-signs/speed-limit-50.svg",
  "./road-signs/no-horn.svg",
  "./road-signs/no-parking.svg",
  "./road-signs/turn-left.svg",
  "./road-signs/turn-right.svg",
  "./road-signs/ahead-only.svg",
  "./road-signs/keep-left.svg",
  "./road-signs/cycle-route.svg",
  "./road-signs/parking.svg",
  "./road-signs/hospital.svg",
  "./road-signs/one-way.svg",
  "./road-signs/motorway.svg",
  "./road-signs/slippery-road.svg",
  "./road-signs/road-narrows.svg",
  "./road-signs/narrow-bridge.svg",
  "./road-signs/uneven-road.svg",
  "./road-signs/speed-hump.svg",
  "./road-signs/dip.svg",
  "./road-signs/falling-rocks.svg",
  "./road-signs/two-way-traffic.svg",
  "./road-signs/traffic-queues.svg",
  "./road-signs/animals.svg",
  "./road-signs/cattle.svg",
  "./road-signs/cycle-crossing.svg",
  "./road-signs/steep-ascent.svg",
  "./road-signs/level-crossing-gate.svg",
  "./road-signs/level-crossing-no-gate.svg",
  "./road-signs/aircraft.svg",
  "./road-signs/crosswind.svg",
  "./road-signs/loose-gravel.svg",
  "./road-signs/pedestrian-zone.svg",
  "./road-signs/no-cyclists.svg",
  "./road-signs/no-pedestrians.svg",
  "./road-signs/no-motorcycles.svg",
  "./road-signs/no-heavy-vehicles.svg",
  "./road-signs/no-buses.svg",
  "./road-signs/no-u-turn.svg",
  "./road-signs/no-left-turn.svg",
  "./road-signs/no-right-turn.svg",
  "./road-signs/maximum-width.svg",
  "./road-signs/maximum-height.svg",
  "./road-signs/maximum-weight.svg",
  "./road-signs/end-no-overtaking.svg",
  "./road-signs/end-speed-limit.svg",
  "./road-signs/pass-right.svg",
  "./road-signs/pass-left.svg",
  "./road-signs/pass-either-side.svg",
  "./road-signs/minimum-speed-30.svg",
  "./road-signs/shared-path.svg",
  "./road-signs/petrol-station.svg",
  "./road-signs/restaurant.svg",
  "./road-signs/toilets.svg",
  "./road-signs/bus-stop.svg",
  "./road-signs/taxi-rank.svg",
  "./road-signs/airport.svg",
  "./road-signs/first-aid.svg",
  "./road-signs/telephone.svg",
  "./road-signs/rest-area.svg",
  "./road-signs/end-motorway.svg",
  "./road-signs/route-direction.svg",
  "./road-signs/pedestrian-crossing.svg",
  "./road-signs/solid-centre-line.svg",
  "./road-signs/broken-centre-line.svg",
  "./road-signs/double-solid-line.svg",
  "./road-signs/stop-line.svg",
  "./road-signs/give-way-lines.svg",
  "./road-signs/zebra-crossing.svg",
  "./road-signs/yellow-box-junction.svg",
  "./road-signs/red-light.svg",
  "./road-signs/amber-light.svg",
  "./road-signs/green-light.svg",
  "./road-signs/flashing-amber.svg",
  "./road-signs/merge-left.svg",
  "./road-signs/merge-right.svg",
  "./road-signs/tunnel-ahead.svg",
  "./road-signs/end-dual-carriageway.svg",
  "./road-signs/school-zone.svg",
  "./road-signs/traffic-from-side-road.svg",
  "./road-signs/no-stopping.svg",
  "./road-signs/maximum-speed-30.svg",
  "./road-signs/maximum-speed-80.svg",
  "./road-signs/no-vehicles.svg",
  "./road-signs/straight-or-left.svg",
  "./road-signs/straight-or-right.svg",
  "./road-signs/tourist-information.svg",
  "./road-signs/emergency-telephone.svg",
  "./road-signs/quayside.svg",
  "./pi-auth.js",
  "./questions.json",

  "./articles.html",
  "./articles.json",
  "./learning-library.html",
  "./editorial-policy.html",
  "./learning/traffic-road-safety-basics.html",
  "./learning/traffic-pedestrian-safety.html",
  "./learning/traffic-seatbelts-helmets.html",
  "./learning/traffic-distraction-speed.html",
  "./learning/traffic-signs-road-markings.html",
  "./learning/general-scientific-method.html",
  "./learning/general-water-cycle.html",
  "./learning/general-biodiversity-ecosystems.html",
  "./learning/general-geography-maps.html",
  "./learning/general-media-information-literacy.html",
  "./learning/general-climate-weather.html",
  "./learning/traffic-safe-speed-and-following-distance.html",
  "./learning/traffic-blind-spots-and-mirrors.html",
  "./learning/traffic-rain-night-driving.html",
  "./learning/traffic-fatigue-and-focus.html",
  "./learning/general-energy-electricity.html",
  "./learning/general-digital-safety-and-privacy.html",
  "./learning/general-critical-thinking-evidence.html",
  "./learning/general-climate-adaptation.html",
  "./learning/general-water-health-and-conservation.html",
  "./learning/general-rwanda-geography-landscape.html",
  "./learning/general-money-and-budgeting-basics.html",
  "./learning/rwanda-road-law-2026-learning-guide.html",
  "./learning/reading-road-signs-and-markings.html",
  "./learning/safe-pedestrian-crossing.html",
  "./learning/motorcycle-passenger-safety.html",
  "./learning/safe-driving-in-rain.html",
  "./learning/first-response-road-emergency.html",
  "./learning/learning-with-active-recall.html",
  "./learning/digital-information-literacy.html",
  "./learning/water-sanitation-and-health.html",
  "./learning/climate-change-and-local-actions.html",
  "./learning/basic-financial-literacy-budgeting.html",
  "./learning/environmental-waste-management.html",
  "./learning/basic-science-evidence-and-experiments.html",
  "./learning/communication-and-critical-thinking.html",

  "./about.html",
  "./contact.html",
  "./privacy-policy.html",
  "./terms.html",

  "./manifest.webmanifest",

  "./icon-192-4.png",
  "./icon-512-3.png",
  "./priority-road.svg",
  "./give-way.svg",
  "./stop.svg",

  "./robots.txt",
  "./sitemap.xml",
  "./ads.txt"
];

/* =========================================================
   3. HELPER FUNCTIONS
   ========================================================= */

function getAppURL(path) {
  return new URL(path, self.registration.scope).href;
}

function isCacheableResponse(response) {
  return Boolean(
    response &&
    response.ok &&
    response.type === "basic"
  );
}

async function saveToCache(cache, request, response) {
  if (!isCacheableResponse(response)) {
    return;
  }

  try {
    await cache.put(request, response.clone());
  } catch (error) {
    console.warn(
      "[Quiz Master] Cache save failed:",
      request.url || request,
      error
    );
  }
}

function isInsideAppScope(url) {
  return url.href.startsWith(self.registration.scope);
}

function isApiRequest(url) {
  const apiURL = new URL("api/", self.registration.scope);

  return (
    url.pathname === apiURL.pathname.replace(/\/$/, "") ||
    url.pathname.startsWith(apiURL.pathname)
  );
}

/* =========================================================
   4. INSTALL

   Pre-cache essential app files.
   Missing files do not block installation.
   ========================================================= */

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      await Promise.allSettled(
        APP_SHELL.map(async (file) => {
          const url = getAppURL(file);

          try {
            const response = await fetch(url, {
              cache: "reload"
            });

            if (isCacheableResponse(response)) {
              await cache.put(url, response);
            } else {
              console.warn(
                "[Quiz Master] File not cached:",
                file,
                response.status
              );
            }
          } catch (error) {
            console.warn(
              "[Quiz Master] Could not cache:",
              file,
              error
            );
          }
        })
      );

      console.log(
        "[Quiz Master] Service Worker installed:",
        CACHE_VERSION
      );

      await self.skipWaiting();
    })()
  );
});

/* =========================================================
   5. ACTIVATE

   Delete only old Quiz Master caches.
   Do not delete unrelated website caches.
   ========================================================= */

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();

      await Promise.all(
        cacheNames.map(async (name) => {
          if (
            name.startsWith(CACHE_PREFIX) &&
            name !== CACHE_NAME
          ) {
            await caches.delete(name);

            console.log(
              "[Quiz Master] Deleted old cache:",
              name
            );
          }
        })
      );

      await self.clients.claim();

      console.log(
        "[Quiz Master] Service Worker activated:",
        CACHE_VERSION
      );
    })()
  );
});

/* =========================================================
   6. NETWORK-FIRST STRATEGY

   Used for:
   - HTML
   - JSON
   - JavaScript
   - CSS

   Online: fetch the latest server response.
   Offline: use the cached response when available.
   ========================================================= */

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME);

  try {
    const response = await fetch(request);

    if (response.ok) {
      await saveToCache(cache, request, response);
      return response;
    }

    // Use cached content for temporary server errors.
    if (response.status >= 500) {
      const cachedResponse = await cache.match(request);

      if (cachedResponse) {
        return cachedResponse;
      }
    }

    // Preserve real responses such as 404.
    return response;

  } catch (error) {
    const cachedResponse = await cache.match(request);

    if (cachedResponse) {
      return cachedResponse;
    }

    throw error;
  }
}

/* =========================================================
   7. CACHE-FIRST STRATEGY

   Used for:
   - Images
   - Audio
   - Fonts
   - Other static assets

   Existing cached files are returned immediately.
   New files are fetched and cached.
   ========================================================= */

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);

  const cachedResponse = await cache.match(request);

  if (cachedResponse) {
    return cachedResponse;
  }

  const networkResponse = await fetch(request);

  if (isCacheableResponse(networkResponse)) {
    await saveToCache(cache, request, networkResponse);
  }

  return networkResponse;
}

/* =========================================================
   8. OFFLINE FALLBACK
   ========================================================= */

async function offlineFallback() {
  const cache = await caches.open(CACHE_NAME);

  const offlineURL = getAppURL("./offline.html");

  const offlinePage = await cache.match(offlineURL);

  if (offlinePage) {
    return offlinePage;
  }

  return new Response(
    `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <meta name="robots" content="noindex, nofollow">
      <meta name="theme-color" content="#08172b">
      <title>Quiz Master - Offline</title>
      <style>
        body {
          margin: 0;
          min-height: 100vh;
          display: grid;
          place-items: center;
          background: #071426;
          color: white;
          font-family: Arial, sans-serif;
          text-align: center;
        }

        main {
          max-width: 420px;
          padding: 30px;
        }

        button {
          min-height: 44px;
          padding: 12px 22px;
          border: 0;
          border-radius: 8px;
          background: #2563eb;
          color: white;
          font-size: 16px;
          cursor: pointer;
        }
      </style>
    </head>
    <body>
      <main>
        <h1>Quiz Master Rwanda 🇷🇼</h1>
        <h2>You are offline</h2>
        <p>Please check your internet connection and try again.</p>
        <button onclick="location.reload()">Try Again</button>
      </main>
    </body>
    </html>`,
    {
      status: 503,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store"
      }
    }
  );
}

/* =========================================================
   9. FETCH HANDLER
   ========================================================= */

self.addEventListener("fetch", (event) => {
  const request = event.request;

  // Only handle GET requests.
  if (request.method !== "GET") {
    return;
  }

  // Do not interfere with partial audio/video requests.
  if (request.headers.has("range")) {
    return;
  }

  const url = new URL(request.url);

  // Ignore requests from other websites.
  if (url.origin !== self.location.origin) {
    return;
  }

  // Handle only files inside this app's scope.
  if (!isInsideAppScope(url)) {
    return;
  }

  // Leave API requests to the normal network handling.
  if (isApiRequest(url)) {
    return;
  }

  /* -------------------------------------------------------
     HTML PAGE NAVIGATION — NETWORK FIRST
     ------------------------------------------------------- */

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return await networkFirst(request);
        } catch (error) {
          console.warn(
            "[Quiz Master] Navigation offline:",
            request.url
          );

          return offlineFallback();
        }
      })()
    );

    return;
  }

  /* -------------------------------------------------------
     IMPORTANT JSON DATA — NETWORK FIRST
     ------------------------------------------------------- */

  const fileName = url.pathname
    .split("/")
    .pop()
    .toLowerCase();

  const importantFiles = [
    "questions.json",
    "articles.json",
    "road-signs.json",
    "road-lessons.json"
  ];

  if (importantFiles.includes(fileName)) {
    event.respondWith(
      (async () => {
        try {
          return await networkFirst(request);
        } catch (error) {
          console.warn(
            "[Quiz Master] JSON unavailable:",
            request.url
          );

          return new Response(
            JSON.stringify({
              error: "offline",
              message: "This resource is not available offline."
            }),
            {
              status: 503,
              headers: {
                "Content-Type": "application/json; charset=utf-8",
                "Cache-Control": "no-store"
              }
            }
          );
        }
      })()
    );

    return;
  }

  /* -------------------------------------------------------
     JAVASCRIPT AND CSS — NETWORK FIRST
     ------------------------------------------------------- */

  const isCodeAsset =
    request.destination === "script" ||
    request.destination === "style" ||
    /\.(js|css)$/i.test(url.pathname);

  if (isCodeAsset) {
    event.respondWith(
      (async () => {
        try {
          return await networkFirst(request);
        } catch (error) {
          console.warn(
            "[Quiz Master] Code asset unavailable:",
            request.url
          );

          return new Response(
            "Application code is not available offline.",
            {
              status: 503,
              headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "no-store"
              }
            }
          );
        }
      })()
    );

    return;
  }

  /* -------------------------------------------------------
     OTHER STATIC FILES — CACHE FIRST
     ------------------------------------------------------- */

  event.respondWith(
    (async () => {
      try {
        return await cacheFirst(request);
      } catch (error) {
        console.warn(
          "[Quiz Master] Static resource unavailable:",
          request.url
        );

        return new Response(
          "This resource is currently unavailable.",
          {
            status: 503,
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
              "Cache-Control": "no-store"
            }
          }
        );
      }
    })()
  );
});

/* =========================================================
   10. MANUAL UPDATE MESSAGE
   ========================================================= */

self.addEventListener("message", (event) => {
  if (
    event.data &&
    event.data.type === "SKIP_WAITING"
  ) {
    event.waitUntil(self.skipWaiting());
  }
});

/* =========================================================
   11. SERVICE WORKER READY
   ========================================================= */

console.log(
  "[Quiz Master] Service Worker script loaded:",
  CACHE_VERSION
);
