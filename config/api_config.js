import { getConfig, addConfig } from "../js/db/db.js";
import { KEY } from "../config/db_config.js";

const CONFIG = {
  ENDPOINTS: {
    CK: "/token/ck", // Fake endpoint set the AuthN Token to the cookie
    AUTH: "/token",
    AUTHZ: "/token/authz/odoo/ck",
    SESSION: "/api/v1/erp_mobile/session/${sale_user_id}",
    SESSION_CLOSE: "/api/v1/erp_mobile/session/close",
    PRODUCT: "/api/v1/erp_mobile/products",
    CUSTOMER: "/api/v1/erp_mobile/customers",
    CUSTOMER_CHECK: "/api/v1/erp_mobile/customer/check/${customer_id}",
    USER: "/api/v1/erp_mobile/user/${sale_user_id}",
    SALES: "/api/v1/erp_mobile/sales",
  },
};

/**
 * Load and store config.json values into localStorage.
 */

async function loadRuntimeConfig() {
  try {
    const response = await fetch("/config/config.json");

    const runtime = await response.json();

    await addConfig(KEY.API_HOST, runtime.API_HOST);
    await addConfig(KEY.HEADERS, runtime.HEADERS);
    await addConfig(KEY.AUTH_PARAMS, runtime.AUTH_PARAMS);

    console.log("✅ Runtime config loaded into IndexedDB.");
  } catch (err) {
    console.warn("⚠️ Failed to load runtime config. Fallback may apply.", err);
  }
}

/**
 * Set the Authorization token dynamically into cached HEADERS in IndexedDB.
 * @param {string} token
 */
async function setToken(token) {
  try {
    const headers = (await getConfig(KEY.HEADERS)) || {};
    headers["Authorization"] = `Bearer ${token}`;

    await addConfig(KEY.HEADERS, headers);
    console.log("✅ Token updated in cached HEADERS.");
  } catch (err) {
    console.error("❌ Failed to update token in config:", err);
  }
}

/**
 * Remove the Authorization token from cached HEADERS in IndexedDB.
 */
async function removeToken() {
  try {
    const headers = (await getConfig(KEY.HEADERS)) || {};

    if ("Authorization" in headers) {
      delete headers["Authorization"];
      console.log("✅ Authorization token removed from cached HEADERS.");
    } else {
      console.log("⚠️ No Authorization token found in cached HEADERS.");
    }

    await addConfig(KEY.HEADERS, headers);
  } catch (err) {
    console.error("❌ Failed to remove token from config:", err);
  }
}

export { CONFIG, loadRuntimeConfig, setToken, removeToken };
