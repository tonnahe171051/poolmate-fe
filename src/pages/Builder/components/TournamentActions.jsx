import React from "react";
import { Modal, Typography, Space, Alert } from "antd";
import { ExclamationCircleOutlined } from "@ant-design/icons";

const { Text } = Typography;

export const showBracketResetConfirm = (tournamentName, onConfirm) => {
  Modal.confirm({
    title: (
      <Space>
        <ExclamationCircleOutlined style={{ color: "#ff4d4f" }} />
        <span>Reset Bracket</span>
      </Space>
    ),
    icon: null,
    content: (
      <Space direction="vertical" size="middle" style={{ width: "100%" }}>
        <Alert
          message="⚠️ Warning: This will delete all bracket data"
          description={
            <Space direction="vertical" size="small">
              <Text>• All stages will be deleted</Text>
              <Text>• All matches will be removed</Text>
              <Text>• All scores will be lost</Text>
              <Text>• Players will remain in the tournament</Text>
              <Text strong type="danger">
                This action CANNOT be undone!
              </Text>
            </Space>
          }
          type="error"
          showIcon
        />
        <div>
          <Text strong>Tournament: </Text>
          <Text>{tournamentName}</Text>
        </div>
        <Text type="danger">
          Are you absolutely sure you want to reset the bracket?
        </Text>
      </Space>
    ),
    okText: "Yes, Reset Bracket",
    okType: "danger",
    cancelText: "Cancel",
    width: 520,
    onOk: onConfirm,
  });
};
