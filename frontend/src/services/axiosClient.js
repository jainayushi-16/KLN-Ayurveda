import axios from "axios";
import toast from "react-hot-toast";

const getApiBaseUrl = () => {
  if (typeof window !== "undefined") {
    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    if (isLocal) {
      return process.env.NEXT_PUBLIC_LOCAL_API_URL || "http://localhost:5000/api/v1";
    }
  }

  const envUrl = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL;
  if (envUrl) {
    let cleanUrl = envUrl.trim();
    if (cleanUrl.startsWith("http://") && !cleanUrl.includes("localhost") && !cleanUrl.includes("127.0.0.1")) {
      cleanUrl = cleanUrl.replace("http://", "https://");
    }
    return cleanUrl;
  }

  return "https://kln-ayurveda-backend.onrender.com/api/v1";
};

const API_BASE_URL = getApiBaseUrl();
console.log("🌐 [KLN Frontend API Base URL]:", API_BASE_URL);

export const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Share identical GET requests and briefly cache their result. This prevents
// duplicate cart/wishlist/offer/profile calls when several components mount
// together. Any non-GET request invalidates the cache so mutations stay fresh.
const GET_CACHE_TTL_MS = 10_000;
const getResponseCache = new Map();
const pendingGetRequests = new Map();
let cacheGeneration = 0;

const stableStringify = (value) => {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }
  if (value && typeof value === "object") {
    if (value instanceof URLSearchParams) return value.toString();
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${key}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }
  return String(value);
};

const getRequestKey = (url, config = {}) =>
  `${url}?${stableStringify(config.params || {})}`;

export const clearApiCache = () => {
  getResponseCache.clear();
  pendingGetRequests.clear();
  cacheGeneration += 1;
};

const originalGet = axiosClient.get.bind(axiosClient);

axiosClient.get = (url, config = {}) => {
  const shouldCache =
    config.cache !== false &&
    !config.signal &&
    !config.responseType;
  if (!shouldCache) {
    return originalGet(url, config);
  }

  const key = getRequestKey(url, config);
  const now = Date.now();
  const cached = getResponseCache.get(key);

  if (cached && now - cached.timestamp < (config.cacheTtl ?? GET_CACHE_TTL_MS)) {
    return Promise.resolve(cached.data);
  }

  const pending = pendingGetRequests.get(key);
  if (pending) return pending;

  const generation = cacheGeneration;
  const request = originalGet(url, config)
    .then((data) => {
      if (generation === cacheGeneration) {
        getResponseCache.set(key, { data, timestamp: Date.now() });
      }
      return data;
    })
    .finally(() => {
      if (pendingGetRequests.get(key) === request) {
        pendingGetRequests.delete(key);
      }
    });

  pendingGetRequests.set(key, request);
  return request;
};

// Request Interceptor: Attach JWT Token & Accept-Language Header
axiosClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("kln_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      const lang = localStorage.getItem("kln_language") || "en-IN";
      config.headers["Accept-Language"] = lang;
    }

    if (config.method && config.method.toLowerCase() !== "get") {
      clearApiCache();
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Standard Response Parsing & Graceful Error Handling
axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    const isNetworkError = !error.response || error.code === "ERR_NETWORK" || error.message === "Network Error";
    
    let message = isNetworkError
      ? "Network connection issue. Reconnecting to KLN servers..."
      : error.response?.data?.message || error.message || "An unexpected error occurred.";

    if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
      message = error.response.data.errors.map((e) => e.message || e.msg).join(", ");
    }

    if (typeof window !== "undefined") {
      if (isNetworkError && !error.config?.url?.includes("/auth/me")) {
        toast.error("Connecting to KLN backend server...", { id: "kln_network_error" });
      } else if (status === 401) {
        clearApiCache();
        const hadToken = Boolean(localStorage.getItem("kln_token"));
        localStorage.removeItem("kln_token");
        if (hadToken && !error.config?.url?.includes("/auth/me")) {
          toast.error("Session expired. Please sign in again.", { id: "kln_auth_error" });
        }
      } else if (status === 403) {
        toast.error("Access denied. You do not have permission for this action.");
      } else if (status === 422 || status === 400) {
        toast.error(message);
      } else if (status === 500) {
        console.error("🔥 [KLN Server 500 Error]:", error.response?.data?.message || error.response?.data || error.message);
        toast.error(error.response?.data?.message || "Server processing error. Please try again in a moment.");
      }
    }

    return Promise.reject(error.response?.data || { success: false, message, status: status || 500 });
  }
);

export default axiosClient;
