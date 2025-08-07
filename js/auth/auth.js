import { fetchAndStoreProducts } from "../modules/products.js";
import { fetchAndStoreCustomers } from "../modules/customers.js";
import { fetchUserInfo } from "../modules/user.js";

import { CONFIG, setToken, removeToken } from "../../config/api_config.js";
import { KEY } from "../../config/db_config.js";

import { getApiUrl } from "../api/api_helper.js";
import { apiAuth, apiFetch } from "../api/api.js";

import { saveToken } from "./token.js";

import { showToast } from "../components/toast.js";
import { loadToast } from "../components/toast_loader.js";

loadToast(); // Initialize toast container

// Utility: Sleep helper
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 🚀 Main logic starts after full page load
window.addEventListener("load", () => {
  console.log("✅ Window fully loaded — starting login handler setup.");

  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const username = document.getElementById("username").value;
      const password = document.getElementById("password").value;

      try {
        console.log("Auth call to APISix ...");
        let url = await getApiUrl(CONFIG.ENDPOINTS.AUTH, true);
        let response = await apiAuth(username, password, url);
        console.log("Auth APISix Response status:", response.status);

        if (response.ok) {
          let data = await response.json();
          setToken(data.access_token);
          // Call to APISix to set the token in cookie
          url = await getApiUrl(CONFIG.ENDPOINTS.CK, true);
          response = await apiFetch(url, "POST");
          console.log("Auth APISix CK Response status:", response.status);

          if (response.ok) {
            // Remove authN token from localStorage after setting it in cookie via APISix
            removeToken();
          } else {
            console.error("❌ Failed to set token in cookie.");
            alert("Failed to set token in cookie. Please try again later.");
            window.location.href = "/";
          }

          console.log("AuthZ call to OdooAPI");
          url = await getApiUrl(CONFIG.ENDPOINTS.AUTHZ, true);
          console.log("Authz URL: ", url);
          response = await apiAuth(username, password, url);
          console.log("AuthZ Response status:", response.status);

          if (response.ok) {
            url = await getApiUrl(CONFIG.ENDPOINTS.SESSION, true, {
              pathParams: { sale_user_id: username },
            });

            console.log("Session URL**: ", url);
            const session = await apiFetch(url);

            if (session.ok) {
              const session_data = await session.json();
              console.log(session_data.name);
              localStorage.setItem("session_id", session_data.name);

              const user = await fetchUserInfo(username);
              localStorage.setItem("user_info", JSON.stringify(user));

              // Show loading message
              document.body.innerHTML = "<h2>Loading data...</h2>";

              await Promise.all([
                fetchAndStoreProducts(username, session_data.name),
                fetchAndStoreCustomers(username, session_data.name),
              ]);

              console.log("✅ Data successfully loaded into IndexedDB.");

              window.location.href = "home.html";
            } else {
              alert(
                `Session not found for user: ${username}, you can't make any sale transaction.`
              );
              window.location.href = "/";
            }
          } else {
            showToast("Invalid user name or password.", "error");
          }
        } else {
          showToast("Invalid user name or password.", "error");
        }
      } catch (err) {
        console.error("❌ Error with login request:", err);
      }
    });
  }
});
