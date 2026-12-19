import React, { useEffect, useState } from 'react';
import { Row, Col, Button, Space, message, Tag } from 'antd';
import {
  FileAddOutlined,
  ThunderboltOutlined,
  UserAddOutlined,
  CreditCardOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { request } from '../api/axiosClient';
import SummaryCard from '../components/Dashboard/SummaryCard';
import PreviewCard from '../components/Dashboard/PreviewCard';
import CustomerPreviewCard from '../components/Dashboard/CustomerPreviewCard';
import RecentTable from '../components/Dashboard/RecentTable';
import RevenueChart from '../components/Dashboard/RevenueChart';

export default function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    invoices: { total: 0, total_undue: 0, performance: [] },
    quotes: { total: 0, performance: [] },
    payments: { total: 0 },
    clients: { active: 0, new: 0, topClients: [] },
    recentInvoices: [],
    recentQuotes: [],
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
            Live financial overview, active clients, and real-time CRM telemetry.
          </p>
        </div>

        <Space wrap>
          <Button icon={<ReloadOutlined />} onClick={fetchDashboardData} loading={loading}>
            Refresh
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

      {/* 4 Summary Cards (Exact replica of Idurar) */}
      <Row gutter={[24, 24]}>
        <SummaryCard
          title="Invoices"
          prefix="This month"
          isLoading={loading}
          data={data.invoices?.total}
          tagColor="#4f46e5"
        />
        <SummaryCard
          title="Quote"
          prefix="This month"
          isLoading={loading}
          data={data.quotes?.total}
          tagColor="#0284c7"
        />
        <SummaryCard
          title="Paid"
          prefix="This month"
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

      {/* Center Row: Performance Cards (Left 18) + Customer Preview Card (Right 6) */}
      <Row gutter={[24, 24]}>
        <Col className="gutter-row w-full" xs={{ span: 24 }} sm={{ span: 24 }} md={{ span: 24 }} lg={{ span: 18 }}>
          <div className="whiteBox shadow" style={{ height: 458 }}>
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
            topClients={data.clients?.topClients}
          />
        </Col>
      </Row>

      <div className="space30" />

      {/* Enhanced Analytics Chart */}
      <RevenueChart data={data.chartData} />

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

