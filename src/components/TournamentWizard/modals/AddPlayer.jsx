import React, { useState } from "react";
import { Modal, Form, Input, Select, Button, message } from "antd";

const { Option } = Select;

const AddPlayer = ({ visible, onCancel, onSubmit }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);

      // Simulate API call
      setTimeout(() => {
        onSubmit(values);
        form.resetFields();
        setLoading(false);
        message.success("Player added successfully!");
      }, 1000);
    } catch (error) {
      console.error("Validation failed:", error);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title={
        <div style={{ fontSize: "18px", fontWeight: "600", color: "#35374b" }}>
          Add New Player
        </div>
      }
      open={visible}
      onCancel={handleCancel}
      footer={null}
      width={600}
      destroyOnClose
      style={{ top: 50 }}
    >
      <Form
        form={form}
        layout="vertical"
        style={{ marginTop: "24px" }}
        initialValues={{
          skillLevel: "Beginner",
          raceTo: "5",
          seed: "1",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
          }}
        >
          <Form.Item
            name="name"
            label="Player Name"
            rules={[{ required: true, message: "Please enter player name" }]}
          >
            <Input
              placeholder="Enter player name"
              style={{ height: "40px", borderRadius: "6px" }}
            />
          </Form.Item>

          <Form.Item
            name="country"
            label="Country"
            rules={[{ required: true, message: "Please select country" }]}
          >
            <Select
              placeholder="Select country"
              style={{ height: "40px" }}
              showSearch
              filterOption={(input, option) =>
                option.children.toLowerCase().indexOf(input.toLowerCase()) >= 0
              }
            >
              <Option value="USA">United States</Option>
              <Option value="VN">Vietnam</Option>
              <Option value="JP">Japan</Option>
              <Option value="KR">South Korea</Option>
              <Option value="CN">China</Option>
              <Option value="TH">Thailand</Option>
              <Option value="SG">Singapore</Option>
              <Option value="MY">Malaysia</Option>
              <Option value="PH">Philippines</Option>
              <Option value="ID">Indonesia</Option>
            </Select>
          </Form.Item>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "16px",
          }}
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Please enter valid email" },
            ]}
          >
            <Input
              placeholder="Enter email address"
              style={{ height: "40px", borderRadius: "6px" }}
            />
          </Form.Item>

          <Form.Item
            name="phone"
            label="Phone Number"
            rules={[{ required: true, message: "Please enter phone number" }]}
          >
            <Input
              placeholder="Enter phone number"
              style={{ height: "40px", borderRadius: "6px" }}
            />
          </Form.Item>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "16px",
          }}
        >
          <Form.Item
            name="seed"
            label="Seed"
            rules={[{ required: true, message: "Please enter seed number" }]}
          >
            <Input
              placeholder="Seed"
              type="number"
              min="1"
              style={{ height: "40px", borderRadius: "6px" }}
            />
          </Form.Item>

          <Form.Item
            name="skillLevel"
            label="Skill Level"
            rules={[{ required: true, message: "Please select skill level" }]}
          >
            <Select placeholder="Select skill level" style={{ height: "40px" }}>
              <Option value="Beginner">Beginner</Option>
              <Option value="Intermediate">Intermediate</Option>
              <Option value="Advanced">Advanced</Option>
              <Option value="Expert">Expert</Option>
              <Option value="Professional">Professional</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="raceTo"
            label="Race to"
            rules={[{ required: true, message: "Please select race to" }]}
          >
            <Select placeholder="Race to" style={{ height: "40px" }}>
              <Option value="3">3</Option>
              <Option value="5">5</Option>
              <Option value="7">7</Option>
              <Option value="9">9</Option>
              <Option value="11">11</Option>
            </Select>
          </Form.Item>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "12px",
            marginTop: "32px",
          }}
        >
          <Button
            onClick={handleCancel}
            size="large"
            style={{ minWidth: "100px" }}
          >
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleSubmit}
            loading={loading}
            size="large"
            style={{
              backgroundColor: "#e5b300",
              borderColor: "#e5b300",
              minWidth: "100px",
            }}
          >
            Add Player
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default AddPlayer;
