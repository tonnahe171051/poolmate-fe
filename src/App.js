import "./App.css";
import { antdTheme } from "./theme/antdTheme";
import { Button, ConfigProvider } from "antd";
function App() {
  return (
    <ConfigProvider theme={antdTheme}>
      <div>
        <Button type="primary">Primary Button</Button>
      </div>
    </ConfigProvider>
  );
}

export default App;
