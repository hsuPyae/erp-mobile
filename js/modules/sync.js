import { CONFIG } from "../../config/api_config.js";

import { openDatabase, getUnsyncedSales, markSaleAsSynced } from "../db/db.js";
import { getApiUrl } from "../api/api_helper.js";
import { KEY } from "../../config/db_config.js";
import { getConfig } from "../db/db.js";

// Sync sales data with the backend
async function syncSalesData() {
  console.log("Sync process started...");
  const db = await openDatabase();
  const unsyncedSales = await getUnsyncedSales();

  if (unsyncedSales.length > 0) {
    try {
      for (const sale of unsyncedSales) {
        const url = await getApiUrl(CONFIG.ENDPOINTS.SALES,true);
        console.log("Payload: ", JSON.stringify(sale));
        const response = await fetch(url, {
          method: "POST",
          credentials: "include",
          headers: {
            ...(await getConfig(KEY.HEADERS)),
            "Content-Type": "application/json",
          },
          body: JSON.stringify(sale),
        });

        if (response.status === 401) {
          console.log("🔒 Unauthorized - redirecting to login...");
          window.location.href = "/";
          return;
        }

        if (response.ok) {
          await markSaleAsSynced(sale.id);
        } else {
          console.error(`Failed to sync sale with ID: ${sale.id}`);

          // ✅ Ensure background sync is re-registered on failure
          if ("serviceWorker" in navigator && "SyncManager" in window) {
            navigator.serviceWorker.ready.then((swReg) => {
              swReg.sync.register("sales-sync").catch(console.error);
            });
          }
        }
      }
    } catch (error) {
      console.error("Error during sales sync:", error);
    }
  }
}

export { syncSalesData };
