import { ConfigProvider } from "antd";
import "./App.css";
import PoolmateHeader from "./components/Header";
import PoolmateFooter from "./components/Footer";
import HomePage from "./pages/Home";
import { Profile } from "./pages";
import { antdTheme } from "./theme/antdTheme";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import LoginPage from "./pages/Auth/Login/LoginPage";
import RegisterPage from "./pages/Auth/Register/RegisterPage";

const AppContent = () => {
  const location = useLocation();
  const isProfilePage = location.pathname === '/profile';

  return (
    <>
      <PoolmateHeader showUserInfo={isProfilePage} />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/about" element={<div>About Page</div>} />
        <Route path="/contact" element={<div>Contact Page</div>} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
      {!isProfilePage && <PoolmateFooter />}
    </>
  );
};

function App() {
  return (
    <ConfigProvider theme={antdTheme}>
      <Router>
        <AppContent />
      </Router>
    </ConfigProvider>
  );
}

export default App;
