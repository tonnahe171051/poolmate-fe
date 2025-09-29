import React, { useMemo, useState } from "react";
import {
  Button,
  Card,
  Col,
  Divider,
  Radio,
  Row,
  Space,
  Typography,
} from "antd";
import ViewBracket from "../../../components/Bracket/ViewBracket";

const { Title, Text } = Typography;

const Step4Preview = ({
  data = {},
  onNext,
  onBack,
  onClear,
  isFirstStep,
  isLastStep,
}) => {
  const [mode, setMode] = useState("single"); // 'single' | 'double'
  const [empty, setEmpty] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Adapt players from previous steps (Step2) if present
  const players = useMemo(() => {
    const list = data?.players || [];
    // Normalize to id+name minimal shape required by ViewBracket
    return list.map((p, idx) => ({
      id: p.id ?? p.key ?? idx + 1,
      name: p.name ?? `Player ${idx + 1}`,
    }));
  }, [data]);

  const handleGenerate = () => {
    // re-render bracket with current players
    setEmpty(false);
    setRefreshKey((k) => k + 1);
  };

  const handleGenerateEmpty = () => {
    setEmpty(true);
    setRefreshKey((k) => k + 1);
  };

  const handleNext = () => {
    onNext({ bracket: { mode } });
  };

  const handleClear = () => {
    setMode("single");
    setEmpty(false);
    setRefreshKey(0);
    onClear?.();
  };

  return (
    <div
      className="step-form"
      style={{ display: "flex", flexDirection: "column", gap: 16 }}
    >
      <Title level={3} className="step-form__title">
        Step 4: Preview Draw
      </Title>

      <Card size="small">
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={12}>
            <Space direction="vertical" size={8}>
              <Text strong>Bracket Type</Text>
              <Radio.Group
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              >
                <Radio.Button value="single">Single Elimination</Radio.Button>
                <Radio.Button value="double">Double Elimination</Radio.Button>
              </Radio.Group>
            </Space>
          </Col>
          <Col xs={24} md={12}>
            <Space>
              <Button type="primary" onClick={handleGenerate}>
                Generate Draw
              </Button>
              <Button onClick={handleGenerateEmpty}>
                Generate Empty Bracket
              </Button>
            </Space>
          </Col>
        </Row>

        <Divider style={{ margin: "12px 0" }} />

        <Row gutter={[16, 16]} align="middle">
          <Col flex="auto">
            <Text type="secondary">
              Players: {players.length} • Bracket size: 16
            </Text>
          </Col>
        </Row>
      </Card>

      <div
        style={{
          height: 560,
          width: "100%",
          border: "1px solid #f0f0f0",
          borderRadius: 8,
        }}
      >
        <ViewBracket
          key={refreshKey}
          mode={mode}
          players={players}
          bracketSize={16}
          empty={empty}
        />
      </div>

      <div className="step-form__actions">
        <div className="step-form__actions-left">
          {!isFirstStep && (
            <Button onClick={onBack} size="large">
              Back
            </Button>
          )}
        </div>

        <div className="step-form__actions-right">
          <Button
            onClick={handleClear}
            size="large"
            style={{ marginRight: 16 }}
          >
            Clear
          </Button>
          <Button
            type="primary"
            onClick={handleNext}
            size="large"
            className="step-form__next-btn"
          >
            Continue
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Step4Preview;
