/*
 * Meritly service worker: caches the app shell so the app opens offline.
 * - Hashed build assets and icons: cache-first (their URLs change when content changes).
 * - Page navigations: network-first, falling back to the cached page, then /offline.
 * Bump VERSION to discard old caches.
 */
const VERSION = "v2";
const STATIC_CACHE = `meritly-static-${VERSION}`;
const PAGE_CACHE = `meritly-pages-${VERSION}`;
const OFFLINE_URL = "/offline";

// Pages that belong to the signed-in shell and may be kept for offline use.
const SHELL_PAGES = ["/home", "/library", "/search", "/notes", "/progress", "/notifications", "/read"];
// The PDF reader, needed to open downloaded chapters offline.
const READER_ASSETS = [
  "/pdfjs/pdf.min.mjs",
  "/pdfjs/pdf.worker.min.mjs",
  "/pdfjs/wasm/openjpeg.wasm",
  "/pdfjs/wasm/jbig2.wasm",
  "/pdfjs/wasm/qcms_bg.wasm",
];

/** Caches a page plus the build assets its HTML references. */
async function cachePage(url, cacheName) {
  const response = await fetch(url, { credentials: "same-origin" });
  // A redirect means we are signed out: never store that under a shell URL.
  if (!response.ok || response.redirected) return;
  const html = await response.clone().text();
  await (await caches.open(cacheName)).put(url, response);

  const assets = new Set(html.match(/\/_next\/static\/[^"'\\\s)<>]+/g) ?? []);
  const staticCache = await caches.open(STATIC_CACHE);
  await Promise.allSettled(
    [...assets].map(async (asset) => {
      if (!(await staticCache.match(asset))) await staticCache.add(asset);
    }),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      await cachePage(OFFLINE_URL, STATIC_CACHE);
      const cache = await caches.open(STATIC_CACHE);
      await cache.addAll([
        "/manifest.webmanifest",
        "/icons/icon-192.png",
        "/icons/icon-512.png",
        ...READER_ASSETS,
      ]);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [STATIC_CACHE, PAGE_CACHE];
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith("meritly-") && !keep.includes(name))
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "CACHE_SHELL") {
    event.waitUntil(
      Promise.allSettled(SHELL_PAGES.map((url) => cachePage(url, PAGE_CACHE))),
    );
  }
  // Sent on sign-out so the next user cannot see the previous user's pages.
  if (event.data?.type === "CLEAR_PAGES") {
    event.waitUntil(caches.delete(PAGE_CACHE));
  }
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(STATIC_CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

async function networkFirstPage(request) {
  const { pathname } = new URL(request.url);
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected && SHELL_PAGES.includes(pathname)) {
      const cache = await caches.open(PAGE_CACHE);
      await cache.put(pathname, response.clone());
    }
    return response;
  } catch {
    // "/" and the start URL both resolve to home when offline.
    const key = pathname === "/" ? "/home" : pathname;
    return (
      (await caches.match(key)) ??
      (await caches.match(OFFLINE_URL)) ??
      Response.error()
    );
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // Auth and API traffic always goes to the network.
  if (url.pathname.startsWith("/auth/") || url.pathname.startsWith("/api/")) return;

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/pdfjs/")) {
    event.respondWith(cacheFirst(request));
  } else if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
  }
});
