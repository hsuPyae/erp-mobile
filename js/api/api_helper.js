import { getToken } from "../auth/token.js";
import { KEY } from "../../config/db_config.js";
import { getConfig } from "../db/db.js";

export async function getApiUrl(
  endpoint,
  no_auth = false,
  { pathParams = {}, queryParams = {} } = {}
) {
  let url = (await getConfig(KEY.API_HOST)) + endpoint;

  // Replace path parameters
  Object.keys(pathParams).forEach((key) => {
    url = url.replace(`\${${key}}`, pathParams[key]);
  });

  // Inject token only if no_auth is false
  const fullQueryParams = {
    ...queryParams,
    ...(no_auth ? {} : { token: await getToken(KEY.AUTHZ) }),
  };

  // Build query string
  const queryString = new URLSearchParams(fullQueryParams).toString();
  if (queryString) {
    url += `?${queryString}`;
  }
  return url;
}
