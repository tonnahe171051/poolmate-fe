import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Spin } from "antd";

/**
 * ProtectedRoute - Wrap các routes cần authentication
 *
 * Nếu user chưa đăng nhập → redirect to /login
 * Nếu đang loading → hiển thị spinner
 * Nếu đã đăng nhập → render children
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Đang kiểm tra auth state → hiển thị loading
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <Spin size="large" />
      </div>
    );
  }

  // User chưa đăng nhập → redirect to login, giữ lại route cũ để redirect lại sau khi login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // User đã đăng nhập → render page bình thường
  return children;
}
