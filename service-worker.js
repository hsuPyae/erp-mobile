import { precache, handleFetch, cleanUpOldCaches } from "./js/db/cache.js";
import { syncSalesData } from "./js/modules/sync.js";

self.addEventListener("install", (event) => {
  console.log("📦 Installing new service worker...");
  self.skipWaiting(); // 👉 Force immediate activation
  event.waitUntil(precache());
});

// Fetch event: Serve assets from cache first, then try network
self.addEventListener("fetch", (event) => {
  event.respondWith(handleFetch(event));
});

// Background sync for sales data when back online
self.addEventListener("sync", (event) => {
  if (event.tag === "sales-sync") {
    event.waitUntil(syncSalesData());
  }
});

self.addEventListener("activate", (event) => {
  console.log("🚀 Activating new service worker...");
  event.waitUntil(cleanUpOldCaches().then(() => self.clients.claim())); // 👉 Take control of clients
});
