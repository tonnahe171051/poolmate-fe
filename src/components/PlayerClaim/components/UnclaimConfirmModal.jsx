import React from 'react';
import { Modal, Typography, Space } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

const { Text } = Typography;

/**
 * Component Modal xác nhận Unclaim Player
 * Hiển thị cảnh báo trước khi gỡ liên kết
 */
const UnclaimConfirmModal = ({ visible, player, onConfirm, onCancel, loading }) => {
  return (
    <Modal
      title={
        <Space>
          <ExclamationCircleOutlined style={{ color: '#faad14' }} />
          <span>Confirm Unlink</span>
        </Space>
      }
      open={visible}
      onOk={onConfirm}
      onCancel={onCancel}
      okText="Confirm"
      cancelText="Cancel"
      okButtonProps={{ danger: true, loading }}
      confirmLoading={loading}
      centered
    >
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Text>
          Are you sure you want to unlink the profile{' '}
          <Text strong>
            {player?.fullName || `${player?.firstName || ''} ${player?.lastName || ''}`.trim()}
          </Text>
          ?
        </Text>
        <Text type="warning">
          ⚠️ After unlinking, you will lose access to manage this profile.
        </Text>
        <Text type="secondary" style={{ fontSize: '12px' }}>
          This profile will become "orphaned" and may be claimed by others if their email matches.
        </Text>
      </Space>
    </Modal>
  );
};

export default UnclaimConfirmModal;
