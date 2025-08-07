import { dbName, dbVersion } from "./db_helper.js";
import { STORE } from "../../config/db_config.js";

function openDatabase() {
  return new Promise((resolve, reject) => {
    const name = dbName();
    const version = dbVersion();
    const request = indexedDB.open(name, version);

    request.onupgradeneeded = function (event) {
      const db = event.target.result;
      // Customers store
      if (!db.objectStoreNames.contains(STORE.CUSTOMERS)) {
        const customerStore = db.createObjectStore(STORE.CUSTOMERS, {
          keyPath: "id",
        });
        customerStore.createIndex("customer_id", "customer_id", {
          unique: false,
        });
        console.log("Created 'customers' store.");
      }
      // Products store
      if (!db.objectStoreNames.contains(STORE.PRODUCTS)) {
        const productStore = db.createObjectStore(STORE.PRODUCTS, {
          keyPath: "id",
        });
        productStore.createIndex("product_id", "id", { unique: true });
        console.log("Created 'products' store.");
      }
      // Sales store
      if (!db.objectStoreNames.contains(STORE.SALES)) {
        const salesStore = db.createObjectStore(STORE.SALES, {
          keyPath: "id",
          autoIncrement: true,
        });
        salesStore.createIndex("synced", "synced", { unique: false });
        console.log("Created 'sales' store with autoIncrement.");
      }

      // Auth store
      if (!db.objectStoreNames.contains(STORE.AUTH)) {
        db.createObjectStore(STORE.AUTH, { keyPath: "key" });
        console.log("Created 'auth' store.");
      }
      // App Config store
      if (!db.objectStoreNames.contains(STORE.CONFIG)) {
        db.createObjectStore(STORE.CONFIG, { keyPath: "key" });
        console.log("Created 'app_config' store.");
      }
    };

    request.onsuccess = function (event) {
      resolve(event.target.result);
    };

    request.onerror = (event) =>
      reject("Database error: " + event.target.error);
  });
}

// Add a sale (Offline-first)
async function addSale(saleData) {
  try {
    const db = await openDatabase();
    const transaction = db.transaction(STORE.SALES, "readwrite");
    const store = transaction.objectStore(STORE.SALES);

    saleData.synced = false; // Mark sale as "not synced" for offline handling
    const request = store.add(saleData);

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve("Sale saved offline.");
      request.onerror = (event) =>
        reject("Failed to save sale: " + event.target.error);
    });
  } catch (error) {
    console.error("IndexedDB Error:", error);
  }
}

// Get unsynced sales (For syncing with server later)
async function getUnsyncedSales() {
  const db = await openDatabase();
  const transaction = db.transaction(STORE.SALES, "readonly");
  const store = transaction.objectStore(STORE.SALES);
  const index = store.index("synced");

  return new Promise((resolve, reject) => {
    const request = index.getAll(0); // Get all sales where `synced === false`
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject("Failed to fetch unsynced sales.");
  });
}

// Mark a sale as synced after it's pushed to the server
async function markSaleAsSynced(id) {
  const db = await openDatabase();
  const transaction = db.transaction(STORE.SALES, "readwrite");
  const store = transaction.objectStore(STORE.SALES);

  return new Promise((resolve, reject) => {
    const getRequest = store.get(id);

    getRequest.onsuccess = () => {
      const sale = getRequest.result;
      if (!sale) return reject("Sale not found.");

      sale.synced = 1;
      const updateRequest = store.put(sale);
      updateRequest.onsuccess = () => resolve("Sale marked as synced.");
      updateRequest.onerror = () => reject("Failed to update sale.");
    };

    getRequest.onerror = () => reject("Failed to get sale.");
  });
}

// Fetch all sales data
async function fetchSalesData() {
  try {
    const db = await openDatabase();
    const transaction = db.transaction(STORE.SALES, "readonly");
    const store = transaction.objectStore(STORE.SALES);
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject("Failed to fetch sales data.");
    });
  } catch (error) {
    console.error("IndexedDB Error:", error);
    return [];
  }
}

// Fetch products from IndexedDB
async function fetchProducts() {
  try {
    const db = await openDatabase();
    const transaction = db.transaction(STORE.PRODUCTS, "readonly");
    const store = transaction.objectStore(STORE.PRODUCTS);

    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const productsMap = {};
        request.result.forEach((product) => {
          productsMap[product.id] = product; // Map by product_id
        });
        resolve(productsMap);
      };
      request.onerror = () => reject("Failed to fetch products.");
    });
  } catch (error) {
    console.error("IndexedDB Error:", error);
    return {};
  }
}

// Fetch customers from IndexedDB
async function fetchCustomers() {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE.CUSTOMERS, "readonly");
    const store = tx.objectStore(STORE.CUSTOMERS);

    return new Promise((resolve, reject) => {
      const req = store.getAll();
      req.onsuccess = () => {
        const customerMap = {};
        req.result.forEach((c) => {
          customerMap[c.customer_id] = c; // Map by customer_id
        });
        resolve(customerMap);
      };
      req.onerror = () => reject("Failed to fetch customers.");
    });
  } catch (err) {
    console.error("IndexedDB Error:", err);
    return {};
  }
}

// Add app configuration
async function addConfig(key, value) {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE.CONFIG, "readwrite");
    const store = tx.objectStore(STORE.CONFIG);

    const data = {
      key: key,
      value: value,
    };

    return new Promise((resolve, reject) => {
      const request = store.put(data);
      request.onsuccess = () => resolve(`✅ Config '${key}' saved.`);
      request.onerror = (event) =>
        reject(`Failed to save config '${key}': ${event.target.error}`);
    });
  } catch (err) {
    console.error("IndexedDB Error while saving config:", err);
  }
}

// Add result from ad-hoc customer query to backend
// Add app configuration
async function addCustomer(customer) {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE.CUSTOMERS, "readwrite");
    const store = tx.objectStore(STORE.CUSTOMERS);

    return new Promise((resolve, reject) => {
      const request = store.put(customer[0]);
      request.onsuccess = () => resolve(`✅ Customer '${customer[0]}' saved.`);
      request.onerror = (event) =>
        reject(
          `Failed to save customer '${customer[0]}': ${event.target.error}`
        );
    });
  } catch (err) {
    console.error("IndexedDB Error while saving customer:", err);
  }
}

// Get app configuration by key
async function getConfig(key) {
  try {
    const db = await openDatabase();
    const tx = db.transaction(STORE.CONFIG, "readonly");
    const store = tx.objectStore(STORE.CONFIG);
    const request = store.get(key);

    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.value : null);
      };
      request.onerror = () => {
        console.error(`❌ Failed to get config for key: ${key}`);
        resolve(null);
      };
    });
  } catch (err) {
    console.error("❌ IndexedDB getConfig error:", err);
    return null;
  }
}

// Clear all sales transactions
async function clearSalesTransactions() {
  try {
    const db = await openDatabase();
    const transaction = db.transaction(STORE.SALES, "readwrite");
    const store = transaction.objectStore(STORE.SALES);
    store.clear(); // This will delete all sales records
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve("All sales transactions cleared.");
      transaction.onerror = (event) =>
        reject("Failed to clear sales transactions: " + event.target.error);
    });
  } catch (error) {
    console.error("IndexedDB Error:", error);
    throw new Error("Error clearing sales transactions");
  }
}

// Drop all store
// Example
// for all stores
// const allStores = [STORE.CUSTOMERS, STORE.PRODUCTS, STORE.SALES];
// await dropStores(...allStores);

// for particular stores
// await clearStores(STORE.CUSTOMERS, STORE.PRODUCTS);

async function clearStores(...storeNames) {
  const db = await openDatabase();
  for (const name of storeNames) {
    if (db.objectStoreNames.contains(name)) {
      const tx = db.transaction(name, "readwrite");
      tx.objectStore(name).clear();
      console.log(`🧹 Cleared '${name}' store.`);
    }
  }
}

// Drop the entire IndexedDB (Delete all stores and data)
async function dropDatabase() {
  let db;
  const indexDbName = dbName();

  try {
    // Open the database to ensure we have access
    db = await openDatabase();
    db.close(); // Important: close it to avoid blocking deletion

    console.log(`Attempting to delete database: ${indexDbName}`);

    const deleteRequest = indexedDB.deleteDatabase(indexDbName);

    return new Promise((resolve, reject) => {
      deleteRequest.onsuccess = () => {
        console.log(
          `✅ Database ${indexDbName} has been successfully dropped.`
        );
        resolve(`Database ${indexDbName} has been successfully dropped.`);
      };

      deleteRequest.onerror = (event) => {
        console.error(
          `❌ Failed to delete database ${indexDbName}:`,
          event.target.error
        );
        reject(
          `Failed to delete database ${indexDbName}: ${event.target.error}`
        );
      };

      deleteRequest.onblocked = () => {
        console.warn(
          `⚠️ Deletion of database ${indexDbName} is blocked. Please close all open tabs using this database.`
        );
        reject(
          `Deletion of database ${indexDbName} is blocked. Please close all open tabs using this database.`
        );
      };
    });
  } catch (error) {
    console.error(
      `❌ Error in opening or deleting IndexedDB ${indexDbName}:`,
      error
    );
    throw new Error(
      `Error in opening or deleting IndexedDB ${indexDbName}: ${error.message}`
    );
  }
}

export {
  openDatabase,
  addSale,
  getUnsyncedSales,
  markSaleAsSynced,
  fetchSalesData,
  fetchProducts,
  fetchCustomers,
  addConfig,
  addCustomer,
  getConfig,
  clearSalesTransactions,
  clearStores,
  dropDatabase,
};
