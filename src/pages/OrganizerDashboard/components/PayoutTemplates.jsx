import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Space,
  Popconfirm,
  message,
  Tag,
  Tooltip,
  Empty,
  Spin,
  Progress,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  TeamOutlined,
  TrophyOutlined,
  CrownOutlined,
} from '@ant-design/icons';
import { payoutService } from '../../../services';

// Distribution Row Component for dynamic form fields
const DistributionRow = ({ index, onRemove, canRemove }) => (
  <Space align="baseline" style={{ display: 'flex', marginBottom: 8 }}>
    <Form.Item
      name={['distribution', index, 'rank']}
      rules={[{ required: true, message: 'Required' }]}
      style={{ marginBottom: 0 }}
    >
      <InputNumber
        min={1}
        placeholder="Rank"
        style={{ width: 80 }}
        prefix={<TrophyOutlined />}
      />
    </Form.Item>
    <Form.Item
      name={['distribution', index, 'percent']}
      rules={[
        { required: true, message: 'Required' },
        { type: 'number', min: 0, max: 100, message: '0-100%' },
      ]}
      style={{ marginBottom: 0 }}
    >
      <InputNumber
        min={0}
        max={100}
        placeholder="Percent"
        style={{ width: 100 }}
        suffix="%"
      />
    </Form.Item>
    {canRemove && (
      <Button
        type="text"
        danger
        icon={<DeleteOutlined />}
        onClick={() => onRemove(index)}
      />
    )}
  </Space>
);

// Payout Template Modal Form
const PayoutTemplateModal = ({
  visible,
  onCancel,
  onSubmit,
  initialValues,
  loading,
}) => {
  const [form] = Form.useForm();
  const [distributionCount, setDistributionCount] = useState(1);
  const isEditMode = !!initialValues?.id;

  useEffect(() => {
    if (visible) {
      if (initialValues) {
        form.setFieldsValue({
          name: initialValues.name,
          minPlayers: initialValues.minPlayers,
          maxPlayers: initialValues.maxPlayers,
          distribution: initialValues.distribution || [{ rank: 1, percent: 100 }],
        });
        setDistributionCount(initialValues.distribution?.length || 1);
      } else {
        form.resetFields();
        form.setFieldsValue({
          distribution: [{ rank: 1, percent: 100 }],
        });
        setDistributionCount(1);
      }
    }
  }, [visible, initialValues, form]);

  const handleAddDistribution = () => {
    const currentDist = form.getFieldValue('distribution') || [];
    const newRank = currentDist.length + 1;
    form.setFieldsValue({
      distribution: [...currentDist, { rank: newRank, percent: 0 }],
    });
    setDistributionCount(prev => prev + 1);
  };

  const handleRemoveDistribution = (index) => {
    const currentDist = form.getFieldValue('distribution') || [];
    const newDist = currentDist.filter((_, i) => i !== index);
    // Re-assign ranks
    const reRankedDist = newDist.map((item, i) => ({
      ...item,
      rank: i + 1,
    }));
    form.setFieldsValue({ distribution: reRankedDist });
    setDistributionCount(prev => prev - 1);
  };

  const validateDistribution = (_, value) => {
    if (!value || value.length === 0) {
      return Promise.reject(new Error('At least one distribution is required'));
    }
    const totalPercent = value.reduce((sum, item) => sum + (item?.percent || 0), 0);
    if (totalPercent !== 100) {
      return Promise.reject(new Error(`Total percent must be 100% (current: ${totalPercent}%)`));
    }
    return Promise.resolve();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      // Validate distribution total
      const totalPercent = values.distribution.reduce(
        (sum, item) => sum + (item?.percent || 0), 0
      );
      if (totalPercent !== 100) {
        message.error(`Total percent must be 100% (current: ${totalPercent}%)`);
        return;
      }

      onSubmit(values);
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  return (
    <Modal
      title={isEditMode ? 'Edit Payout Template' : 'Create Payout Template'}
      open={visible}
      onCancel={onCancel}
      onOk={handleSubmit}
      confirmLoading={loading}
      okText={isEditMode ? 'Update' : 'Create'}
      width={500}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          minPlayers: 2,
          maxPlayers: 64,
          distribution: [{ rank: 1, percent: 100 }],
        }}
      >
        <Form.Item
          name="name"
          label="Template Name"
          rules={[
            { required: true, message: 'Please enter template name' },
            { min: 2, message: 'Name must be at least 2 characters' },
            { max: 50, message: 'Name must not exceed 50 characters' },
          ]}
        >
          <Input placeholder="e.g., Winner Takes All, Top 3 Split" />
        </Form.Item>

        <Space style={{ width: '100%' }} size="large">
          <Form.Item
            name="minPlayers"
            label="Min Players"
            rules={[
              { required: true, message: 'Required' },
              { type: 'number', min: 2, message: 'Min 2 players' },
            ]}
          >
            <InputNumber
              min={2}
              max={1000}
              style={{ width: 120 }}
              prefix={<TeamOutlined />}
            />
          </Form.Item>

          <Form.Item
            name="maxPlayers"
            label="Max Players"
            rules={[
              { required: true, message: 'Required' },
              { type: 'number', min: 2, message: 'Min 2 players' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const minPlayers = getFieldValue('minPlayers');
                  if (value && minPlayers && value < minPlayers) {
                    return Promise.reject(
                      new Error('Max must be >= Min')
                    );
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <InputNumber
              min={2}
              max={10000}
              style={{ width: 120 }}
              prefix={<TeamOutlined />}
            />
          </Form.Item>
        </Space>

        <Form.Item
          label="Prize Distribution"
          required
          tooltip="Total percentage must equal 100%"
        >
          <div className="distribution-list">
            {Array.from({ length: distributionCount }).map((_, index) => (
              <DistributionRow
                key={index}
                index={index}
                onRemove={handleRemoveDistribution}
                canRemove={distributionCount > 1}
              />
            ))}
          </div>
          <Button
            type="dashed"
            onClick={handleAddDistribution}
            icon={<PlusOutlined />}
            style={{ marginTop: 8 }}
          >
            Add Rank
          </Button>
          <Form.Item
            name="distribution"
            rules={[{ validator: validateDistribution }]}
            style={{ marginBottom: 0 }}
          >
            <Input type="hidden" />
          </Form.Item>
        </Form.Item>
      </Form>
    </Modal>
  );
};

// Main PayoutTemplates Component
const PayoutTemplates = ({ compact = false }) => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);

  // Fetch templates
  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const response = await payoutService.getPayoutTemplates();
      setTemplates(response.data || response || []);
    } catch (error) {
      console.error('Failed to fetch payout templates:', error);
      message.error('Failed to load payout templates');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  // Handle create
  const handleCreate = () => {
    setEditingTemplate(null);
    setModalVisible(true);
  };

  // Handle edit
  const handleEdit = (record) => {
    setEditingTemplate(record);
    setModalVisible(true);
  };

  // Handle delete
  const handleDelete = async (id) => {
    try {
      await payoutService.deletePayoutTemplate(id);
      message.success('Template deleted successfully');
      fetchTemplates();
    } catch (error) {
      console.error('Failed to delete template:', error);
      const errorMessage = error.response?.data?.message || 'Failed to delete template';
      message.error(errorMessage);
    }
  };

  // Handle modal submit
  const handleModalSubmit = async (values) => {
    setModalLoading(true);
    try {
      if (editingTemplate) {
        await payoutService.updatePayoutTemplate(editingTemplate.id, values);
        message.success('Template updated successfully');
      } else {
        await payoutService.createPayoutTemplate(values);
        message.success('Template created successfully');
      }
      setModalVisible(false);
      setEditingTemplate(null);
      fetchTemplates();
    } catch (error) {
      console.error('Failed to save template:', error);
      message.error(error.response?.data?.message || 'Failed to save template');
    } finally {
      setModalLoading(false);
    }
  };

  // Handle modal cancel
  const handleModalCancel = () => {
    setModalVisible(false);
    setEditingTemplate(null);
  };

  // Table columns
  const columns = [
    {
      title: 'Template Name',
      dataIndex: 'name',
      key: 'name',
      width: 250,
      render: (text) => <strong>{text}</strong>,
    },
    {
      title: 'Player Count',
      key: 'playersRange',
      width: 300,
      align: 'center',
      render: (_, record) => (
        <Tag icon={<TeamOutlined />} color="blue">
          {record.minPlayers} - {record.maxPlayers}
        </Tag>
      ),
    },
    {
      title: 'Prize Distribution',
      dataIndex: 'distribution',
      key: 'distribution',
      render: (distribution) => (
        <div className="distribution-progress-list">
          {distribution?.map((item, index) => {
            // Color gradient based on rank
            const colors = ['#faad14', '#a0a0a0', '#cd7f32', '#1890ff', '#52c41a'];
            const strokeColor = colors[index] || '#8c8c8c';
            const rankLabels = ['1st', '2nd', '3rd'];
            const label = rankLabels[index] || `${item.rank}th`;
            
            return (
              <div key={index} className="distribution-progress-item">
                <div className="distribution-progress-label">
                  {index < 3 && <CrownOutlined style={{ color: strokeColor, marginRight: 4 }} />}
                  <span>{label}</span>
                </div>
                <Progress
                  percent={item.percent}
                  size="small"
                  strokeColor={strokeColor}
                  format={(percent) => `${percent}%`}
                  style={{ flex: 1 }}
                />
              </div>
            );
          })}
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <Space>
          <Tooltip title="Edit">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Delete Template"
            description="Are you sure you want to delete this template?"
            onConfirm={() => handleDelete(record.id)}
            okText="Delete"
            okButtonProps={{ danger: true }}
            cancelText="Cancel"
          >
            <Tooltip title="Delete">
              <Button type="text" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Compact columns for inline display
  const compactColumns = [
    {
      title: 'Template',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <strong style={{ fontSize: '13px' }}>{text}</strong>,
    },
    {
      title: 'Players',
      key: 'playersRange',
      width: 100,
      align: 'center',
      render: (_, record) => (
        <Tag color="blue" style={{ fontSize: '11px' }}>
          {record.minPlayers}-{record.maxPlayers}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="text"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Delete?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      className={`dashboard-card payout-templates-card ${compact ? 'compact' : ''}`}
      title={
        <Space>
          <TrophyOutlined />
          <span>Payout Templates</span>
        </Space>
      }
      extra={
        <Button
          type="primary"
          size={compact ? 'small' : 'middle'}
          icon={<PlusOutlined />}
          onClick={handleCreate}
          style={{ background: '#E5B300', borderColor: '#E5B300' }}
        >
          {compact ? 'New' : 'New Template'}
        </Button>
      }
    >
      <Spin spinning={loading}>
        {templates.length === 0 && !loading ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="No payout templates yet"
            style={{ padding: compact ? '20px 0' : '40px 0' }}
          >
            <Button type="primary" size="small" onClick={handleCreate}>
              Create Template
            </Button>
          </Empty>
        ) : (
          <Table
            dataSource={templates}
            columns={compact ? compactColumns : columns}
            rowKey="id"
            pagination={{
              pageSize: compact ? 3 : 5,
              showSizeChanger: false,
              showTotal: compact ? undefined : (total) => `Total ${total} templates`,
              size: 'small',
            }}
            size="small"
          />
        )}
      </Spin>

      <PayoutTemplateModal
        visible={modalVisible}
        onCancel={handleModalCancel}
        onSubmit={handleModalSubmit}
        initialValues={editingTemplate}
        loading={modalLoading}
      />
    </Card>
  );
};

export default PayoutTemplates;
