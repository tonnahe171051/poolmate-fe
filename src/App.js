import { App as AntAppProvider, ConfigProvider } from "antd";
import "./App.css";
import ChatBot from "./components/ChatBot/ChatBot";
import PoolmateFooter from "./components/Footer";
import PoolmateHeader from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import { OrganizerDashboard, Profile } from "./pages";
import PlayerProfile from "./pages/Profile/PlayerProfile";
import OrganizerProfile from "./pages/Profile/OrganizerProfile";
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
import UserPosts from "./pages/Post/pages/UserPosts";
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
  const isProfilePage =
    location.pathname === "/profile" ||
    location.pathname === "/player-profile" ||
    location.pathname === "/organizer-profile" ||
    location.pathname === "/profile/edit";
  const isPostPage = location.pathname === "/post";
  const isPlayersPage = location.pathname.startsWith("/players");
  const isTableControlPage = location.pathname.startsWith("/table/");
  const hideHeader = isTableControlPage;
  const hideFooter =
    isProfilePage || isPostPage || isPlayersPage || isTableControlPage;

  return (
    <>
      {!hideHeader && <PoolmateHeader showUserInfo={isProfilePage} />}
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage chatBotRef={chatBotRef} />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/api/auth/confirm-email" element={<ConfirmEmailPage />} />
        <Route
          path="/api/auth/reset-password"
          element={<ResetPasswordPage />}
        />
        <Route path="/about" element={<div>About Page</div>} />
        <Route path="/contact" element={<div>Contact Page</div>} />

        {/* Public Tournament Routes */}
        <Route path="/tournaments" element={<TournamentList />} />
        <Route path="/tournaments/view/:id" element={<ViewTournament />} />

        {/* Public Players Routes */}
        <Route path="/players" element={<AllPlayers />} />
        <Route path="/players/:slug" element={<ViewPlayerProfile />} />

        {/* Public Table Control Route - Device-locked, no auth required */}
        <Route path="/table-control/:tableId" element={<TableScoreControl />} />

        {/* Protected Routes - Require Authentication */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/player-profile"
          element={
            <ProtectedRoute>
              <PlayerProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer-profile"
          element={
            <ProtectedRoute>
              <OrganizerProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/change-password"
          element={
            <ProtectedRoute>
              <ChangePasswordPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <OrganizerDashboard />
            </ProtectedRoute>
          }
        />

        {/* Protected Builder Routes */}
        <Route
          path="/builder"
          element={
            <ProtectedRoute>
              <TournamentBuilder />
            </ProtectedRoute>
          }
        />
        <Route
          path="/builder/create"
          element={
            <ProtectedRoute>
              <TournamentWizard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/builder/edit/:id"
          element={
            <ProtectedRoute>
              <TournamentWizard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/builder/:id/dashboard"
          element={
            <ProtectedRoute>
              <BuilderDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/builder/:id/players"
          element={
            <ProtectedRoute>
              <BuilderPlayers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/builder/:id/matches"
          element={
            <ProtectedRoute>
              <BuilderMatches />
            </ProtectedRoute>
          }
        />
        <Route
          path="/builder/:id/tables"
          element={
            <ProtectedRoute>
              <BuilderTables />
            </ProtectedRoute>
          }
        />
        <Route
          path="/builder/:id/tables/:tableId"
          element={
            <ProtectedRoute>
              <BuilderTableDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/builder/:id/viewer"
          element={
            <ProtectedRoute>
              <BuilderViewer />
            </ProtectedRoute>
          }
        />

        {/* Protected Post Route */}
        <Route
          path="/post"
          element={
            <ProtectedRoute>
              <CreatePost />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/:userId/posts"
          element={
            <ProtectedRoute>
              <UserPosts />
            </ProtectedRoute>
          }
        />

        {/* Protected Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute>
              <ManageUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/players"
          element={
            <ProtectedRoute>
              <ManagePlayers />
            </ProtectedRoute>
          }
        />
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
