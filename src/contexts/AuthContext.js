import React, { createContext, useContext, useCallback, useMemo, useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import authService from "../services/authService";
import appHubService from "../services/appHubService";
import { toast } from "react-toastify";
import { Modal } from "antd";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

// Enhanced token validation
const validateTokenExpiry = (token) => {
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const currentTime = Date.now() / 1000;
    return payload.exp > currentTime;
  } catch (error) {
    console.error("Error validating token:", error);
    return false;
  }
};

// Auto-cleanup function
const clearAuthData = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// Enhanced function với auto-logout
const getUserFromStorage = async () => {
  try {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      return null;
    }

    // Strict token validation - This handles auto-logout!
    if (!validateTokenExpiry(token)) {
      console.log("Token expired, clearing storage and forcing logout");
      clearAuthData();
      return null;
    }

    return JSON.parse(userData);
  } catch (error) {
    console.error("Error getting user from storage:", error);
    clearAuthData();
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const queryClient = useQueryClient();
  const [deactivationMessage, setDeactivationMessage] = useState(null);

  // Query handles all token validation automatically
  const { data: user, isLoading: loading } = useQuery({
    queryKey: ["user"],
    queryFn: getUserFromStorage, // This validates token every time
    staleTime: 30 * 1000,
    cacheTime: 5 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: true,
    refetchInterval: 60 * 1000, // Periodic check - replaces useEffect #1
  });

  const isAuthenticated = !!user;

  // Get token reactively - updates when user changes
  const token = useMemo(() => {
    if (!user) return null;
    const storedToken = localStorage.getItem("token");
    // Validate token still exists and is valid
    if (storedToken && validateTokenExpiry(storedToken)) {
      return storedToken;
    }
    return null;
  }, [user]);

  // Enhanced logout function
  const logout = useCallback((showMessage = true) => {
    clearAuthData();
    // Disconnect SignalR
    appHubService.stopConnection();
    // update react-query user cache so UI updates immediately
    try {
      queryClient.setQueryData(["user"], null);
      queryClient.invalidateQueries(["user"]);
    } catch (e) {
      console.error("Error updating query client on logout", e);
    }
    if (showMessage) {
      toast.info("You have been logged out.");
    }
  }, [queryClient]);

  // Connect to SignalR AppHub when user logs in
  useEffect(() => {
    if (isAuthenticated && token) {
      // Start SignalR connection
      appHubService.startConnection(token);

      // Listen for logout command from admin
      const unsubscribe = appHubService.onLogoutCommand((message) => {
        console.log('🔒 [AuthContext] Received logout command:', message);
        
        // Store the deactivation message
        setDeactivationMessage(message);
        
        // Show modal to user
        Modal.error({
          title: '🔒 Account Deactivated',
          content: (
            <div>
              <p>{message.message || 'Your account has been deactivated by an administrator.'}</p>
              {message.reason && (
                <p><strong>Reason:</strong> {message.reason}</p>
              )}
              <p style={{ marginTop: 16, color: '#8c8c8c' }}>
                You will be redirected to the login page.
              </p>
            </div>
          ),
          okText: 'OK',
          centered: true,
          onOk: () => {
            // Logout without showing the normal message
            logout(false);
            // Redirect to login
            window.location.href = '/login?deactivated=true';
          },
        });
      });

      return () => {
        unsubscribe();
      };
    } else {
      // Disconnect when logged out
      appHubService.stopConnection();
    }
  }, [isAuthenticated, token, logout]);

  // Mutation cho login
  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (response) => {
      localStorage.setItem("token", response.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          userId: response.userId,
          username: response.userName,
          email: response.userEmail,
          roles: response.roles,
        })
      );
      // update react-query user cache immediately so consumers (Header, etc.) update
      try {
        queryClient.setQueryData(["user"], {
          userId: response.userId,
          username: response.userName,
          email: response.userEmail,
          roles: response.roles,
        });
      } catch (e) {
        console.error("Error setting user in query client", e);
      }
      queryClient.invalidateQueries(["user"]);
      toast.success("Login successful! Welcome back!");
    },
    onError: (error) => {
      console.error("Login error:", error);
      if (error.response?.status === 401) {
        toast.error("Invalid username or password. Please try again.");
      } else if (error.response?.status === 403) {
        toast.warning("Please confirm your email before logging in.", {
          position: "top-right",
          autoClose: 7000,
        });
      } else if (error.response?.status >= 500) {
        toast.error("Server error. Please try again later.");
      } else {
        toast.error(error.message || "Login failed. Please try again.");
      }
    },
  });

  // Mutation cho register
  const registerMutation = useMutation({
    mutationFn: authService.register,
    onSuccess: (response) => {
      console.log("Register successful:", response);
      toast.success(
        "Registration successful! Please check your email to confirm your account."
      );
    },
    onError: (error) => {
      console.error("Register error:", error);
      toast.error(error.message || "Registration failed. Please try again.");
    },
  });

  // Mutation cho forgot password
  const forgotPasswordMutation = useMutation({
    mutationFn: authService.forgotPassword,
    onSuccess: (response) => {
      console.log("Forgot password successful:", response);
      toast.success(
        "Password reset link has been sent to your email. Please check your inbox."
      );
    },
    onError: (error) => {
      console.error("Forgot password error:", error);
      if (error.response?.status === 404) {
        toast.error("Email address not found. Please check and try again.");
      } else {
        toast.error(
          error.message || "Failed to send reset email. Please try again."
        );
      }
    },
  });

  // Mutation cho reset password
  const resetPasswordMutation = useMutation({
    mutationFn: authService.resetPassword,
    onSuccess: (response) => {
      console.log("Reset password successful:", response);
      toast.success(
        "Password reset successfully! You can now login with your new password."
      );
    },
    onError: (error) => {
      console.error("Reset password error:", error);
      if (error.response?.status === 400) {
        toast.error(
          "Invalid or expired reset token. Please request a new password reset."
        );
      } else {
        toast.error(
          error.message || "Failed to reset password. Please try again."
        );
      }
    },
  });

  // Mutation cho change password
  const changePasswordMutation = useMutation({
    mutationFn: authService.changePassword,
    onSuccess: (response) => {
      console.log("Change password successful:", response);
      toast.success("Password changed successfully!");
    },
    onError: (error) => {
      console.error("Change password error:", error);
      if (error.response?.status === 401) {
        toast.error("Current password is incorrect.");
      } else {
        toast.error(error.message || "Failed to change password.");
      }
    },
  });

  const value = {
    user,
    loading,
    isAuthenticated,
    token, // Now reactive and validated
    login: loginMutation.mutateAsync,
    loginLoading: loginMutation.isPending,
    register: registerMutation.mutateAsync,
    registerLoading: registerMutation.isPending,
    forgotPassword: forgotPasswordMutation.mutateAsync,
    forgotPasswordLoading: forgotPasswordMutation.isPending,
    resetPassword: resetPasswordMutation.mutateAsync,
    resetPasswordLoading: resetPasswordMutation.isPending,
    changePassword: changePasswordMutation.mutateAsync,
    changePasswordLoading: changePasswordMutation.isPending,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
