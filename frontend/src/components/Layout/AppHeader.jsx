import React from 'react';
import { Layout, Button, Dropdown, Avatar, Space, Tag, message } from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PlusOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  FileAddOutlined,
  UserAddOutlined,
  CreditCardOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAppContext } from '../../context/AppContext';

const { Header } = Layout;

export default function AppHeader() {
  const { user, logout } = useAuth();
  const { isNavMenuClose, toggleNavMenu } = useAppContext();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    message.success('Logged out successfully.');
    navigate('/login');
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
            {user?.name || 'Administrator'} {user?.surname || ''}
          </div>
          <div style={{ fontSize: '12px', color: '#64748b' }}>{user?.email || 'admin@admin.com'}</div>
        </div>
      ),
    },
    { type: 'divider' },
    {
      key: 'profile',
      icon: <SettingOutlined />,
      label: 'Account & Settings',
      onClick: () => navigate('/settings'),
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      danger: true,
      label: 'Logout',
      onClick: handleLogout,
    },
  ];

  return (
    <Header className="app-header">
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <Button
          type="text"
          icon={isNavMenuClose ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={toggleNavMenu}
          style={{ fontSize: '18px', width: 40, height: 40 }}
        />
        <Tag color="indigo" style={{ borderRadius: 12, padding: '2px 10px', fontWeight: 600 }}>
          Apex ERP CRM v1.0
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
              src={user?.photo}
            />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>
                {user?.name || 'Apex Admin'}
              </span>
              <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'capitalize' }}>
                {user?.role || 'Owner'}
              </span>
            </div>
          </div>
        </Dropdown>
      </div>
    </Header>
  );
}

