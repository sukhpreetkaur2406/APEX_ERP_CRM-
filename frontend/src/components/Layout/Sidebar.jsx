import React, { useState } from 'react';
import { Layout, Menu, Drawer, Button } from 'antd';
import { Link, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  CustomerServiceOutlined,
  FunnelPlotOutlined,
  ShoppingCartOutlined,
  ContainerOutlined,
  FileSyncOutlined,
  CreditCardOutlined,
  WalletOutlined,
  ShopOutlined,
  SettingOutlined,
  MenuOutlined,
  AppstoreOutlined,
  InboxOutlined,
  TeamOutlined,
  BarChartOutlined,
  AccountBookOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { useAppContext } from '../../context/AppContext';

const { Sider } = Layout;

export default function Sidebar() {
  const location = useLocation();
  const { isNavMenuClose } = useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);

  const getActiveKey = () => {
    const path = location.pathname;
    if (path === '/') return 'dashboard';
    const segment = path.split('/')[1];
    return segment || 'dashboard';
  };

  const menuItems = [
    {
      key: 'dashboard',
      icon: <DashboardOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/">Dashboard</Link>,
    },
    {
      key: 'customer',
      icon: <CustomerServiceOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/customer">Customers</Link>,
    },
    {
      key: 'leads',
      icon: <FunnelPlotOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/leads">Leads</Link>,
    },
    {
      key: 'sales',
      icon: <ShoppingCartOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/sales">Sales & Orders</Link>,
    },
    {
      key: 'invoice',
      icon: <ContainerOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/invoice">Invoices</Link>,
    },
    {
      key: 'quote',
      icon: <FileSyncOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/quote">Quotes / Estimates</Link>,
    },
    {
      key: 'payment',
      icon: <CreditCardOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/payment">Payments</Link>,
    },
    {
      key: 'product',
      icon: <AppstoreOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/product">Products</Link>,
    },
    {
      key: 'inventory',
      icon: <InboxOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/inventory">Inventory</Link>,
    },
    {
      key: 'employees',
      icon: <TeamOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/employees">Employees / HR</Link>,
    },
    {
      key: 'expense',
      icon: <AccountBookOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/expense">Expenses</Link>,
    },
    {
      key: 'reports',
      icon: <BarChartOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/reports">Reports</Link>,
    },
    {
      type: 'divider',
    },
    {
      key: 'payment-mode',
      icon: <WalletOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/payment-mode">Payment Modes</Link>,
    },
    {
      key: 'taxes',
      icon: <ShopOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/taxes">Taxes</Link>,
    },
    {
      key: 'settings',
      icon: <SettingOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/settings">Settings</Link>,
    },
    {
      key: 'about',
      icon: <InfoCircleOutlined style={{ fontSize: '18px' }} />,
      label: <Link to="/about">About System</Link>,
    },
  ];

  const brandLogo = (
    <Link to="/" style={{ textDecoration: 'none' }}>
      <div className="app-logo">
        <div className="logo-icon">A</div>
        {!isNavMenuClose && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="logo-text">ApexERP</span>
            <span className="logo-badge">Demo</span>
          </div>
        )}
      </div>
    </Link>
  );

  return (
    <>
      <Sider
        collapsible
        collapsed={isNavMenuClose}
        trigger={null}
        width={250}
        collapsedWidth={80}
        className="app-sider"
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'sticky',
          top: 0,
          left: 0,
          zIndex: 100,
        }}
      >
        {brandLogo}
        <Menu
          mode="inline"
          selectedKeys={[getActiveKey()]}
          items={menuItems}
          style={{ borderRight: 0, paddingTop: '12px', paddingBottom: '24px' }}
        />
      </Sider>

      <div className="mobile-trigger" style={{ display: 'none' }}>
        <Button
          type="text"
          icon={<MenuOutlined />}
          onClick={() => setMobileOpen(true)}
          style={{ fontSize: '18px' }}
        />
        <Drawer
          placement="left"
          onClose={() => setMobileOpen(false)}
          open={mobileOpen}
          styles={{ body: { padding: 0 } }}
          width={250}
        >
          {brandLogo}
          <Menu
            mode="inline"
            selectedKeys={[getActiveKey()]}
            items={menuItems}
            onClick={() => setMobileOpen(false)}
            style={{ borderRight: 0 }}
          />
        </Drawer>
      </div>
    </>
  );
}
