const CACHE_NAME = "pwa-cache-v2";

// Pre-cache assets
export async function precache() {
  const cache = await caches.open(CACHE_NAME);
  try {
    const resourcesToCache = [
      "/",
      "/manifest.json",
      "/version.json",
      "/favicon.ico",
      // html
      "/index.html",
      "/home.html",
      "/sales.html",
      "/reports.html",
      "/details.html",
      "/summary.html",
      "/salehistory.html",
      "/logout.html",
      "/profile.html",
      "/settings.html",
      // JavaScript Modules
      //js
      "/js/app.js",
      // api
      "/js/api/api.js",
      "/js/api/api_helper.js",
      // auth
      "/js/auth/auth.js",
      "/js/auth/token.js",
      // components
      "/js/components/tabbar.js",
      "/js/components/toast.js",
      "/js/components/toast_loader.js",
      // db
      "/js/db/db.js",
      "/js/db/db_helper.js",
      "/js/db/cache.js",
      // module
      "/js/modules/customers.js",
      "/js/modules/products.js",
      "/js/modules/user.js",
      "/js/modules/sync.js",
      // pages
      "/js/pages/home.js",
      "/js/pages/logout.js",
      "/js/pages/profile.js",
      "/js/pages/sales.js",
      "/js/pages/settings.js",

      // reports
      "/js/reports/details.js",
      "/js/reports/reports.js",
      "/js/reports/salehistory.js",
      "/js/reports/summary.js",
      // Configuration Files
      "/config/api_config.js",
      "/config/db_config.js",
      // Assets
      "/assets/icon-192.png",
      "/assets/icon-192.png",
      "/assets/icon-512.png",
      "/assets/screenshot-mobile.png",
      "/assets/screenshot-wide.png",
      "/assets/customer-icon.png",
      "/assets/erp.png",
      // CSS
      "/output.css",
    ];
    for (const resource of resourcesToCache) {
      try {
        const response = await fetch(resource);
        if (response.ok) {
          await cache.put(resource, response);
          console.log(
            `✅ Successfully fetch from network and added to cache for: ${resource}`
          );
        } else {
          console.warn(`⚠️ Resource failed to load: ${resource}`);
        }
      } catch (error) {
        console.error(`❌ Error fetching resource: ${resource}`, error);
      }
    }
    console.log("✅ Pre-caching successful");
  } catch (error) {
    console.error("❌ Pre-caching failed:", error);
  }
}

// Fetch assets from cache or network
export async function handleFetch(event) {
  try {
    const url = new URL(event.request.url);

    // ✅ Same-origin only
    if (url.origin === location.origin) {
      const normalizedKey = url.pathname;
      console.log("🔍 Checking cache for:", normalizedKey);

      // ❌ Bypass caching for API, token, and runtime config
      if (
        normalizedKey.startsWith("/api/") ||
        normalizedKey.startsWith("/token") ||
        normalizedKey === "/config/config.json"
      ) {
        console.log("🔄 Bypassing cache for:", normalizedKey);
        return await fetch(event.request); // always fresh
      }

      // ✅ Cache-first for static assets
      const cache = await caches.open(CACHE_NAME);
      const response = await cache.match(normalizedKey);
      if (response) {
        console.log("✅ Serving from cache:", normalizedKey);
        return response;
      } else {
        console.log("🌐 Fetching from network:", event.request.url);
        const networkResponse = await fetch(event.request);
        if (networkResponse.ok) {
          cache.put(normalizedKey, networkResponse.clone());
          console.log("📦 Added to cache:", normalizedKey);
        }
        return networkResponse;
      }
    }

    // 🌐 Cross-origin — network only
    return await fetch(event.request);
  } catch (err) {
    console.error("❌ Fetch failed:", err);
    return new Response("Service Unavailable", { status: 503 });
  }
}

// Clean up old caches
export async function cleanUpOldCaches() {
  const cacheWhitelist = [CACHE_NAME]; // List of the cache names you want to keep
  const cacheNames = await caches.keys(); // Get all cache names

  // Delete caches that are not in the whitelist
  await Promise.all(
    cacheNames.map(async (cacheName) => {
      if (!cacheWhitelist.includes(cacheName)) {
        console.log(`🗑️ Cleaning old cache: ${cacheName}`); // Log the old cache name
        try {
          await caches.delete(cacheName); // Delete the cache
          console.log(`✔️ Cache deleted: ${cacheName}`); // Confirm the deletion
        } catch (error) {
          console.error(`❌ Error deleting cache: ${cacheName}`, error); // Error handling
        }
      }
    })
  );
}

// Clear PWA cache after logout
export async function clearCacheStorage() {
  const success = await caches.delete(CACHE_NAME);
  if (success) {
    console.log(`🧹 Deleted cache: ${CACHE_NAME}`);
  } else {
    console.warn(`⚠️ Cache not found or failed to delete: ${CACHE_NAME}`);
  }
}

export async function getCacheVersion() {
  return CACHE_NAME;
}
