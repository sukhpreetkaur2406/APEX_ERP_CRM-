import React, { useEffect, useState } from 'react';
import { Row, Col, Button, Statistic, Table, Tag, message } from 'antd';
import { DownloadOutlined, ReloadOutlined } from '@ant-design/icons';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { request } from '../../api/axiosClient';
import { useMoney } from '../../context/AppContext';

const PIE_COLORS = ['#4f46e5', '#0284c7', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

export default function ReportsPage() {
  const { moneyFormatter } = useMoney();
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState({
    totals: {
      totalInvoiced: 0,
      totalCollected: 0,
      totalExpenses: 0,
      netProfit: 0,
      totalOrdersValue: 0,
      inventoryValue: 0,
      annualPayroll: 0,
    },
    monthly: [],
    salesByChannel: [],
    expensesByCategory: [],
    leadFunnel: [],
    departmentStats: [],
    lowStockItems: [],
  });

  const loadReports = async () => {
    setLoading(true);
    try {
      const res = await request.reportsSummary();
      if (res.success && res.result) setReport(res.result);
    } catch (e) {
      message.error('Failed to generate reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleExportCSV = () => {
    const headers = ['Month', 'Invoiced', 'Collected', 'Orders', 'Expenses'];
    const rows = report.monthly.map((m) => [m.month, m.invoiced, m.collected, m.orders, m.expenses].join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'apex-erp-financial-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    message.success('Financial report CSV downloaded!');
  };

  const deptColumns = [
    { title: 'Department', dataIndex: 'department', key: 'department', render: (d) => <strong>{d}</strong> },
    { title: 'Headcount', dataIndex: 'headcount', key: 'headcount', align: 'center' },
    {
      title: 'Annual Payroll',
      dataIndex: 'payroll',
      key: 'payroll',
      align: 'right',
      render: (p) => moneyFormatter({ amount: p }),
    },
  ];

  const stockColumns = [
    { title: 'SKU', dataIndex: 'sku', key: 'sku', render: (s) => <Tag color="geekblue">{s}</Tag> },
    { title: 'Item', dataIndex: 'name', key: 'name' },
    { title: 'Stock', dataIndex: 'stock', key: 'stock', align: 'right', render: (s) => <strong style={{ color: '#ef4444' }}>{s}</strong> },
    { title: 'Reorder Level', dataIndex: 'reorderLevel', key: 'reorderLevel', align: 'right' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Reports & Business Analytics
          </h2>
          <p style={{ color: '#64748b', fontSize: 13, margin: '4px 0 0' }}>
            Live cross-module financial, sales, CRM pipeline, inventory, and HR analytics.
          </p>
        </div>
        <div>
          <Button icon={<ReloadOutlined />} onClick={loadReports} loading={loading} style={{ marginRight: 8 }}>
            Refresh
          </Button>
          <Button type="primary" icon={<DownloadOutlined />} onClick={handleExportCSV} style={{ backgroundColor: '#4f46e5' }}>
            Export CSV
          </Button>
        </div>
      </div>

      {/* Top Financial KPIs */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} lg={6}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Total Collected" value={moneyFormatter({ amount: report.totals.totalCollected })} valueStyle={{ color: '#10b981', fontWeight: 800 }} />
          </div>
        </Col>
        <Col xs={12} lg={6}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Total Expenses" value={moneyFormatter({ amount: report.totals.totalExpenses })} valueStyle={{ color: '#ef4444', fontWeight: 800 }} />
          </div>
        </Col>
        <Col xs={12} lg={6}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Net Cash Flow" value={moneyFormatter({ amount: report.totals.netProfit })} valueStyle={{ color: '#4f46e5', fontWeight: 800 }} />
          </div>
        </Col>
        <Col xs={12} lg={6}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Inventory Valuation" value={moneyFormatter({ amount: report.totals.inventoryValue })} valueStyle={{ color: '#0284c7', fontWeight: 800 }} />
          </div>
        </Col>
      </Row>

      {/* Charts Row 1 */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={14}>
          <div className="whiteBox shadow pad20">
            <h3 style={{ marginBottom: 16, color: '#1e1b4b', fontWeight: 700 }}>Monthly Revenue vs Expenses</h3>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={report.monthly}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(v) => moneyFormatter({ amount: v })} />
                  <Legend />
                  <Bar dataKey="invoiced" name="Invoiced" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="collected" name="Collected" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Col>
        <Col xs={24} lg={10}>
          <div className="whiteBox shadow pad20">
            <h3 style={{ marginBottom: 16, color: '#1e1b4b', fontWeight: 700 }}>Sales by Channel</h3>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={report.salesByChannel} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                    {report.salesByChannel.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => moneyFormatter({ amount: v })} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Col>
      </Row>

      {/* Charts Row 2 */}
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={12}>
          <div className="whiteBox shadow pad20">
            <h3 style={{ marginBottom: 16, color: '#1e1b4b', fontWeight: 700 }}>Lead Pipeline Funnel</h3>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={report.leadFunnel} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="stage" width={90} />
                  <Tooltip />
                  <Bar dataKey="count" name="Leads" fill="#0284c7" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Col>
        <Col xs={24} lg={12}>
          <div className="whiteBox shadow pad20">
            <h3 style={{ marginBottom: 16, color: '#1e1b4b', fontWeight: 700 }}>Expenses by Category</h3>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={report.expensesByCategory} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={85}>
                    {report.expensesByCategory.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[(i + 2) % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => moneyFormatter({ amount: v })} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Col>
      </Row>

      {/* Summary Tables */}
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <div className="whiteBox shadow pad20">
            <h3 style={{ marginBottom: 16, color: '#1e1b4b', fontWeight: 700 }}>HR Department Summary</h3>
            <Table columns={deptColumns} dataSource={report.departmentStats} rowKey="department" pagination={false} size="small" />
          </div>
        </Col>
        <Col xs={24} lg={12}>
          <div className="whiteBox shadow pad20">
            <h3 style={{ marginBottom: 16, color: '#1e1b4b', fontWeight: 700 }}>Low / Out-of-Stock Items</h3>
            <Table columns={stockColumns} dataSource={report.lowStockItems} rowKey="id" pagination={false} size="small" />
          </div>
        </Col>
      </Row>
    </div>
  );
}

