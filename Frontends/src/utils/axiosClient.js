import axios from "axios";

export const axiosClient = axios.create({
  baseURL:
    import.meta.env.VITE_APP_BACKEND_URI ||
    "http://localhost:8000/api/v1",
  withCredentials: false,
});

// ✅ Request Interceptor
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Response Interceptor
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // 🔴 No response (server down / network error)
    if (!error.response) {
      console.error("🚨 Backend not reachable");
      return Promise.reject(error);
    }

    // 🔴 Unauthorized
    if (error.response.status === 401) {
      localStorage.removeItem("token");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    // 🔴 Other errors
    if (error.response.status >= 500) {
      console.error("🔥 Server error:", error.response.data);
    }

    return Promise.reject(error);
  }
);