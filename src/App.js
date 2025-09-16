import { ConfigProvider } from "antd";
import "./App.css";
import PoolmateHeader from "./components/Header";
import PoolmateFooter from "./components/Footer";
import HomePage from "./pages/Home";
import { antdTheme } from "./theme/antdTheme";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
function App() {
  return (
    <ConfigProvider theme={antdTheme}>
      <Router>
        <PoolmateHeader />
        <Routes>
          <Route path="/" element={<HomePage />} />
        </Routes>
        <PoolmateFooter />
      </Router>
    </ConfigProvider>
  );
}

export default App;
