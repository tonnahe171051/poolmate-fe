import { ConfigProvider } from "antd";
import "./App.css";
import PoolmateHeader from "./components/Header";
import PoolmateFooter from "./components/Footer";
import HomePage from "./pages/Home";
import { antdTheme } from "./theme/antdTheme";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/Auth/Login/LoginPage";
import RegisterPage from "./pages/Auth/Register/RegisterPage";
function App() {
  return (
    <ConfigProvider theme={antdTheme}>
      <Router>
        <PoolmateHeader />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<div>About Page</div>} />
          <Route path="/contact" element={<div>Contact Page</div>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
        <PoolmateFooter />
      </Router>
    </ConfigProvider>
  );
}

export default App;
