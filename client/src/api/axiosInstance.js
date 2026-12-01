import axios from "axios";

// Axios instance: common config for every request
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor: logging + attach logged-in user id (like a token)
axiosInstance.interceptors.request.use(
  (config) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (user) config.headers["X-User-Id"] = user.id;
    } catch {
      /* ignore bad localStorage data */
    }
    console.log(`[API] ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: global error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = "Something went wrong";
    if (!error.response) {
      message = "Server not reachable. Is JSON Server running?";
    } else if (error.response.status === 404) {
      message = "Requested data not found (404)";
    } else if (error.response.status >= 500) {
      message = "Server error. Please try again later";
    }
    return Promise.reject(new Error(message));
  }
);

export default axiosInstance;
