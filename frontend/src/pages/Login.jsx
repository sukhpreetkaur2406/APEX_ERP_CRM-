import React, { useState } from 'react';
import { Form, Input, Button, Checkbox, message, Card, Alert } from 'antd';
import { UserOutlined, LockOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
      message.success('Welcome back to Apex ERP CRM!');
      navigate('/');
    } catch (err) {
      message.error(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleUseDemo = () => {
    form.setFieldsValue({
      email: 'admin@admin.com',
      password: 'admin123',
    });
    message.info('Demo administrator credentials filled!');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
        padding: '20px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          background: '#ffffff',
          borderRadius: '16px',
          padding: '36px 32px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
              color: 'white',
              fontSize: 26,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px',
              boxShadow: '0 8px 16px rgba(99, 102, 241, 0.35)',
            }}
          >
            A
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Apex ERP CRM
          </h2>
          <p style={{ color: '#64748b', fontSize: '14px', margin: '6px 0 0' }}>
            Enterprise Invoicing, Quotes & Finance Management
          </p>
        </div>

        <Alert
          message="Demo Quick Login Available"
          description="Click below to auto-fill credentials for instant evaluation."
          type="info"
          showIcon
          style={{ marginBottom: 20, borderRadius: 8 }}
        />

        <Form form={form} layout="vertical" onFinish={onFinish} initialValues={{ email: 'admin@admin.com', password: 'admin123' }}>
          <Form.Item
            name="email"
            label="Email Address"
            rules={[{ required: true, message: 'Please enter your email', type: 'email' }]}
          >
            <Input prefix={<UserOutlined style={{ color: '#94a3b8' }} />} placeholder="admin@admin.com" size="large" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please enter your password' }]}
          >
            <Input.Password prefix={<LockOutlined style={{ color: '#94a3b8' }} />} placeholder="••••••••" size="large" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
            style={{
              backgroundColor: '#4f46e5',
              height: '46px',
              fontWeight: 700,
              fontSize: '15px',
              borderRadius: '8px',
              marginTop: '10px',
            }}
          >
            Sign In to Dashboard
          </Button>

          <Button
            type="dashed"
            size="large"
            block
            icon={<ThunderboltOutlined />}
            onClick={handleUseDemo}
            style={{
              marginTop: '12px',
              height: '44px',
              fontWeight: 600,
              color: '#4f46e5',
              borderColor: '#c7d2fe',
              borderRadius: '8px',
            }}
          >
            Auto-Fill Demo Credentials
          </Button>
        </Form>
      </div>
    </div>
  );
}

