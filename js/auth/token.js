import { openDatabase } from "../db/db.js";
import { KEY } from "../../config/db_config.js";

// Save token
export async function saveToken(key, token) {
  const db = await openDatabase();
  const transaction = db.transaction("auth", "readwrite");
  const store = transaction.objectStore("auth");

  return new Promise((resolve, reject) => {
    const request = store.put({ key: key, value: token });
    request.onsuccess = () => resolve("Token saved.");
    request.onerror = (event) =>
      reject("Failed to save token: " + event.target.error);
  });
}

// Get token
export async function getToken(key) {
  try {
    const db = await openDatabase();
    const transaction = db.transaction("auth", "readonly");
    const store = transaction.objectStore("auth");

    return new Promise((resolve, reject) => {
      const request = store.get(key);
      request.onsuccess = () => {
        resolve(request.result ? request.result.value : null);
      };
      request.onerror = (event) => {
        console.error("❌ Failed to fetch token:", event.target.error);
        reject(null);
      };
    });
  } catch (error) {
    console.error("❌ IndexedDB Error:", error);
    return null;
  }
}

// Delete token (for logout)
export async function removeToken() {
  const db = await openDatabase();
  const transaction = db.transaction("auth", "readwrite");
  const store = transaction.objectStore("auth");

  return new Promise((resolve, reject) => {
    const requests = [];

    // Delete each key separately
    requests.push(store.delete(KEY.AUTH));
    requests.push(store.delete(KEY.AUTHZ));

    Promise.all(requests)
      .then(() => resolve("Tokens removed."))
      .catch(() => reject("Failed to remove tokens."));
  });
}
