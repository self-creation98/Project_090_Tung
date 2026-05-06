import { useState } from "react";
import { apiClient } from "../apiClient";

export const useAuth = () => {
  const storedToken = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const storedUser = typeof window !== "undefined" ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const storedExpiry = typeof window !== "undefined" ? localStorage.getItem("expires_at") : null;

  if (storedExpiry && new Date(storedExpiry) < new Date()) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("expires_at");
  }

  // Restore token to apiClient on page load / refresh
  if (storedToken && !(storedExpiry && new Date(storedExpiry) < new Date())) {
    apiClient.setToken(storedToken);
  }

  const [user, setUser] = useState(storedUser);
  const [token, setToken] = useState(storedToken);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async (email, password) => {
    setLoading(true);
    setError("");
    const response = await apiClient.login(email, password);
    setLoading(false);
    if (response.access_token) {
      apiClient.setToken(response.access_token);
      setToken(response.access_token);
      setUser(response.user);
      try {
        localStorage.setItem("token", response.access_token);
        localStorage.setItem("user", JSON.stringify(response.user || null));
        if (response.expires_at) localStorage.setItem("expires_at", response.expires_at);
      } catch (e) {
        // ignore
      }
      return true;
    }
    setError(response.detail || "Đăng nhập thất bại");
    return false;
  };

  const logout = () => {
    apiClient.setToken(null);
    setToken(null);
    setUser(null);
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("expires_at");
    } catch (e) {}
  };

  return { user, token, loading, error, login, logout };
};