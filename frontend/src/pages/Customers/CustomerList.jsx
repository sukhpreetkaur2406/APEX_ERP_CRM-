import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select, Tag, Space, message, Popconfirm, Drawer, Card, Row, Col, Statistic } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  BankOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useLocation } from 'react-router-dom';
import { request } from '../../api/axiosClient';
import { useMoney } from '../../context/AppContext';

export default function CustomerList() {
  const location = useLocation();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [viewingClient, setViewingClient] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form] = Form.useForm();
  const { moneyFormatter } = useMoney();

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await request.list({
        entity: 'client',
        options: { q: search, status: statusFilter },
      });
      if (res.success) {
        setClients(res.result || []);
      }
    } catch (err) {
      message.error(err.message || 'Failed to fetch clients');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [search, statusFilter]);

  // Check URL query for trigger
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'create') {
      openCreateModal();
    }
  }, [location]);

  const openCreateModal = () => {
    setEditingClient(null);
    form.resetFields();
    form.setFieldsValue({ status: 'active', country: 'United States' });
    setIsModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingClient(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if (editingClient) {
        const res = await request.update({
          entity: 'client',
          id: editingClient.id || editingClient._id,
          jsonData: values,
        });
        if (res.success) {
          message.success('Client updated successfully!');
        }
      } else {
        const res = await request.create({
          entity: 'client',
          jsonData: values,
        });
        if (res.success) {
          message.success('Client added successfully!');
        }
      }
      setIsModalOpen(false);
      fetchClients();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await request.delete({ entity: 'client', id });
      if (res.success) {
        message.success('Client deleted successfully.');
        fetchClients();
      }
    } catch (err) {
      message.error(err.message || 'Could not delete client');
    }
  };

  const handleView = async (record) => {
    try {
      const res = await request.read({ entity: 'client', id: record.id || record._id });
      if (res.success) {
        setViewingClient(res.result);
        setDrawerOpen(true);
      }
    } catch (e) {
      setViewingClient(record);
      setDrawerOpen(true);
    }
  };

  const columns = [
    {
      title: 'Client / Company',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <div>
          <a onClick={() => handleView(record)} style={{ fontWeight: 700, color: '#1e293b' }}>
            {name}
          </a>
          {record.company && record.company !== name && (
            <div style={{ fontSize: '12px', color: '#64748b' }}>{record.company}</div>
          )}
        </div>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (email) => (
        <span style={{ color: '#475569' }}>
          <MailOutlined style={{ marginRight: 6, color: '#94a3b8' }} />
          {email || '—'}
        </span>
      ),
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone) => (
        <span style={{ color: '#475569' }}>
          <PhoneOutlined style={{ marginRight: 6, color: '#94a3b8' }} />
          {phone || '—'}
        </span>
      ),
    },
    {
      title: 'City & Country',
      key: 'location',
      render: (_, record) => (
        <span style={{ color: '#475569' }}>
          {record.city ? `${record.city}, ` : ''}{record.country || '—'}
        </span>
      ),
    },
    {
      title: 'Tax ID',
      dataIndex: 'taxId',
      key: 'taxId',
      render: (taxId) => taxId ? <Tag>{taxId}</Tag> : <span style={{ color: '#cbd5e1' }}>None</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={status === 'active' ? 'success' : 'default'} style={{ borderRadius: 4, textTransform: 'capitalize' }}>
          {status || 'active'}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 140,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => handleView(record)} />
          <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(record)} />
          <Popconfirm
            title="Delete this client?"
            description="Are you sure you want to delete this customer record?"
            onConfirm={() => handleDelete(record.id || record._id)}
            okText="Yes, Delete"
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
      {/* Header Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Customer Directory
          </h2>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
            Manage client profiles, company billing information, and history.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
          style={{ backgroundColor: '#4f46e5' }}
        >
          Add Customer
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="whiteBox shadow pad20" style={{ marginBottom: 20 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={16} md={18}>
            <Input
              prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
              placeholder="Search by client name, company, email, or phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={24} sm={8} md={6}>
            <Select
              style={{ width: '100%' }}
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { label: 'All Statuses', value: 'all' },
                { label: 'Active', value: 'active' },
                { label: 'Inactive', value: 'inactive' },
              ]}
            />
          </Col>
        </Row>
      </div>

      {/* Table */}
      <div className="whiteBox shadow">
        <Table
          columns={columns}
          dataSource={clients}
          rowKey={(item) => item.id || item._id}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </div>

      {/* Add / Edit Modal */}
      <Modal
        title={editingClient ? 'Edit Customer' : 'Add New Customer'}
        open={isModalOpen}
        onOk={handleSave}
        onCancel={() => setIsModalOpen(false)}
        okText={editingClient ? 'Save Changes' : 'Create Customer'}
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="name" label="Primary Contact / Client Name" rules={[{ required: true, message: 'Please enter contact name' }]}>
                <Input placeholder="e.g. John Doe" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="company" label="Company / Entity Name" rules={[{ required: true, message: 'Please enter company name' }]}>
                <Input placeholder="e.g. Acme Corp" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="email" label="Billing Email">
                <Input placeholder="billing@company.com" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label="Phone Number">
                <Input placeholder="+1 555-0199" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="address" label="Street Address">
            <Input placeholder="100 Innovation Blvd, Suite 200" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="city" label="City">
                <Input placeholder="San Francisco" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="country" label="Country">
                <Input placeholder="United States" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="taxId" label="Tax ID / VAT / GSTIN">
                <Input placeholder="US-12345678" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="status" label="Status">
                <Select
                  options={[
                    { label: 'Active', value: 'active' },
                    { label: 'Inactive', value: 'inactive' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Customer 360 View Drawer */}
      <Drawer
        title="Client Profile & Billing 360"
        placement="right"
        width={550}
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
      >
        {viewingClient && (
          <div>
            <div style={{ textAlign: 'center', paddingBottom: 20, borderBottom: '1px solid #f1f5f9' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: '#6366f1',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  fontWeight: 700,
                  margin: '0 auto 12px',
                }}
              >
                {viewingClient.name ? viewingClient.name.slice(0, 2).toUpperCase() : 'CL'}
              </div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                {viewingClient.name}
              </h3>
              <p style={{ margin: '4px 0 0', color: '#64748b' }}>{viewingClient.company}</p>
              <Tag color={viewingClient.status === 'active' ? 'success' : 'default'} style={{ marginTop: 8 }}>
                {viewingClient.status || 'Active'}
              </Tag>
            </div>

            <div style={{ padding: '20px 0', borderBottom: '1px solid #f1f5f9' }}>
              <h4 style={{ color: '#475569', marginBottom: 12, fontSize: '13px', textTransform: 'uppercase' }}>
                Contact & Tax Details
              </h4>
              <p><strong>Email:</strong> {viewingClient.email || '—'}</p>
              <p><strong>Phone:</strong> {viewingClient.phone || '—'}</p>
              <p><strong>Address:</strong> {viewingClient.address || '—'}, {viewingClient.city} {viewingClient.country}</p>
              <p><strong>Tax ID:</strong> {viewingClient.taxId || 'None'}</p>
            </div>

            {viewingClient.invoices && (
              <div style={{ paddingTop: 20 }}>
                <h4 style={{ color: '#475569', marginBottom: 12, fontSize: '13px', textTransform: 'uppercase' }}>
                  Invoice History ({viewingClient.invoices.length})
                </h4>
                {viewingClient.invoices.map((inv) => (
                  <div
                    key={inv.id || inv._id}
                    style={{
                      padding: '10px 14px',
                      background: '#f8fafc',
                      borderRadius: 8,
                      marginBottom: 8,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 600, color: '#4f46e5' }}>{inv.number}</span>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{inv.date}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontWeight: 700 }}>{moneyFormatter({ amount: inv.total })}</span>
                      <div>
                        <Tag color={inv.status === 'paid' ? 'success' : 'warning'} style={{ textTransform: 'capitalize', fontSize: '11px' }}>
                          {inv.status}
                        </Tag>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}

