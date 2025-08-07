import { getApiUrl } from "../api/api_helper.js";
import { apiFetch } from "../api/api.js";

import { dbName, dbVersion } from "../db/db_helper.js";
import { getUnsyncedSales, addCustomer } from "../db/db.js";

import { syncSalesData } from "../modules/sync.js";
import { fetchUserInfo } from "../modules/user.js";

import { CONFIG } from "../../config/api_config.js";
import { STORE } from "../../config/db_config.js";

import { showToast } from "../components/toast.js";
import { loadToast } from "../components/toast_loader.js";
loadToast(); // Initialize toast container

document.addEventListener("DOMContentLoaded", async function () {
  const usernameElement = document.getElementById("username");
  const sessionElement = document.getElementById("sessionname");

  // Check if user info is already stored in localStorage
  let user = JSON.parse(localStorage.getItem("user_info"));
  console.log(`User Info from cache ${user.login}`);
  if (user?.login) {
    // Use cached data
    usernameElement.textContent = `Logged in as: ${user.login}`;
    console.log("Using cached user info.");
  } else {
    console.log("No user in cache then redirecting to login page.");
    window.location.href = "/";
  }

  // Get session name from cache
  const session = localStorage.getItem("session_id");
  if (session) {
    sessionElement.textContent = session;
  }

  // === Customer Search Feature ===
  const searchButton = document.getElementById("searchCustomer");
  const customerIdInput = document.getElementById("customerId");
  const errorMessage = document.getElementById("errorMessage");

  customerIdInput.addEventListener("input", function () {
    this.value = this.value.replace(/\D/g, ""); // Allow only numbers
  });

  searchButton.addEventListener("click", async function () {
    const customerId = customerIdInput.value.trim();

    if (customerId.length !== 7) {
      showError("Customer ID must be exactly 7 digits.");
      return;
    }

    let customer = await findCustomerInDB(customerId);

    if (!customer) {
      console.log("Customer not found in DB. Fetching from API...");

      // Fetch customer from API
      const apiCustomer = await checkCustomerFromAPI(customerId);
      console.log("Customer from API" + apiCustomer); // For debugging purposes

      if (apiCustomer && Array.isArray(apiCustomer) && apiCustomer.length > 0) {
        // If the customer is returned as an array, access the first element
        customer = apiCustomer[0];
        // Add to Customer Store
        addCustomer(apiCustomer);
        console.log("Customer query from backend added to Customer Store.");
      }
    }

    if (customer) {
      const customer_name = encodeURIComponent(customer.name || "");

      // Redirect with customer data
      window.location.href = `sales.html?customer_id=${customerId}&user_login=${encodeURIComponent(
        user.login
      )}&customer_name=${customer_name}&personal_mobile=${
        encodeURIComponent(customer.personal_mobile) || ""
      }`;
    } else {
      showError("Customer ID not found.");
    }
  });

  /**
   * Fetch customer from backend API if not found in IndexedDB.
   * @param {string} customerId - Customer ID to search.
   * @returns {Object|null} - Customer object if found, otherwise null.
   */
  async function checkCustomerFromAPI(customerId) {
    try {
      const url = await getApiUrl(CONFIG.ENDPOINTS.CUSTOMER_CHECK, true, {
        pathParams: { customer_id: customerId },
      });
      const response = await apiFetch(url);

      if (response.status === 401) {
        console.log("🔒 Unauthorized - redirecting to login...");
        // ✅ Redirect to login page
        window.location.href = "/";
        return;
      }

      if (response.status === 200) {
        // Assuming the customer data is returned in JSON format
        const customerData = await response.json();

        // Check if the response is an array or object and contains customer data
        if (Array.isArray(customerData) && customerData.length > 0) {
          return customerData; // Return the customer data
        } else {
          console.warn("Customer data is empty or not in the expected format.");
          return null; // Return null if customer data is not found or is invalid
        }
      } else if (response.status === 404) {
        console.warn(`Customer ID ${customerId} not found in the backend.`);
      } else {
        console.error(`Unexpected response status: ${response.status}`);
      }
    } catch (error) {
      console.error("Error fetching customer from API:", error);
    }

    return null; // Return null if something goes wrong or customer is not found
  }

  function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove("hidden");
    setTimeout(() => {
      errorMessage.classList.add("hidden");
    }, 3000);
  }

  async function findCustomerInDB(customerId) {
    return new Promise((resolve) => {
      const name = dbName();
      const version = dbVersion();
      const request = indexedDB.open(name, version);

      request.onsuccess = function (event) {
        const db = event.target.result;
        const transaction = db.transaction([STORE.CUSTOMERS], "readonly");
        const store = transaction.objectStore(STORE.CUSTOMERS);
        const index = store.index("customer_id");
        const query = index.get(customerId);

        query.onsuccess = function () {
          resolve(query.result);
        };

        query.onerror = function () {
          resolve(null);
        };
      };

      request.onerror = function () {
        resolve(null);
      };
    });
  }

  // For sync button
  const syncButton = document.getElementById("syncButton");

  // Function to check and update sync button visibility
  async function updateSyncButton() {
    const unsyncedSales = await getUnsyncedSales();

    if (unsyncedSales.length > 0) {
      syncButton.classList.remove("hidden");
      syncButton.textContent = `🔴 Unsynced Sales: ${unsyncedSales.length}`;
    } else {
      syncButton.classList.add("hidden");
    }
  }

  // Check on page load
  await updateSyncButton();

  // Also check when going back online
  window.addEventListener("online", async () => {
    console.log("Back online, checking for unsynced sales...");
    await updateSyncButton();
  });

  // Handle manual sync on button click
  syncButton.addEventListener("click", async () => {
    console.log("Manual sync triggered...");
    await syncSalesData();
    await updateSyncButton(); // Refresh button visibility after sync
  });

  const checkInBtn = document.getElementById("checkInButton");
  if (checkInBtn) {
    checkInBtn.addEventListener("click", async () => {
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const checkinData = {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              timestamp: new Date().toISOString(),
              login_user: user.login,
            };
            // Save to IndexedDB and/or send to API
            console.log("Check-in data:", checkinData);
          },
          (err) => {
            console.error("Location error:", err.message);
          }
        );
      }
      showToast("Awesome! check-in done.");
    });
  }
});
