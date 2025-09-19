import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext } from "react";
import authService from "../services/authService";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

// Helper function để get user từ localStorage
const getUserFromStorage = () => {
  try {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (token && userData) {
      return JSON.parse(userData);
    }
  } catch (error) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
  return null;
};

export const AuthProvider = ({ children }) => {
  const queryClient = useQueryClient();

  // Query để check auth status
  const { data: user, isLoading: loading } = useQuery({
    queryKey: ["user"],
    queryFn: getUserFromStorage,
    staleTime: Infinity,
  });

  const isAuthenticated = !!user;

  // Mutation cho login
  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (response) => {
      const userInfo = {
        userId: response.userId,
        username: response.userName,
        email: response.userEmail,
        roles: response.roles,
      };

      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(userInfo));
      queryClient.setQueryData(["user"], userInfo);

      console.log("Login successful:", userInfo);
    },
    onError: (error) => {
      console.error("Login failed:", error);
      throw error;
    },
  });

  // Mutation cho register
  const registerMutation = useMutation({
    mutationFn: authService.register,
    onSuccess: (response) => {
      console.log("Register successful:", response);
    },
    onError: (error) => {
      console.error("Register failed:", error);
      throw error;
    },
  });

  // Mutation cho change password
  const changePasswordMutation = useMutation({
    mutationFn: authService.changePassword,
    onSuccess: (response) => {
      console.log("Password changed successfully:", response);
    },
    onError: (error) => {
      console.error("Change password failed:", error);
      throw error;
    },
  });

  // Function logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    queryClient.setQueryData(["user"], null);
    queryClient.clear();
    console.log("Logged out successfully");
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login: loginMutation.mutateAsync,
    loginLoading: loginMutation.isPending,
    register: registerMutation.mutateAsync,
    registerLoading: registerMutation.isPending,
    changePassword: changePasswordMutation.mutateAsync,
    changePasswordLoading: changePasswordMutation.isPending,
    logout,
  };

  console.log("AuthContext state:", { user, isAuthenticated, loading });

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
