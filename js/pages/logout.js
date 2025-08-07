import { apiFetch } from "../api/api.js";
import { getApiUrl } from "../api/api_helper.js";
import { clearStores, getUnsyncedSales } from "../db/db.js";
import { CONFIG } from "../../config/api_config.js";
import { STORE } from "../../config/db_config.js";
import { clearCacheStorage } from "../db/cache.js";

import { showToast } from "../components/toast.js";
import { loadToast } from "../components/toast_loader.js";
loadToast(); // Initialize toast container

const logoutBtn = document.getElementById("logoutButton");
const errorMsg = document.getElementById("errorMessage");
const spinner = document.getElementById("spinner");

logoutBtn.addEventListener("click", async () => {
  logoutBtn.disabled = true;
  errorMsg.style.display = "none";
  spinner.classList.remove("hidden");

  const session_id = localStorage.getItem("session_id");
  if (!session_id) {
    // Display toast if no session ID is found
    showToast("No Session ID Cache.", "warn");
    window.location.href = "/"; // Redirect to login page if no session ID
    return; // Exit the function early to avoid further code execution
  }

  const unsyncedSales = await getUnsyncedSales();
  if (unsyncedSales.length > 0) {
    console.log("Unsynced sales found, consider syncing before logout.");
    showToast(
      "You have unsynced sales. Please sync before logging out.",
      "warn"
    );
    // Redirect after a short delay
    setTimeout(() => {
      window.location.href = "/home.html"; // Redirect to home page
    }, 2000);
    return;
  }

  try {
    const url = await getApiUrl(CONFIG.ENDPOINTS.SESSION_CLOSE, true, {
      queryParams: { session_id: session_id },
    });
    const response = await apiFetch(url, "POST");

    if (response.status === 401) {
      console.log("🔒 Unauthorized - redirecting to login...");
      // ✅ Redirect to login page
      window.location.href = "/";
      return;
    }

    if (response.ok) {
      const allStores = [
        STORE.CUSTOMERS,
        STORE.PRODUCTS,
        STORE.SALES,
        STORE.AUTH,
      ];
      await clearStores(...allStores);

      // Remove items from local storage
      localStorage.clear();
      await clearCacheStorage(); // Clear PWA cache after logout

      // Show a success toast
      showToast("You have been logged out successfully!", "success");

      // Redirect after a short delay
      setTimeout(() => {
        window.location.href = "/";
      }, 2000);
    } else {
      // Show error toast if the logout failed
      showToast(
        `Logout failed, you must be online. ${response.errorMsg}`,
        "error"
      );
    }
  } catch (error) {
    console.error(error);
    errorMsg.style.display = "block"; // Show error message if there was a failure
  } finally {
    logoutBtn.disabled = false;
    spinner.classList.add("hidden"); // Hide the spinner when done
  }
});
