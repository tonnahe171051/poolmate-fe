import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Modal, Form, Input, Button, Alert, Space, Typography } from 'antd';
import { TeamOutlined, MailOutlined, FacebookOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { toast } from 'react-toastify';
import { organizerService } from '../../../services';

const { Paragraph } = Typography;

const BecomeOrganizerModal = ({ visible, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [emailExists, setEmailExists] = useState(false);
  const [emailValidating, setEmailValidating] = useState(false);
  const emailCheckTimerRef = useRef(null);

  // Custom debounce using useRef and setTimeout
  const checkEmailDebounced = useCallback((email) => {
    // Clear previous timer
    if (emailCheckTimerRef.current) {
      clearTimeout(emailCheckTimerRef.current);
    }

    if (!email || !email.includes('@')) {
      setEmailExists(false);
      setEmailValidating(false);
      return;
    }

    setEmailValidating(true);
    
    // Set new timer
    emailCheckTimerRef.current = setTimeout(async () => {
      try {
        const isAvailable = await organizerService.checkEmailExists(email);
        // isAvailable: true = OK, false = already registered
        setEmailExists(!isAvailable);
      } catch (error) {
        console.error('Error checking email:', error);
        setEmailExists(false);
      } finally {
        setEmailValidating(false);
      }
    }, 500);
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (emailCheckTimerRef.current) {
        clearTimeout(emailCheckTimerRef.current);
      }
    };
  }, []);

  const handleEmailChange = (e) => {
    const value = e.target.value;
    if (value && value.includes('@')) {
      setEmailValidating(true);
      checkEmailDebounced(value);
    } else {
      setEmailExists(false);
    }
  };

  const handleSubmit = async (values) => {
    // Double check email validation
    if (emailExists) {
      toast.error('This email is already registered by another organizer');
      return;
    }

    setLoading(true);
    try {
      const data = {
        organizationName: values.organizationName,
        email: values.email,
        facebookPageUrl: values.facebookPageUrl || null,
      };

      const result = await organizerService.registerOrganizer(data);
      
      console.log('[Become Organizer] Success:', result);
      toast.success('🎉 Successfully registered as organizer!', {
        position: 'top-center',
        autoClose: 3000
      });
      form.resetFields();
      setEmailExists(false);
      
      if (onSuccess) {
        onSuccess(result);
      }
      onCancel();
    } catch (error) {
      console.error('Error registering organizer:', error);
      console.error('Error response:', error.response?.data);
      
      // Parse error from backend - handle both message format and ModelState errors
      let errorMessage = 'Failed to register as organizer. Please try again.';
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        // Check if it's a simple message
        if (errorData.message) {
          errorMessage = errorData.message;
        }
        // Check if it's ModelState validation errors (object with field names as keys)
        else if (typeof errorData === 'object' && !Array.isArray(errorData)) {
          const errors = [];
          Object.keys(errorData).forEach(key => {
            const fieldErrors = errorData[key];
            if (Array.isArray(fieldErrors)) {
              errors.push(...fieldErrors);
            } else if (typeof fieldErrors === 'string') {
              errors.push(fieldErrors);
            }
          });
          
          if (errors.length > 0) {
            errorMessage = errors.join('. ');
          }
        }
      }
      
      toast.error(errorMessage, {
        position: 'top-center',
        autoClose: 5000
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setEmailExists(false);
    onCancel();
  };

  return (
    <Modal
      title={
        <Space>
          <TeamOutlined style={{ color: '#E5B300' }} />
          <span>Become an Organizer</span>
        </Space>
      }
      open={visible}
      onCancel={handleCancel}
      footer={null}
      width={500}
      destroyOnClose
    >
      <div style={{ marginBottom: 20 }}>
        <Alert
          type="info"
          showIcon
          icon={<CheckCircleOutlined />}
          message="Benefits of becoming an organizer"
          description={
            <ul style={{ margin: '8px 0 0 0', paddingLeft: 20 }}>
              <li>Create and manage billiard tournaments</li>
              <li>Import players from Excel</li>
              <li>Receive registration notifications</li>
              <li>Access organizer dashboard</li>
            </ul>
          }
        />
      </div>

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        requiredMark="optional"
      >
        <Form.Item
          name="organizationName"
          label="Organization Name"
          rules={[
            { required: true, message: 'Please enter your organization name' },
            { max: 200, message: 'Organization name must be less than 200 characters' }
          ]}
        >
          <Input
            prefix={<TeamOutlined style={{ color: '#bfbfbf' }} />}
            placeholder="e.g., Club Billiards Sài Gòn"
            size="large"
          />
        </Form.Item>

        <Form.Item
          name="email"
          label="Organization Email"
          validateStatus={emailExists ? 'error' : emailValidating ? 'validating' : ''}
          help={emailExists ? '❌ This email is already registered by another organizer' : ''}
          rules={[
            { required: true, message: 'Please enter your organization email' },
            { type: 'email', message: 'Please enter a valid email address' }
          ]}
        >
          <Input
            prefix={<MailOutlined style={{ color: '#bfbfbf' }} />}
            placeholder="contact@organization.com"
            size="large"
            onChange={handleEmailChange}
          />
        </Form.Item>

        <Form.Item
          name="facebookPageUrl"
          label="Facebook Page URL"
          rules={[
            { type: 'url', message: 'Please enter a valid URL' }
          ]}
        >
          <Input
            prefix={<FacebookOutlined style={{ color: '#bfbfbf' }} />}
            placeholder="https://facebook.com/yourpage (optional)"
            size="large"
          />
        </Form.Item>

        <Paragraph type="secondary" style={{ fontSize: 12, marginBottom: 16 }}>
          By registering, you'll automatically receive the Organizer role and can start creating tournaments immediately.
        </Paragraph>

        <Form.Item style={{ marginBottom: 0 }}>
          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              disabled={emailExists || emailValidating}
              style={{ backgroundColor: '#E5B300', borderColor: '#E5B300' }}
            >
              Register as Organizer
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default BecomeOrganizerModal;
