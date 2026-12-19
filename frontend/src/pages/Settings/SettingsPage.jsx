import React, { useState, useEffect } from 'react';
import { Tabs, Form, Input, Button, Select, Row, Col, Alert, Modal, Space, message } from 'antd';
import {
  SaveOutlined,
  SettingOutlined,
  DollarOutlined,
  UserOutlined,
  DatabaseOutlined,
  ReloadOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { request } from '../../api/axiosClient';
import { useAppContext } from '../../context/AppContext';

export default function SettingsPage() {
  const { settings, setSettings, profile, setProfile, refreshSettings, resetDemoData } = useAppContext();
  const [companyForm] = Form.useForm();
  const [financeForm] = Form.useForm();
  const [profileForm] = Form.useForm();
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
    });
    if (profile) {
      profileForm.setFieldsValue({
        name: profile.name,
        email: profile.email,
        role: profile.role,
      });
    }
  }, [settings, profile]);

  const handleSaveCompany = async () => {
    try {
      const values = await companyForm.validateFields();
      setLoading(true);
      const res = await request.updateSettings(values);
      if (res.success) {
        message.success('Company settings saved!');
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
        message.success('Workspace profile updated!');
        setProfile(res.result);
      }
    } catch (e) {
      message.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleExportJson = () => {
    const data = request.exportDemo();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'apex-erp-crm-demo-data.json';
    a.click();
    URL.revokeObjectURL(url);
    message.success('Exported current demo dataset to JSON.');
  };

  const handleReset = () => {
    Modal.confirm({
      title: 'Reset All Demo Data?',
      content: 'This replaces any edits stored in localStorage with the original realistic sample records.',
      okText: 'Reset Now',
      okButtonProps: { danger: true },
      onOk: async () => {
        await resetDemoData();
        message.success('Demo data reset to defaults!');
      },
    });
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
      key: 'profile',
      label: (
        <span>
          <UserOutlined /> Workspace Profile
        </span>
      ),
      children: (
        <div style={{ maxWidth: 700 }}>
          <Alert
            type="info"
            showIcon
            message="Live Demo Mode Active"
            description="Authentication is disabled so visitors can explore all modules directly without signing in."
            style={{ marginBottom: 20 }}
          />
          <Form form={profileForm} layout="vertical">
            <Form.Item name="name" label="Display Name" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="email" label="Contact Email">
                  <Input />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="role" label="Role Label">
                  <Input />
                </Form.Item>
              </Col>
            </Row>
            <Button type="primary" icon={<SaveOutlined />} onClick={handleSaveProfile} loading={loading} style={{ backgroundColor: '#4f46e5' }}>
              Save Profile
            </Button>
          </Form>
        </div>
      ),
    },
    {
      key: 'demo-data',
      label: (
        <span>
          <DatabaseOutlined /> Demo Data
        </span>
      ),
      children: (
        <div style={{ maxWidth: 700 }}>
          <Alert
            type="success"
            showIcon
            message="Browser localStorage Persistence"
            description="All records you add, edit, or delete are stored in your browser's localStorage and remain saved across page refreshes."
            style={{ marginBottom: 20 }}
          />
          <Space wrap>
            <Button icon={<DownloadOutlined />} onClick={handleExportJson}>
              Export Demo Data (JSON)
            </Button>
            <Button danger icon={<ReloadOutlined />} onClick={handleReset}>
              Reset Demo Data to Defaults
            </Button>
          </Space>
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
          Customize company identity, currency formatting, workspace profile, and local demo data.
        </p>
      </div>

      <div className="whiteBox shadow pad25">
        <Tabs items={tabItems} />
      </div>
    </div>
  );
}
