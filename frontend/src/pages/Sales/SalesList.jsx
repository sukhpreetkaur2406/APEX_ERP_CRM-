import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  DatePicker,
  InputNumber,
  Tag,
  Space,
  Row,
  Col,
  Statistic,
  Drawer,
  Descriptions,
  Popconfirm,
  message,
} from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import { request } from '../../api/axiosClient';
import { useMoney } from '../../context/AppContext';

const ORDER_STATUS_COLORS = {
  pending: 'warning',
  processing: 'processing',
  shipped: 'cyan',
  completed: 'success',
  cancelled: 'error',
};

const PAY_STATUS_COLORS = {
  paid: 'success',
  partial: 'cyan',
  unpaid: 'error',
};

export default function SalesList() {
  const location = useLocation();
  const { moneyFormatter } = useMoney();
  const [orders, setOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [viewingOrder, setViewingOrder] = useState(null);
  const [form] = Form.useForm();

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const [listRes, allRes, clRes, prRes] = await Promise.all([
        request.list({ entity: 'order', options: { q: search, status: statusFilter, channel: channelFilter } }),
        request.listAll({ entity: 'order' }),
        request.listAll({ entity: 'client' }),
        request.listAll({ entity: 'product' }),
      ]);
      if (listRes.success) setOrders(listRes.result || []);
      if (allRes.success) setAllOrders(allRes.result || []);
      if (clRes.success) setClients(clRes.result || []);
      if (prRes.success) setProducts(prRes.result || []);
    } catch (e) {
      message.error(e.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [search, statusFilter, channelFilter]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'create') {
      openCreateModal();
    }
  }, [location]);

  const openCreateModal = () => {
    setEditingOrder(null);
    form.resetFields();
    form.setFieldsValue({
      date: dayjs(),
      channel: 'Direct Enterprise',
      status: 'pending',
      paymentStatus: 'unpaid',
      quantity: 1,
      unitPrice: 0,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (rec) => {
    setEditingOrder(rec);
    form.setFieldsValue({
      ...rec,
      date: rec.date ? dayjs(rec.date) : dayjs(),
    });
    setIsModalOpen(true);
  };

  const handleProductChange = (prodId) => {
    const prod = products.find((p) => p.id === prodId);
    if (prod) {
      form.setFieldsValue({
        unitPrice: prod.price,
        productName: prod.name,
      });
    }
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        ...values,
        date: values.date ? values.date.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
      };
      if (editingOrder) {
        const res = await request.update({ entity: 'order', id: editingOrder.id, jsonData: payload });
        if (res.success) message.success('Order updated!');
      } else {
        const res = await request.create({ entity: 'order', jsonData: payload });
        if (res.success) message.success(res.message || 'Order created!');
      }
      setIsModalOpen(false);
      fetchOrders();
    } catch (e) {
      if (e?.message) message.error(e.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await request.delete({ entity: 'order', id });
      message.success('Order deleted.');
      fetchOrders();
    } catch (e) {
      message.error(e.message || 'Could not delete order');
    }
  };

  const totalOrderValue = allOrders.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const completedOrders = allOrders.filter((o) => o.status === 'completed').length;
  const paidOrdersValue = allOrders
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((s, o) => s + (Number(o.total) || 0), 0);

  const columns = [
    {
      title: 'Order #',
      dataIndex: 'orderNumber',
      key: 'orderNumber',
      render: (num, rec) => (
        <a onClick={() => setViewingOrder(rec)} style={{ fontWeight: 700, color: '#4f46e5' }}>
          {num}
        </a>
      ),
    },
    {
      title: 'Customer',
      dataIndex: 'clientName',
      key: 'clientName',
      render: (name) => <span style={{ fontWeight: 600, color: '#1e293b' }}>{name}</span>,
    },
    {
      title: 'Product / Service',
      dataIndex: 'productName',
      key: 'productName',
      render: (pName, rec) => (
        <div>
          <div style={{ fontWeight: 500 }}>{pName}</div>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>Qty: {rec.quantity}</div>
        </div>
      ),
    },
    {
      title: 'Channel',
      dataIndex: 'channel',
      key: 'channel',
      render: (ch) => <Tag>{ch}</Tag>,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      align: 'right',
      render: (t) => <span style={{ fontWeight: 700, color: '#0f172a' }}>{moneyFormatter({ amount: t })}</span>,
    },
    {
      title: 'Payment',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      align: 'center',
      render: (ps) => (
        <Tag color={PAY_STATUS_COLORS[ps] || 'default'} style={{ textTransform: 'capitalize', borderRadius: 4 }}>
          {ps}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      render: (st) => (
        <Tag color={ORDER_STATUS_COLORS[st] || 'default'} style={{ textTransform: 'capitalize', borderRadius: 4, fontWeight: 600 }}>
          {st}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 130,
      render: (_, rec) => (
        <Space>
          <Button size="small" icon={<EyeOutlined />} onClick={() => setViewingOrder(rec)} />
          <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(rec)} />
          <Popconfirm title="Delete order?" onConfirm={() => handleDelete(rec.id)} okButtonProps={{ danger: true }}>
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Sales & Orders Management
          </h2>
          <p style={{ color: '#64748b', fontSize: 13, margin: '4px 0 0' }}>
            Create sales orders, monitor fulfillment status, and auto-update product inventory.
          </p>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} style={{ backgroundColor: '#4f46e5' }}>
          New Sales Order
        </Button>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={8}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Total Orders" value={allOrders.length} valueStyle={{ color: '#4f46e5', fontWeight: 800 }} />
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Gross Order Value" value={moneyFormatter({ amount: totalOrderValue })} valueStyle={{ color: '#0284c7', fontWeight: 800 }} />
          </div>
        </Col>
        <Col xs={24} sm={8}>
          <div className="whiteBox shadow pad20">
            <Statistic
              title="Paid Orders Revenue"
              value={moneyFormatter({ amount: paidOrdersValue })}
              suffix={<span style={{ fontSize: 12, color: '#64748b' }}>({completedOrders} completed)</span>}
              valueStyle={{ color: '#10b981', fontWeight: 800 }}
            />
          </div>
        </Col>
      </Row>

      <div className="whiteBox shadow pad20" style={{ marginBottom: 20 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12}>
            <Input
              prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
              placeholder="Search by order number, customer, or product..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
            />
          </Col>
          <Col xs={12} sm={6}>
            <Select
              style={{ width: '100%' }}
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { label: 'All Statuses', value: 'all' },
                { label: 'Pending', value: 'pending' },
                { label: 'Processing', value: 'processing' },
                { label: 'Shipped', value: 'shipped' },
                { label: 'Completed', value: 'completed' },
                { label: 'Cancelled', value: 'cancelled' },
              ]}
            />
          </Col>
          <Col xs={12} sm={6}>
            <Select
              style={{ width: '100%' }}
              value={channelFilter}
              onChange={setChannelFilter}
              options={[
                { label: 'All Channels', value: 'all' },
                { label: 'Direct Enterprise', value: 'Direct Enterprise' },
                { label: 'Website', value: 'Website' },
                { label: 'Partner Channel', value: 'Partner Channel' },
                { label: 'Marketplace', value: 'Marketplace' },
              ]}
            />
          </Col>
        </Row>
      </div>

      <div className="whiteBox shadow">
        <Table
          columns={columns}
          dataSource={orders}
          rowKey={(r) => r.id}
          loading={loading}
          pagination={{ pageSize: 8 }}
          scroll={{ x: true }}
        />
      </div>

      <Modal
        title={editingOrder ? `Edit Order ${editingOrder.orderNumber}` : 'Create Sales Order'}
        open={isModalOpen}
        onOk={handleSave}
        onCancel={() => setIsModalOpen(false)}
        okText={editingOrder ? 'Save Changes' : 'Create Order'}
        width={600}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="client" label="Customer" rules={[{ required: true }]}>
                <Select
                  showSearch
                  optionFilterProp="label"
                  placeholder="Select customer"
                  options={clients.map((c) => ({ label: c.name, value: c.id }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="productId" label="Product / Service" rules={[{ required: true }]}>
                <Select
                  showSearch
                  optionFilterProp="label"
                  placeholder="Select item"
                  onChange={handleProductChange}
                  options={products.map((p) => ({
                    label: `${p.name} (Stock: ${p.stock ?? 0})`,
                    value: p.id,
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="quantity" label="Quantity" rules={[{ required: true }]}>
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="unitPrice" label="Unit Price" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="date" label="Order Date">
                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="channel" label="Sales Channel">
                <Select
                  options={[
                    { label: 'Direct Enterprise', value: 'Direct Enterprise' },
                    { label: 'Website', value: 'Website' },
                    { label: 'Partner Channel', value: 'Partner Channel' },
                    { label: 'Marketplace', value: 'Marketplace' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="status" label="Order Status">
                <Select
                  options={[
                    { label: 'Pending', value: 'pending' },
                    { label: 'Processing', value: 'processing' },
                    { label: 'Shipped', value: 'shipped' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'Cancelled', value: 'cancelled' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="paymentStatus" label="Payment Status">
                <Select
                  options={[
                    { label: 'Unpaid', value: 'unpaid' },
                    { label: 'Partial', value: 'partial' },
                    { label: 'Paid', value: 'paid' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={2} placeholder="Fulfillment instructions or notes..." />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title={viewingOrder ? `Order ${viewingOrder.orderNumber}` : 'Order Details'}
        width={460}
        open={Boolean(viewingOrder)}
        onClose={() => setViewingOrder(null)}
      >
        {viewingOrder && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="Order Number">{viewingOrder.orderNumber}</Descriptions.Item>
            <Descriptions.Item label="Customer">{viewingOrder.clientName}</Descriptions.Item>
            <Descriptions.Item label="Product / Service">{viewingOrder.productName}</Descriptions.Item>
            <Descriptions.Item label="Quantity">{viewingOrder.quantity}</Descriptions.Item>
            <Descriptions.Item label="Unit Price">{moneyFormatter({ amount: viewingOrder.unitPrice })}</Descriptions.Item>
            <Descriptions.Item label="Order Total">
              <strong>{moneyFormatter({ amount: viewingOrder.total })}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Sales Channel">{viewingOrder.channel}</Descriptions.Item>
            <Descriptions.Item label="Order Date">{viewingOrder.date}</Descriptions.Item>
            <Descriptions.Item label="Order Status">
              <Tag color={ORDER_STATUS_COLORS[viewingOrder.status]}>{viewingOrder.status}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Payment Status">
              <Tag color={PAY_STATUS_COLORS[viewingOrder.paymentStatus]}>{viewingOrder.paymentStatus}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Notes">{viewingOrder.notes || '—'}</Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
}

