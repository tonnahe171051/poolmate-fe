import { App as AntAppProvider, ConfigProvider } from "antd";
import "./App.css";
import ChatBot from "./components/ChatBot/ChatBot";
import PoolmateFooter from "./components/Footer";
import PoolmateHeader from "./components/Header";
import { OrganizerDashboard, Profile } from "./pages";
import PlayerProfile from "./pages/Profile/PlayerProfile";
import HomePage from "./pages/Home";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useRef } from "react";
import {
  Route,
  BrowserRouter as Router,
  Routes,
  useLocation,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthProvider } from "./contexts/AuthContext";
import { ProfileProvider } from "./contexts/ProfileContext";
import Dashboard from "./pages/Admin/pages/Dashboard";
import ManageUsers from "./pages/Admin/pages/ManageUsers";
import ManagePlayers from "./pages/Admin/pages/ManagePlayers";
import ChangePasswordPage from "./pages/Auth/ChangePassword/ChangePasswordPage";
import ConfirmEmailPage from "./pages/Auth/ConfirmEmail/ConfirmEmailPage";
import ForgotPasswordPage from "./pages/Auth/ForgotPassword/ForgotPasswordPage";
import LoginPage from "./pages/Auth/Login/LoginPage";
import RegisterPage from "./pages/Auth/Register/RegisterPage";
import ResetPasswordPage from "./pages/Auth/ResetPassword/ResetPasswordPage";
import TournamentBuilder from "./pages/Builder/pages/TournamentBuilder";
import TournamentWizard from "./pages/Builder/pages/TournamentWizard";
import BuilderDashboard from "./pages/Builder/pages/BuilderDashboard";
import BuilderPlayers from "./pages/Builder/pages/BuilderPlayers";
import BuilderMatches from "./pages/Builder/pages/BuilderMatches";
import BuilderTables from "./pages/Builder/pages/BuilderTables";
import BuilderTableDetail from "./pages/Builder/pages/BuilderTableDetail";
import CreatePost from "./pages/Post/pages/CreatePost";
import TournamentList from "./pages/Tournament/pages/TournamentList";
import ViewTournament from "./pages/Tournament/pages/ViewTournament";
import TableScoreControl from "./pages/TableControl/TableScoreControl";
import { antdTheme } from "./theme/antdTheme";
import BuilderViewer from "./pages/Builder/pages/BuilderViewer";
import { AllPlayers, ViewPlayerProfile } from "./pages/Players";
// Tạo QueryClient
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Don't retry on 404/400 for bracket endpoints
        if (
          error?.response?.config?.url?.includes("/bracket") &&
          (error?.response?.status === 404 || error?.response?.status === 400)
        ) {
          return false;
        }
        // Retry up to 1 time for other errors
        return failureCount < 1;
      },
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
      onError: (error) => {
        // Only log non-bracket 404/400 errors
        const url = error?.response?.config?.url || "";
        if (
          !(
            url.includes("/bracket") &&
            (error?.response?.status === 404 || error?.response?.status === 400)
          )
        ) {
          console.error("Query error:", error);
        }
      },
    },
    mutations: {
      onError: (error) => {
        console.error("Mutation error:", error);
      },
    },
  },
});

const AppContent = () => {
  const location = useLocation();
  const chatBotRef = useRef();
  const isProfilePage = location.pathname === "/profile" || location.pathname === "/player-profile" || location.pathname === "/profile/edit";
  const isPostPage = location.pathname === "/post";
  const isPlayersPage = location.pathname.startsWith("/players");
  const hideFooter = isProfilePage || isPostPage || isPlayersPage;

  return (
    <>
      <PoolmateHeader showUserInfo={isProfilePage} />
      <Routes>
        <Route path="/" element={<HomePage chatBotRef={chatBotRef} />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/player-profile" element={<PlayerProfile />} />
        <Route path="/players" element={<AllPlayers />} />
        <Route path="/players/:slug" element={<ViewPlayerProfile />} />
        <Route path="/organizer-dashboard" element={<OrganizerDashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/players" element={<ManagePlayers />} />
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
        <Route path="/builder/:id/dashboard" element={<BuilderDashboard />} />
        <Route path="/builder/:id/players" element={<BuilderPlayers />} />
        <Route path="/builder/:id/matches" element={<BuilderMatches />} />
        <Route path="/builder/:id/tables" element={<BuilderTables />} />
        <Route path="/builder/:id/tables/:tableId" element={<BuilderTableDetail />} />
        <Route path="/builder/:id/viewer" element={<BuilderViewer />} />
        {/* Table Control Route */}
        <Route path="/table-control/:tableId" element={<TableScoreControl />} />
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
