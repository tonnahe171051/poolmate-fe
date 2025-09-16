import { ConfigProvider } from "antd";
import "./App.css";
import PoolmateHeader from "./components/Header";
import PoolmateFooter from "./components/Footer";
import { antdTheme } from "./theme/antdTheme";
import { BrowserRouter as Router } from "react-router-dom";
function App() {
  return (
    <ConfigProvider theme={antdTheme}>
      <Router>
        <PoolmateHeader />
        <PoolmateFooter />
      </Router>
    </ConfigProvider>
  );
}

export default App;
