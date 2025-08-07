import { CONFIG } from "../../config/api_config.js";
import { getApiUrl } from "../api/api_helper.js";
import { apiFetch } from "../api/api.js";

async function fetchUserInfo(login) {
  const url = await getApiUrl(CONFIG.ENDPOINTS.USER, true, {
    pathParams: { sale_user_id: login },
  });
  const response = await apiFetch(url);

  if (response.status === 401) {
    console.log("🔒 Unauthorized - redirecting to login...");
    // ✅ Redirect to login page
    window.location.href = "/";
    return;
  }

  if (response.ok) {
    const data = await response.json();
    return data[0]; // Assuming the first user is the logged-in user
  } else {
    const errorData = await response.json();
    console.error(
      "Error fetching the user info from backend:",
      response.status,
      errorData
    );
  }
}

export { fetchUserInfo };
