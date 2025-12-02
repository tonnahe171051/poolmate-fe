import React, { useState } from "react";
import { Modal, Form, Input, Select, message } from "antd";

const { TextArea } = Input;
const { Option } = Select;

const AddVenue = ({ visible, onCancel, onOk }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const values = await form.validateFields();

      // Validate venue name max 100 characters
      if (values.venueName.length > 100) {
        message.error("Venue name cannot exceed 100 characters");
        setLoading(false);
        return;
      }

      console.log("AddVenue form values:", values);

      // Ensure consistent field naming
      const venueData = {
        venueName: values.venueName || values.name,
        address1: values.address1 || values.address,
        city: values.city,
        country: values.country,
      };

      await onOk(venueData);
      form.resetFields();
      message.success("Venue added successfully!");
    } catch (error) {
      console.error("Error submitting venue form:", error);
      message.error("Failed to add venue. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      title="Add New Venue"
      open={visible}
      onOk={handleSubmit}
      onCancel={handleCancel}
      confirmLoading={loading}
      width={600}
    >
      <Form form={form} layout="vertical" requiredMark={false}>
        <Form.Item
          name="venueName"
          label="Venue Name"
          rules={[
            { required: true, message: "Please enter venue name" },
            { min: 2, message: "Venue name must be at least 2 characters" },
          ]}
        >
          <Input placeholder="Enter venue name" />
        </Form.Item>

        <Form.Item
          name="address1"
          label="Address"
          rules={[{ required: true, message: "Please enter address" }]}
        >
          <TextArea placeholder="Enter venue address" rows={2} />
        </Form.Item>

        <Form.Item
          name="city"
          label="City"
          rules={[{ required: true, message: "Please enter city" }]}
        >
          <Input placeholder="Enter city" />
        </Form.Item>

        <Form.Item
          name="country"
          label="Country"
          rules={[{ required: true, message: "Please select country" }]}
        >
          <Select placeholder="Select country">
            <Option value="US">United States</Option>
            <Option value="VN">Vietnam</Option>
            <Option value="GB">United Kingdom</Option>
            <Option value="CA">Canada</Option>
            <Option value="AU">Australia</Option>
            <Option value="DE">Germany</Option>
            <Option value="FR">France</Option>
            <Option value="JP">Japan</Option>
            <Option value="KR">South Korea</Option>
            <Option value="CN">China</Option>
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default AddVenue;
