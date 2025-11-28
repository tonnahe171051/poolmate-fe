import axios from "axios";
import { toast } from "react-toastify";

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

// Helper function để check token expiry
const isTokenExpired = (token) => {
  if (!token) return true;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp <= currentTime;
  } catch (error) {
    return true;
  }
};

// Tạo axios instance
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

// Request interceptor với token validation
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      // Check token before sending request
      if (isTokenExpired(token)) {
        console.log("Token expired, clearing auth data");
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        // Don't redirect here, let response interceptor handle it
        return Promise.reject({
          response: { status: 401 },
          message: "Token expired",
        });
      }

      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Enhanced response interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error;

    if (response?.status === 401) {
      // Token expired or invalid
      console.log("401 Unauthorized - clearing auth data");
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Force React Query to invalidate user query
      window.dispatchEvent(new Event("auth-logout"));

      // Only show toast and redirect if not already on auth pages or public pages
      const currentPath = window.location.pathname;
      const authPages = ["/login", "/register", "/forgot-password"];
      // Public pages that do NOT require login
      const publicPages = [
        "/table-control",
        "/tournaments",
        "/tournaments/view",
        "/about",
        "/contact",
        "/post",
      ];
      // Check if current path is public (allow /table-control/:tableId and /tournaments/view/:id)
      const isPublic = publicPages.some((p) => currentPath.startsWith(p));

      if (!authPages.includes(currentPath) && !isPublic) {
        toast.error("Your session has expired. Please log in again.");
        // Delay redirect to allow toast to show
        setTimeout(() => {
          window.location.href = "/login";
        }, 1000);
      }
    } else if (response?.status === 403) {
      toast.error("You don't have permission to access this resource.");
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
