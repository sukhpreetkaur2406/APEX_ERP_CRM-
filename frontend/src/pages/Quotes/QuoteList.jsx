import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Tabs, Tag, Space, message, Popconfirm } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  ThunderboltOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/axiosClient';
import { useMoney } from '../../context/AppContext';

export default function QuoteList() {
  const navigate = useNavigate();
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { moneyFormatter, money_format_settings } = useMoney();

  const fetchQuotes = async () => {
    setLoading(true);
    try {
      const res = await request.list({
        entity: 'quote',
        options: { q: search, status: statusFilter },
      });
      if (res.success) {
        setQuotes(res.result || []);
      }
    } catch (err) {
      message.error(err.message || 'Failed to load quotes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotes();
  }, [search, statusFilter]);

  const handleDelete = async (id) => {
    try {
      const res = await request.delete({ entity: 'quote', id });
      if (res.success) {
        message.success('Quote deleted successfully.');
        fetchQuotes();
      }
    } catch (err) {
      message.error(err.message || 'Could not delete quote');
    }
  };

  const handleConvert = async (quote) => {
    try {
      const res = await request.convert({ id: quote.id || quote._id });
      if (res.success) {
        message.success(res.message || 'Quote converted to Invoice successfully!');
        navigate(`/invoice/read/${res.result.id}`);
      }
    } catch (err) {
      message.error(err.message || 'Could not convert quote');
    }
  };

  const getStatusColor = (status = '') => {
    switch (status.toLowerCase()) {
      case 'accepted': return 'success';
      case 'sent': return 'processing';
      case 'declined': return 'error';
      case 'draft':
      default: return 'default';
    }
  };

  const tabItems = [
    { key: 'all', label: 'All Quotes' },
    { key: 'sent', label: 'Sent / Open' },
    { key: 'accepted', label: 'Accepted' },
    { key: 'draft', label: 'Draft' },
    { key: 'declined', label: 'Declined' },
  ];

  const columns = [
    {
      title: 'Quote Number',
      dataIndex: 'number',
      key: 'number',
      render: (number, record) => (
        <a
          onClick={() => navigate(`/quote/read/${record.id || record._id}`)}
          style={{ fontWeight: 700, color: '#0284c7' }}
        >
          {number}
        </a>
      ),
    },
    {
      title: 'Client Name',
      dataIndex: 'clientName',
      key: 'clientName',
      render: (name) => <span style={{ fontWeight: 600, color: '#1e293b' }}>{name}</span>,
    },
    {
      title: 'Issue Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Expiry Date',
      dataIndex: 'expiryDate',
      key: 'expiryDate',
    },
    {
      title: 'Total Amount',
      dataIndex: 'total',
      key: 'total',
      align: 'right',
      render: (total, record) => (
        <span style={{ fontWeight: 700, color: '#0f172a' }}>
          {moneyFormatter({ amount: total, currency_code: record.currency || money_format_settings?.currency_code })}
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
          {status}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 180,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EyeOutlined />}
            title="View Quote"
            onClick={() => navigate(`/quote/read/${record.id || record._id}`)}
          />
          <Button
            size="small"
            icon={<EditOutlined />}
            title="Edit Quote"
            onClick={() => navigate(`/quote/update/${record.id || record._id}`)}
          />
          {record.status !== 'accepted' && (
            <Button
              size="small"
              icon={<ThunderboltOutlined />}
              title="Convert to Invoice"
              style={{ color: '#4f46e5', borderColor: '#4f46e5' }}
              onClick={() => handleConvert(record)}
            >
              Convert
            </Button>
          )}
          <Popconfirm
            title="Delete quote?"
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
            Quotes & Estimates
          </h2>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
            Draft proposals and convert accepted quotes into invoices with 1 click.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/quote/create')}
          style={{ backgroundColor: '#0284c7' }}
        >
          New Quote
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
          placeholder="Search by quote number or client name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
          style={{ maxWidth: 450 }}
        />
      </div>

      <div className="whiteBox shadow">
        <Table
          columns={columns}
          dataSource={quotes}
          rowKey={(item) => item.id || item._id}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </div>
    </div>
  );
}

