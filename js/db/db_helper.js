import { CONFIG } from "../../config/db_config.js";

function dbName() {
  return CONFIG.NAME;
}

function dbVersion() {
  return CONFIG.VERSION;
}

export { dbName, dbVersion };
