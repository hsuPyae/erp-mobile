import { CONFIG } from "../../config/api_config.js";
import { getApiUrl } from "../api/api_helper.js";
import { apiFetch } from "../api/api.js";
import { openDatabase } from "../db/db.js";
import { STORE } from "../../config/db_config.js";

async function fetchAndStoreCustomers(login, session) {
  if (!navigator.onLine) return;

  try {
    const url = await getApiUrl(CONFIG.ENDPOINTS.CUSTOMER, true, {
      queryParams: { login: login, session: session },
    });
    const response = await apiFetch(url);
    if (!response.ok) return;

    const newCustomers = await response.json();

    const db = await openDatabase();
    const tx = db.transaction([STORE.CUSTOMERS], "readwrite");
    const store = tx.objectStore(STORE.CUSTOMERS);

    for (const customer of newCustomers) {
      store.put(customer);
    }

    await tx.done;
    console.log("Customers updated in IndexedDB.");
  } catch (err) {
    console.error("Sync failed:", err);
  }
}

export { fetchAndStoreCustomers };
