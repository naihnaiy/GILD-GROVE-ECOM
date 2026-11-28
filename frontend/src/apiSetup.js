// Makes every request to the backend carry the login:
//  - the session cookie (admins and customers), and
//  - the customer's JWT from localStorage as "Authorization: Bearer <token>".
// Imported once in index.js, so existing axios/fetch calls need no changes.
import axios from "axios";

export const API_ORIGIN = "http://localhost:8800";

const isApiUrl = (url) => typeof url === "string" && url.startsWith(API_ORIGIN);

const getToken = () => {
  try {
    return localStorage.getItem("token");
  } catch {
    return null;
  }
};

// ---- axios ----
axios.defaults.withCredentials = true;
axios.interceptors.request.use((config) => {
  const token = getToken();
  if (token && isApiUrl(config.url) && !config.headers?.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---- fetch ----
const originalFetch = window.fetch.bind(window);
window.fetch = (input, init = {}) => {
  const url = typeof input === "string" ? input : input?.url;
  if (!isApiUrl(url)) return originalFetch(input, init);

  const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
  const token = getToken();
  if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);

  return originalFetch(input, { ...init, headers, credentials: "include" });
};
