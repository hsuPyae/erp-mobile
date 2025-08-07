import { getApiUrl } from "../api/api_helper.js";
import { CONFIG } from "../../config/api_config.js";
import { apiFetch } from "../api/api.js";
import { openDatabase } from "../db/db.js";
import { STORE } from "../../config/db_config.js";

async function fetchAndStoreProducts(login, session) {
  if (!navigator.onLine) {
    console.log("Offline mode: Using existing IndexedDB data.");
    return;
  }

  try {
    const url = await getApiUrl(CONFIG.ENDPOINTS.PRODUCT, true, {
      queryParams: { login: login, session: session },
    });
    const response = await apiFetch(url);
    if (response.ok) {
      const products = await response.json();

      const db = await openDatabase();
      const tx = db.transaction([STORE.PRODUCTS], "readwrite");
      const store = tx.objectStore(STORE.PRODUCTS);

      // Clear existing data
      await store.clear();

      // Store new product data
      products.forEach((product) => store.put(product));

      await tx.done;
      console.log("Products updated in IndexedDB.");
    } else {
      const errorData = await response.json();
      console.error("Error fetching products:", response.status, errorData);
    }
  } catch (error) {
    console.error("Failed to fetch products:", error);
  }
}

export { fetchAndStoreProducts };
