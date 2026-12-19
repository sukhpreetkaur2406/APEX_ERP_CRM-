import React from 'react';
import { Layout, Button, Dropdown, Avatar, Tag, Modal, message } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PlusOutlined,
  UserOutlined,
  SettingOutlined,
  FileAddOutlined,
  UserAddOutlined,
  CreditCardOutlined,
  ThunderboltOutlined,
  FunnelPlotOutlined,
  ShoppingCartOutlined,
  ReloadOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';

const { Header } = Layout;

export default function AppHeader() {
  const { profile, isNavMenuClose, toggleNavMenu, resetDemoData } = useAppContext();
  const navigate = useNavigate();

  const handleResetDemo = () => {
    Modal.confirm({
      title: 'Reset Demo Workspace?',
      content: 'This will restore all sample customers, leads, orders, invoices, inventory, and employees to their default state.',
      okText: 'Reset Demo Data',
      okButtonProps: { danger: true },
      onOk: async () => {
        await resetDemoData();
        message.success('Demo data restored to defaults.');
        window.location.reload();
      },
    });
  };

  const quickActionItems = [
    {
      key: 'new-invoice',
      icon: <FileAddOutlined style={{ color: '#6366f1' }} />,
      label: 'New Invoice',
      onClick: () => navigate('/invoice/create'),
    },
    {
      key: 'new-quote',
      icon: <ThunderboltOutlined style={{ color: '#0ea5e9' }} />,
      label: 'New Quote',
      onClick: () => navigate('/quote/create'),
    },
    {
      key: 'new-order',
      icon: <ShoppingCartOutlined style={{ color: '#f59e0b' }} />,
      label: 'New Sales Order',
      onClick: () => navigate('/sales?action=create'),
    },
    {
      key: 'new-lead',
      icon: <FunnelPlotOutlined style={{ color: '#ec4899' }} />,
      label: 'Add Lead',
      onClick: () => navigate('/leads?action=create'),
    },
    {
      key: 'new-customer',
      icon: <UserAddOutlined style={{ color: '#10b981' }} />,
      label: 'Add Customer',
      onClick: () => navigate('/customer?action=create'),
    },
    {
      key: 'new-payment',
      icon: <CreditCardOutlined style={{ color: '#8b5cf6' }} />,
      label: 'Record Payment',
      onClick: () => navigate('/payment?action=create'),
    },
  ];

  const userMenuItems = [
    {
      key: 'user-info',
      disabled: true,
      label: (
        <div style={{ padding: '4px 0' }}>
          <div style={{ fontWeight: 600, color: '#1e293b' }}>
            {profile?.name || 'Demo Admin'}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b' }}>
            {profile?.email || 'demo@apexglobal.io'}
          </div>
        </div>
      ),
    },
    { type: 'divider' },
    {
      key: 'reports',
      icon: <BarChartOutlined />,
      label: 'Reports & Analytics',
      onClick: () => navigate('/reports'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Workspace Settings',
      onClick: () => navigate('/settings'),
    },
    {
      key: 'reset',
      icon: <ReloadOutlined />,
      danger: true,
      label: 'Reset Demo Data',
      onClick: handleResetDemo,
    },
  ];

  return (
    <Header className="app-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Button
          type="text"
          icon={isNavMenuClose ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={toggleNavMenu}
          style={{ fontSize: '18px', width: 40, height: 40 }}
        />
        <Tag color="geekblue" style={{ borderRadius: 12, padding: '2px 10px', fontWeight: 600 }}>
          Apex ERP CRM
        </Tag>
        <Tag color="green" style={{ borderRadius: 12, padding: '2px 10px', fontWeight: 600 }}>
          Live Demo
        </Tag>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Dropdown menu={{ items: quickActionItems }} placement="bottomRight" trigger={['click']}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            style={{
              borderRadius: '8px',
              backgroundColor: '#4f46e5',
              boxShadow: '0 2px 8px rgba(79, 70, 229, 0.25)',
            }}
          >
            Create
          </Button>
        </Dropdown>

        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <Avatar
              style={{ backgroundColor: '#6366f1' }}
              icon={<UserOutlined />}
            />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>
                {profile?.name || 'Demo Admin'}
              </span>
              <span style={{ fontSize: '11px', color: '#64748b' }}>
                {profile?.role || 'Live Demo'}
              </span>
            </div>
          </div>
        </Dropdown>
      </div>
    </Header>
  );
}
