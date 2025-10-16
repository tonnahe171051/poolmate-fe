import { ConfigProvider, App as AntAppProvider } from "antd";
import "./App.css";
import PoolmateHeader from "./components/Header";
import PoolmateFooter from "./components/Footer";
import HomePage from "./pages/Home";
import { Profile, OrganizerDashboard } from "./pages";
import ChatBot from "./components/ChatBot/ChatBot";

import { antdTheme } from "./theme/antdTheme";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { AuthProvider } from "./contexts/AuthContext";
import { ProfileProvider } from "./contexts/ProfileContext";
import LoginPage from "./pages/Auth/Login/LoginPage";
import RegisterPage from "./pages/Auth/Register/RegisterPage";
import ConfirmEmailPage from "./pages/Auth/ConfirmEmail/ConfirmEmailPage";
import ForgotPasswordPage from "./pages/Auth/ForgotPassword/ForgotPasswordPage";
import ResetPasswordPage from "./pages/Auth/ResetPassword/ResetPasswordPage";
import ChangePasswordPage from "./pages/Auth/ChangePassword/ChangePasswordPage";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import TournamentBuilder from "./pages/Builder/pages/TournamentBuilder";
import TournamentWizard from "./pages/Builder/pages/TournamentWizard";
import CreatePost from "./pages/Post/pages/CreatePost";
import Dashboard from "./pages/Admin/pages/Dashboard";
import ViewTournament from "./pages/Tournament/pages/ViewTournament";
import TournamentList from "./pages/Tournament/pages/TournamentList";
import { useRef } from "react";

// Tạo QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const AppContent = () => {
  const location = useLocation();
  const chatBotRef = useRef();
  const isProfilePage = location.pathname === "/profile";
  const isPostPage = location.pathname === "/post";
  const hideFooter = isProfilePage || isPostPage;

  return (
    <>
      <PoolmateHeader showUserInfo={isProfilePage} />
      <Routes>
        <Route path="/" element={<HomePage chatBotRef={chatBotRef} />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/organizer-dashboard" element={<OrganizerDashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/api/auth/confirm-email" element={<ConfirmEmailPage />} />
        <Route path="/change-password" element={<ChangePasswordPage />} />
        <Route
          path="/api/auth/reset-password"
          element={<ResetPasswordPage />}
        />
        <Route path="/about" element={<div>About Page</div>} />
        <Route path="/contact" element={<div>Contact Page</div>} />
        {/* Tournament Routes */}
        <Route path="/tournaments" element={<TournamentList />} />
        <Route path="/tournaments/view/:id" element={<ViewTournament />} />
        {/* Builder Routes */}
        <Route path="/builder" element={<TournamentBuilder />} />
        <Route path="/builder/create" element={<TournamentWizard />} />
        <Route path="/builder/edit/:id" element={<TournamentWizard />} />
        {/* Post Route */}
        <Route path="/post" element={<CreatePost />} />
      </Routes>
      {!hideFooter && <PoolmateFooter />}
      <ChatBot ref={chatBotRef} />
    </>
  );
};

function App() {
  return (
    <ConfigProvider theme={antdTheme}>
      <AntAppProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ProfileProvider>
              <Router>
                <AppContent />
              </Router>
            </ProfileProvider>
          </AuthProvider>
          <ReactQueryDevtools initialIsOpen={false} />
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </QueryClientProvider>
      </AntAppProvider>
    </ConfigProvider>
  );
}

export default App;
