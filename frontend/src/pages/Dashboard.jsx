import React, { useEffect, useState } from 'react';
import { Row, Col, Button, Space, Table, Tag, Timeline, message } from 'antd';
import {
  FileAddOutlined,
  ThunderboltOutlined,
  CreditCardOutlined,
  ReloadOutlined,
  DollarOutlined,
  TeamOutlined,
  IdcardOutlined,
  ShoppingCartOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { request } from '../api/axiosClient';
import { useMoney } from '../context/AppContext';
import SummaryCard from '../components/Dashboard/SummaryCard';
import PreviewCard from '../components/Dashboard/PreviewCard';
import CustomerPreviewCard from '../components/Dashboard/CustomerPreviewCard';
import RecentTable from '../components/Dashboard/RecentTable';
import RevenueChart from '../components/Dashboard/RevenueChart';

const activityColorMap = {
  order: '#0284c7',
  inventory: '#f59e0b',
  lead: '#ec4899',
  payment: '#10b981',
  invoice: '#4f46e5',
  quote: '#0ea5e9',
  client: '#10b981',
  employee: '#8b5cf6',
  expense: '#ef4444',
  settings: '#64748b',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { moneyFormatter } = useMoney();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    kpis: {
      totalRevenue: 0,
      totalCustomers: 0,
      activeCustomers: 0,
      totalEmployees: 0,
      activeEmployees: 0,
      totalOrders: 0,
      orderValue: 0,
      openLeads: 0,
      lowStockCount: 0,
    },
    invoices: { total: 0, total_undue: 0, performance: [] },
    quotes: { total: 0, performance: [] },
    payments: { total: 0 },
    clients: { active: 0, new: 0, retentionRate: 0, topClients: [] },
    recentInvoices: [],
    recentQuotes: [],
    recentTransactions: [],
    recentActivities: [],
    chartData: [],
  });

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const res = await request.dashboardSummary();
      if (res.success && res.result) {
        setData(res.result);
      }
    } catch (err) {
      console.error('Error fetching dashboard summary:', err);
      message.error('Failed to update dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const kpiCards = [
    {
      title: 'Total Revenue',
      value: moneyFormatter({ amount: data.kpis?.totalRevenue || 0 }),
      subtitle: 'Payments + Paid Orders',
      icon: <DollarOutlined />,
      bg: '#eef2ff',
      color: '#4f46e5',
      onClick: () => navigate('/reports'),
    },
    {
      title: 'Total Customers',
      value: data.kpis?.totalCustomers || 0,
      subtitle: `${data.kpis?.activeCustomers || 0} active · ${data.kpis?.openLeads || 0} open leads`,
      icon: <TeamOutlined />,
      bg: '#ecfdf5',
      color: '#10b981',
      onClick: () => navigate('/customer'),
    },
    {
      title: 'Total Employees',
      value: data.kpis?.totalEmployees || 0,
      subtitle: `${data.kpis?.activeEmployees || 0} active staff members`,
      icon: <IdcardOutlined />,
      bg: '#f5f3ff',
      color: '#7c3aed',
      onClick: () => navigate('/employees'),
    },
    {
      title: 'Total Orders',
      value: data.kpis?.totalOrders || 0,
      subtitle: `Order value ${moneyFormatter({ amount: data.kpis?.orderValue || 0 })}`,
      icon: <ShoppingCartOutlined />,
      bg: '#e0f2fe',
      color: '#0284c7',
      onClick: () => navigate('/sales'),
    },
  ];

  const txColumns = [
    {
      title: 'Reference',
      dataIndex: 'reference',
      key: 'reference',
      render: (val) => <span style={{ fontWeight: 700, color: '#1e293b' }}>{val}</span>,
    },
    {
      title: 'Description / Party',
      dataIndex: 'party',
      key: 'party',
      render: (val, rec) => (
        <div>
          <div style={{ fontWeight: 600, color: '#334155' }}>{val}</div>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>{rec.method}</div>
        </div>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type) => (
        <Tag
          color={type === 'Income' ? 'success' : 'error'}
          icon={type === 'Income' ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
          style={{ borderRadius: 4, fontWeight: 600 }}
        >
          {type}
        </Tag>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      render: (amt) => (
        <span style={{ fontWeight: 700, color: amt >= 0 ? '#059669' : '#ef4444' }}>
          {amt >= 0 ? '+' : '-'}
          {moneyFormatter({ amount: Math.abs(amt) })}
        </span>
      ),
    },
  ];

  return (
    <div>
      {/* Top Welcome & Quick Actions Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Executive Dashboard
          </h2>
          <p style={{ color: '#64748b', fontSize: '14px', margin: '4px 0 0 0' }}>
            Live interactive demo — all changes save automatically in your browser.
          </p>
        </div>

        <Space wrap>
          <Button icon={<ReloadOutlined />} onClick={fetchDashboardData} loading={loading}>
            Refresh
          </Button>
          <Button icon={<BarChartOutlined />} onClick={() => navigate('/reports')}>
            Reports
          </Button>
          <Button
            type="primary"
            icon={<FileAddOutlined />}
            onClick={() => navigate('/invoice/create')}
            style={{ backgroundColor: '#4f46e5' }}
          >
            New Invoice
          </Button>
          <Button
            icon={<ThunderboltOutlined />}
            onClick={() => navigate('/quote/create')}
            style={{ color: '#0284c7', borderColor: '#0284c7' }}
          >
            New Quote
          </Button>
          <Button
            icon={<CreditCardOutlined />}
            onClick={() => navigate('/payment')}
            style={{ color: '#059669', borderColor: '#059669' }}
          >
            Record Payment
          </Button>
        </Space>
      </div>

      {/* Primary KPI Row */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        {kpiCards.map((card) => (
          <Col key={card.title} xs={24} sm={12} lg={6}>
            <div
              className="summary-card"
              onClick={card.onClick}
              style={{ cursor: 'pointer', height: '100%' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ color: '#64748b', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                    {card.title}
                  </div>
                  <div style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', lineHeight: 1.2 }}>
                    {card.value}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 8 }}>
                    {card.subtitle}
                  </div>
                </div>
                <div
                  className="card-icon"
                  style={{ background: card.bg, color: card.color }}
                >
                  {card.icon}
                </div>
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Financial Summary Cards (Original Apex/Idurar layout) */}
      <Row gutter={[24, 24]}>
        <SummaryCard
          title="Invoices"
          prefix="Total Billed"
          isLoading={loading}
          data={data.invoices?.total}
          tagColor="#4f46e5"
        />
        <SummaryCard
          title="Quote"
          prefix="Pipeline"
          isLoading={loading}
          data={data.quotes?.total}
          tagColor="#0284c7"
        />
        <SummaryCard
          title="Paid"
          prefix="Collected"
          isLoading={loading}
          data={data.payments?.total}
          tagColor="#10b981"
        />
        <SummaryCard
          title="Unpaid"
          prefix="Not Paid"
          isLoading={loading}
          data={data.invoices?.total_undue}
          tagColor="#ef4444"
        />
      </Row>

      <div className="space30" />

      {/* Center Row: Business Performance Overview (Left 18) + Customer Statistics (Right 6) */}
      <Row gutter={[24, 24]}>
        <Col className="gutter-row w-full" xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 24 }} lg={{ span: 18 }}>
          <div className="whiteBox shadow" style={{ minHeight: 458 }}>
            <div style={{ padding: '20px 20px 0' }}>
              <h3 style={{ color: '#1e1b4b', fontSize: '17px', fontWeight: 700, margin: 0 }}>
                Business Performance Overview
              </h3>
            </div>
            <Row className="pad20" gutter={[0, 0]}>
              <PreviewCard
                title="Invoices Performance"
                isLoading={loading}
                entity="invoice"
                statistics={data.invoices?.performance?.map((p) => ({
                  tag: p.rawStatus || p.status,
                  value: p.percentage,
                }))}
              />
              <PreviewCard
                title="Quotes Performance"
                isLoading={loading}
                entity="quote"
                statistics={data.quotes?.performance?.map((p) => ({
                  tag: p.rawStatus || p.status,
                  value: p.percentage,
                }))}
              />
            </Row>
          </div>
        </Col>

        <Col className="gutter-row w-full" xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 24 }} lg={{ span: 6 }}>
          <CustomerPreviewCard
            isLoading={loading}
            activeCustomer={data.clients?.active}
            newCustomer={data.clients?.new}
            retentionRate={data.clients?.retentionRate}
            topClients={data.clients?.topClients}
          />
        </Col>
      </Row>

      <div className="space30" />

      {/* Sales Analytics & Revenue Charts */}
      <RevenueChart data={data.chartData} />

      {/* Recent Transactions & Recent Activities */}
      <Row gutter={[24, 24]} style={{ marginBottom: 30 }}>
        <Col xs={24} lg={15}>
          <div className="whiteBox shadow pad20" style={{ height: '100%' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0 8px 16px',
                borderBottom: '1px solid #f1f5f9',
                marginBottom: '12px',
              }}
            >
              <h3 style={{ color: '#1e1b4b', margin: 0, fontWeight: 700, fontSize: '17px' }}>
                Recent Transactions
              </h3>
              <Button type="link" onClick={() => navigate('/payment')}>
                View Payments &rarr;
              </Button>
            </div>
            <Table
              columns={txColumns}
              dataSource={data.recentTransactions}
              rowKey={(item) => item.id}
              pagination={false}
              loading={loading}
              size="middle"
              scroll={{ x: true }}
            />
          </div>
        </Col>

        <Col xs={24} lg={9}>
          <div className="whiteBox shadow pad20" style={{ height: '100%' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0 8px 16px',
                borderBottom: '1px solid #f1f5f9',
                marginBottom: '16px',
              }}
            >
              <h3 style={{ color: '#1e1b4b', margin: 0, fontWeight: 700, fontSize: '17px' }}>
                Recent Activities
              </h3>
              <Tag color="blue">{data.recentActivities?.length || 0} latest</Tag>
            </div>

            <Timeline
              items={(data.recentActivities || []).map((act) => ({
                color: activityColorMap[act.type] || '#4f46e5',
                children: (
                  <div>
                    <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 13 }}>
                      {act.title}
                    </div>
                    <div style={{ color: '#64748b', fontSize: 12 }}>{act.description}</div>
                    <div style={{ color: '#94a3b8', fontSize: 11, marginTop: 2 }}>
                      {dayjs(act.timestamp).format('MMM D, YYYY · h:mm A')}
                    </div>
                  </div>
                ),
              }))}
            />
          </div>
        </Col>
      </Row>

      {/* Bottom Row: Recent Invoices (12) + Recent Quotes (12) */}
      <Row gutter={[24, 24]}>
        <Col className="gutter-row w-full" xs={{ span: 24 }} lg={{ span: 12 }}>
          <div className="whiteBox shadow pad20" style={{ height: '100%' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0 8px 16px',
                borderBottom: '1px solid #f1f5f9',
                marginBottom: '12px',
              }}
            >
              <h3 style={{ color: '#1e1b4b', margin: 0, fontWeight: 700, fontSize: '17px' }}>
                Recent Invoices
              </h3>
              <Button type="link" onClick={() => navigate('/invoice')}>
                View All &rarr;
              </Button>
            </div>
            <RecentTable
              entity="invoice"
              dataSource={data.recentInvoices}
              isLoading={loading}
              onRefresh={fetchDashboardData}
            />
          </div>
        </Col>

        <Col className="gutter-row w-full" xs={{ span: 24 }} lg={{ span: 12 }}>
          <div className="whiteBox shadow pad20" style={{ height: '100%' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0 8px 16px',
                borderBottom: '1px solid #f1f5f9',
                marginBottom: '12px',
              }}
            >
              <h3 style={{ color: '#1e1b4b', margin: 0, fontWeight: 700, fontSize: '17px' }}>
                Recent Quotes
              </h3>
              <Button type="link" onClick={() => navigate('/quote')}>
                View All &rarr;
              </Button>
            </div>
            <RecentTable
              entity="quote"
              dataSource={data.recentQuotes}
              isLoading={loading}
              onRefresh={fetchDashboardData}
            />
          </div>
        </Col>
      </Row>
    </div>
  );
}
