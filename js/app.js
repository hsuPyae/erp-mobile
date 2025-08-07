import { loadRuntimeConfig } from "../config/api_config.js";

// ✅ Load runtime configuration
console.log("🔄 Loading runtime configuration...");
await loadRuntimeConfig();
console.log("✅ Runtime configuration loaded.");

// ✅ Register Service Worker
if ("serviceWorker" in navigator) {
  if (document.readyState === "complete") {
    registerServiceWorker();
  } else {
    window.addEventListener("load", registerServiceWorker);
  }
} else {
  console.warn("⚠️ Service Workers are not supported in this browser.");
}

async function registerServiceWorker() {
  try {
    const registration = await navigator.serviceWorker.register(
      "/service-worker.js",
      { type: "module" }
    );
    console.log("✅ Service Worker Registered!", registration);

    registration.addEventListener("updatefound", () => {
      console.log("🔄 New Service Worker update found...");
    });

    const swReg = await navigator.serviceWorker.ready;
    console.log("📡 Service Worker Ready:", swReg);
  } catch (error) {
    console.error("❌ Service Worker Registration Failed:", error);
  }
}
