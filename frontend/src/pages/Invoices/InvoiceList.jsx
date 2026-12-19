import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Tabs, Tag, Space, message, Popconfirm, Row, Col } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  CreditCardOutlined,
  PrinterOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/axiosClient';
import { useMoney } from '../../context/AppContext';

export default function InvoiceList() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { moneyFormatter, money_format_settings } = useMoney();

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const res = await request.list({
        entity: 'invoice',
        options: { q: search, status: statusFilter },
      });
      if (res.success) {
        setInvoices(res.result || []);
      }
    } catch (err) {
      message.error(err.message || 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [search, statusFilter]);

  const handleDelete = async (id) => {
    try {
      const res = await request.delete({ entity: 'invoice', id });
      if (res.success) {
        message.success('Invoice deleted successfully.');
        fetchInvoices();
      }
    } catch (err) {
      message.error(err.message || 'Could not delete invoice');
    }
  };

  const getStatusColor = (status = '') => {
    switch (status.toLowerCase()) {
      case 'paid':
        return 'success';
      case 'sent':
        return 'processing';
      case 'partially_paid':
        return 'cyan';
      case 'overdue':
        return 'error';
      case 'draft':
      default:
        return 'default';
    }
  };

  const tabItems = [
    { key: 'all', label: 'All Invoices' },
    { key: 'paid', label: 'Paid' },
    { key: 'partially_paid', label: 'Partially Paid' },
    { key: 'sent', label: 'Sent / Pending' },
    { key: 'overdue', label: 'Overdue' },
    { key: 'draft', label: 'Draft' },
  ];

  const columns = [
    {
      title: 'Invoice Number',
      dataIndex: 'number',
      key: 'number',
      render: (number, record) => (
        <a
          onClick={() => navigate(`/invoice/read/${record.id || record._id}`)}
          style={{ fontWeight: 700, color: '#4f46e5' }}
        >
          {number}
        </a>
      ),
    },
    {
      title: 'Client Name',
      dataIndex: 'clientName',
      key: 'clientName',
      render: (name, record) => (
        <div>
          <span style={{ fontWeight: 600, color: '#1e293b' }}>{name}</span>
          {record.clientEmail && (
            <div style={{ fontSize: '12px', color: '#64748b' }}>{record.clientEmail}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Issue Date',
      dataIndex: 'date',
      key: 'date',
      render: (date) => <span style={{ color: '#475569' }}>{date}</span>,
    },
    {
      title: 'Due Date',
      dataIndex: 'dueDate',
      key: 'dueDate',
      render: (dueDate, record) => {
        const isOverdue = record.status === 'overdue' || (new Date(dueDate) < new Date() && record.balance > 0);
        return (
          <span style={{ color: isOverdue ? '#ef4444' : '#475569', fontWeight: isOverdue ? 600 : 400 }}>
            {dueDate}
          </span>
        );
      },
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      align: 'right',
      render: (val, record) => (
        <span style={{ fontWeight: 700, color: '#0f172a' }}>
          {moneyFormatter({ amount: val, currency_code: record.currency || money_format_settings?.currency_code })}
        </span>
      ),
    },
    {
      title: 'Balance Due',
      dataIndex: 'balance',
      key: 'balance',
      align: 'right',
      render: (balance, record) => (
        <span
          style={{
            fontWeight: 700,
            color: balance > 0 ? '#ef4444' : '#10b981',
          }}
        >
          {moneyFormatter({ amount: balance || 0, currency_code: record.currency || money_format_settings?.currency_code })}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      render: (status) => (
        <Tag color={getStatusColor(status)} style={{ textTransform: 'capitalize', fontWeight: 600, borderRadius: 4 }}>
          {status ? status.replace('_', ' ') : 'Draft'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 170,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            title="View Details & PDF"
            onClick={() => navigate(`/invoice/read/${record.id || record._id}`)}
          />
          <Button
            size="small"
            icon={<EditOutlined />}
            title="Edit Invoice"
            onClick={() => navigate(`/invoice/update/${record.id || record._id}`)}
          />
          {record.balance > 0 && (
            <Button
              size="small"
              icon={<CreditCardOutlined />}
              title="Record Payment"
              style={{ color: '#059669', borderColor: '#059669' }}
              onClick={() => navigate(`/payment?invoice=${record.id || record._id}&action=create`)}
            />
          )}
          <Popconfirm
            title="Delete this invoice?"
            description="Are you sure you want to permanently delete this invoice?"
            onConfirm={() => handleDelete(record.id || record._id)}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{ danger: true }}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Invoices Management
          </h2>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
            Generate, customize, track and collect invoice payments.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/invoice/create')}
          style={{ backgroundColor: '#4f46e5' }}
        >
          New Invoice
        </Button>
      </div>

      <div className="whiteBox shadow pad20" style={{ marginBottom: 20 }}>
        <Tabs
          activeKey={statusFilter}
          onChange={setStatusFilter}
          items={tabItems}
          style={{ marginBottom: 12 }}
        />
        <Input
          prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
          placeholder="Search by invoice number or client name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
          style={{ maxWidth: 450 }}
        />
      </div>

      <div className="whiteBox shadow">
        <Table
          columns={columns}
          dataSource={invoices}
          rowKey={(item) => item.id || item._id}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </div>
    </div>
  );
}

