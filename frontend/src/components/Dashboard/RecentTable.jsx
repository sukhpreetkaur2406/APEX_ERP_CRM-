import React from 'react';
import { Table, Dropdown, Tag, Button } from 'antd';
import { EllipsisOutlined, EyeOutlined, EditOutlined, PrinterOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useMoney } from '../../context/AppContext';

export default function RecentTable({ entity, dataSource = [], isLoading = false, onRefresh }) {
  const navigate = useNavigate();
  const { moneyFormatter, money_format_settings } = useMoney();

  const getStatusColor = (status = '') => {
    switch (status.toLowerCase()) {
      case 'paid':
      case 'accepted':
        return 'success';
      case 'sent':
        return 'processing';
      case 'partially_paid':
        return 'cyan';
      case 'overdue':
      case 'declined':
        return 'error';
      case 'draft':
      default:
        return 'default';
    }
  };

  const getMenuItems = (record) => [
    {
      key: 'read',
      label: 'View Details',
      icon: <EyeOutlined />,
      onClick: () => navigate(`/${entity}/read/${record.id || record._id}`),
    },
    {
      key: 'edit',
      label: 'Edit',
      icon: <EditOutlined />,
      onClick: () => navigate(`/${entity}/update/${record.id || record._id}`),
    },
    {
      key: 'print',
      label: 'Print / PDF',
      icon: <PrinterOutlined />,
      onClick: () => navigate(`/${entity}/read/${record.id || record._id}?print=true`),
    },
  ];

  const columns = [
    {
      title: 'Number',
      dataIndex: 'number',
      key: 'number',
      render: (text, record) => (
        <a
          onClick={() => navigate(`/${entity}/read/${record.id || record._id}`)}
          style={{ fontWeight: 600, color: '#4f46e5' }}
        >
          {text}
        </a>
      ),
    },
    {
      title: 'Client',
      dataIndex: 'client',
      key: 'client',
      render: (val, record) => (
        <span style={{ fontWeight: 500, color: '#334155' }}>
          {typeof val === 'object' ? val?.name : record.clientName || 'Acme Client'}
        </span>
      ),
    },
    {
      title: 'Total',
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
        <Tag color={getStatusColor(status)} style={{ textTransform: 'capitalize', borderRadius: 4, fontWeight: 600 }}>
          {status ? status.replace('_', ' ') : 'Draft'}
        </Tag>
      ),
    },
    {
      title: '',
      key: 'action',
      width: 50,
      render: (_, record) => (
        <Dropdown menu={{ items: getMenuItems(record) }} trigger={['click']} placement="bottomRight">
          <Button type="text" icon={<EllipsisOutlined style={{ fontSize: 20, color: '#64748b' }} />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={dataSource}
      rowKey={(item) => item.id || item._id}
      pagination={false}
      loading={isLoading}
      size="middle"
      style={{ overflowX: 'auto' }}
    />
  );
}

