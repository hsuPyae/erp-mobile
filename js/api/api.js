import { KEY } from "../../config/db_config.js";

import { getConfig } from "../db/db.js";

async function apiFetch(url, method = "GET") {
  try {
    const headers = (await getConfig(KEY.HEADERS)) || {};
    const response = await fetch(url, {
      method: method,
      credentials: "include",
      headers: {
        ...headers,
        Accept: "application/json",
      },
    });

    return response;
  } catch (err) {
    console.error("❌ apiFetch error:", err);
    throw err;
  }
}

async function apiAuth(username, password, url) {
  try {
    const params = new URLSearchParams();
    params.append("username", username);
    params.append("password", password);

    const authParams = await getConfig(KEY.AUTH_PARAMS);
    if (authParams?.grant_type) {
      params.append("grant_type", authParams.grant_type);
    }
    if (authParams?.client_id) {
      params.append("client_id", authParams.client_id);
    }

    const headers = (await getConfig(KEY.HEADERS)) || {};

    const response = await fetch(url, {
      method: "POST",
      credentials: "include",
      headers: {
        ...headers,
        Accept: "application/json",
      },
      body: params,
    });

    return response;
  } catch (err) {
    console.error("❌ apiAuth error:", err);
    throw err;
  }
}

export { apiFetch, apiAuth };
