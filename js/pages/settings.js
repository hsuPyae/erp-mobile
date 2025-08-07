import { dropDatabase } from "../db/db.js";
import { getCacheVersion, clearCacheStorage } from "../db/cache.js";
import { dbVersion } from "../db/db_helper.js";

import { showToast } from "../components/toast.js";
import { loadToast } from "../components/toast_loader.js";
loadToast(); // Initialize toast container

document.addEventListener("DOMContentLoaded", async function () {
  // Handle Reset All Button
  const resetButton = document.getElementById("resetButton");
  resetButton.addEventListener("click", async () => {
    const confirmReset = confirm(
      "Are you sure you want to reset all data? This cannot be undone."
    );
    if (confirmReset) {
      try {
        // Clear local storage, IndexedDB, or whatever data needs to be reset
        localStorage.clear();
        await clearCacheStorage(); // Clear PWA cache

        const result = await dropDatabase();
        console.log(result); // Logs: "Database myD

        showToast("App has been reset to its default state.", "error");
        setTimeout(() => {
          window.location.href = "/";
        }, 2000);
      } catch (err) {
        console.error("Error resetting app data: ", err);
        showToast("Something went wrong. Please try again.", "error");
      }
    }
  });

  // Dynamically update app version (or any other info)
  const appVersion = document.getElementById("appVersion");
  const cachVersion = document.getElementById("cacheVersion");
  const indexDBVersion = document.getElementById("idxDBVersion");

  const appV = await getAppVersion();
  const cacheV = await getCacheVersion();
  const dbV = dbVersion();

  appVersion.textContent = appV;
  cachVersion.textContent = cacheV;
  indexDBVersion.textContent = dbV;

  async function getAppVersion() {
    const res = await fetch("/version.json");
    const { version } = await res.json();
    return version;
  }
});
