import React, { useState, useEffect } from 'react';
import { Tabs, Form, Input, InputNumber, Button, Select, Row, Col, message, Card } from 'antd';
import { SaveOutlined, SettingOutlined, DollarOutlined, LockOutlined, UserOutlined } from '@ant-design/icons';
import { request } from '../../api/axiosClient';
import { useAppContext } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export default function SettingsPage() {
  const { settings, setSettings, refreshSettings } = useAppContext();
  const { user, updateProfile } = useAuth();
  const [companyForm] = Form.useForm();
  const [financeForm] = Form.useForm();
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    companyForm.setFieldsValue({
      company_name: settings.company_name,
      company_email: settings.company_email,
      company_phone: settings.company_phone,
      company_address: settings.company_address,
    });
    financeForm.setFieldsValue({
      currency_symbol: settings.currency_symbol || '$',
      currency_code: settings.currency_code || 'USD',
      currency_position: settings.currency_position || 'before',
      invoice_prefix: settings.invoice_prefix || 'INV-2026-',
      quote_prefix: settings.quote_prefix || 'QT-2026-',
      tax_rate: settings.tax_rate || 10,
    });
    if (user) {
      profileForm.setFieldsValue({
        name: user.name,
        surname: user.surname,
        email: user.email,
      });
    }
  }, [settings, user]);

  const handleSaveCompany = async () => {
    try {
      const values = await companyForm.validateFields();
      setLoading(true);
      const res = await request.updateSettings(values);
      if (res.success) {
        message.success('Company settings saved successfully!');
        setSettings((prev) => ({ ...prev, ...values }));
        refreshSettings();
      }
    } catch (e) {
      message.error('Failed to update company settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFinance = async () => {
    try {
      const values = await financeForm.validateFields();
      setLoading(true);
      const res = await request.updateSettings(values);
      if (res.success) {
        message.success('Financial preferences updated!');
        setSettings((prev) => ({ ...prev, ...values }));
        refreshSettings();
      }
    } catch (e) {
      message.error('Failed to update financial settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      const values = await profileForm.validateFields();
      setLoading(true);
      const res = await request.updateProfile(values);
      if (res.success) {
        message.success('Admin profile updated!');
        updateProfile(res.result);
      }
    } catch (e) {
      message.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async () => {
    try {
      const values = await passwordForm.validateFields();
      setLoading(true);
      const res = await request.updatePassword(values);
      if (res.success) {
        message.success(res.message || 'Password changed successfully!');
        passwordForm.resetFields();
      }
    } catch (e) {
      message.error(e.message || 'Error updating password');
    } finally {
      setLoading(false);
    }
  };

  const tabItems = [
    {
      key: 'company',
      label: (
        <span>
          <SettingOutlined /> Company Details
        </span>
      ),
      children: (
        <Form form={companyForm} layout="vertical" style={{ maxWidth: 700 }}>
          <Form.Item name="company_name" label="Business / Legal Entity Name" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="company_email" label="Contact / Billing Email">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="company_phone" label="Contact Phone">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="company_address" label="Registered Office Address">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveCompany} loading={loading} style={{ backgroundColor: '#4f46e5' }}>
            Save Company Info
          </Button>
        </Form>
      ),
    },
    {
      key: 'finance',
      label: (
        <span>
          <DollarOutlined /> Finance & Currency
        </span>
      ),
      children: (
        <Form form={financeForm} layout="vertical" style={{ maxWidth: 700 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="currency_symbol" label="Currency Symbol" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: '$ (Dollar)', value: '$' },
                    { label: '₹ (Rupee)', value: '₹' },
                    { label: '€ (Euro)', value: '€' },
                    { label: '£ (Pound)', value: '£' },
                    { label: 'A$ (AUD)', value: 'A$' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="currency_code" label="Currency Code" rules={[{ required: true }]}>
                <Select
                  options={[
                    { label: 'USD', value: 'USD' },
                    { label: 'INR', value: 'INR' },
                    { label: 'EUR', value: 'EUR' },
                    { label: 'GBP', value: 'GBP' },
                    { label: 'AUD', value: 'AUD' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="invoice_prefix" label="Invoice Prefix">
                <Input placeholder="INV-2026-" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="quote_prefix" label="Quote Prefix">
                <Input placeholder="QT-2026-" />
              </Form.Item>
            </Col>
          </Row>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveFinance} loading={loading} style={{ backgroundColor: '#4f46e5' }}>
            Save Financial Settings
          </Button>
        </Form>
      ),
    },
    {
      key: 'security',
      label: (
        <span>
          <LockOutlined /> Admin Profile & Security
        </span>
      ),
      children: (
        <div style={{ maxWidth: 700 }}>
          <h4 style={{ fontSize: 16, marginBottom: 16 }}>Profile Information</h4>
          <Form form={profileForm} layout="vertical">
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="name" label="First Name" rules={[{ required: true }]}>
                  <Input />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="surname" label="Last Name">
                  <Input />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item name="email" label="Admin Login Email" rules={[{ required: true, type: 'email' }]}>
              <Input />
            </Form.Item>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveProfile} loading={loading} style={{ backgroundColor: '#4f46e5', marginBottom: 30 }}>
              Update Profile
            </Button>
          </Form>

          <h4 style={{ fontSize: 16, marginBottom: 16, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>Change Password</h4>
          <Form form={passwordForm} layout="vertical">
            <Form.Item name="currentPassword" label="Current Password" rules={[{ required: true }]}>
              <Input.Password placeholder="Default: admin123" />
            </Form.Item>
            <Form.Item name="newPassword" label="New Password (min 6 characters)" rules={[{ required: true, min: 6 }]}>
              <Input.Password />
            </Form.Item>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleChangePassword} loading={loading} style={{ backgroundColor: '#10b981' }}>
              Change Password
            </Button>
          </Form>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
          System Settings & Preferences
        </h2>
        <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
          Customize company identity, currency formatting, prefixes, and administrator access.
        </p>
      </div>

      <div className="whiteBox shadow pad25">
        <Tabs items={tabItems} />
      </div>
    </div>
  );
}

