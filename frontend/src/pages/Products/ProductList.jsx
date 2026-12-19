import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select, InputNumber, Tag, Space, message, Popconfirm, Row, Col } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { request } from '../../api/axiosClient';
import { useMoney } from '../../context/AppContext';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();
  const { moneyFormatter } = useMoney();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await request.list({
        entity: 'product',
        options: { q: search },
      });
      if (res.success) setProducts(res.result || []);
    } catch (e) {
      message.error('Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const openCreateModal = () => {
    setEditingItem(null);
    form.resetFields();
    form.setFieldsValue({ price: 100, taxRate: 10, stock: 20, reorderLevel: 10, category: 'Services' });
    setIsModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      if (editingItem) {
        const res = await request.update({
          entity: 'product',
          id: editingItem.id,
          jsonData: values,
        });
        if (res.success) message.success('Item updated successfully!');
      } else {
        const res = await request.create({
          entity: 'product',
          jsonData: values,
        });
        if (res.success) message.success('Item added to catalog!');
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (e) {
      message.error(e.message || 'Error saving item');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await request.delete({ entity: 'product', id });
      if (res.success) {
        message.success('Item removed.');
        fetchProducts();
      }
    } catch (e) {
      message.error(e.message || 'Could not delete item');
    }
  };

  const columns = [
    {
      title: 'Item / Service Name',
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <div>
          <div style={{ fontWeight: 700, color: '#1e293b' }}>{name}</div>
          {record.description && (
            <div style={{ fontSize: '12px', color: '#64748b' }}>{record.description}</div>
          )}
        </div>
      ),
    },
    {
      title: 'SKU / Code',
      dataIndex: 'sku',
      key: 'sku',
      render: (sku) => <Tag color="geekblue">{sku}</Tag>,
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      render: (cat) => <Tag>{cat || 'General'}</Tag>,
    },
    {
      title: 'Unit Price',
      dataIndex: 'price',
      key: 'price',
      align: 'right',
      render: (p) => <span style={{ fontWeight: 700, color: '#0f172a' }}>{moneyFormatter({ amount: p })}</span>,
    },
    {
      title: 'Stock',
      dataIndex: 'stock',
      key: 'stock',
      align: 'center',
      render: (stock, rec) => {
        const val = Number(stock) || 0;
        const reorder = Number(rec.reorderLevel) || 0;
        const color = val <= 0 ? 'error' : val <= reorder ? 'warning' : 'success';
        return <Tag color={color}>{val} units</Tag>;
      },
    },
    {
      title: 'Tax Rate',
      dataIndex: 'taxRate',
      key: 'taxRate',
      align: 'center',
      render: (tr) => <span>{tr || 0}%</span>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 110,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(record)} />
          <Popconfirm
            title="Delete this item?"
            onConfirm={() => handleDelete(record.id)}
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
            Products & Services Catalog
          </h2>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
            Maintain reusable billing line items, pricing tiers, and service packages.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={openCreateModal}
          style={{ backgroundColor: '#4f46e5' }}
        >
          Add Product / Service
        </Button>
      </div>

      <div className="whiteBox shadow pad20" style={{ marginBottom: 20 }}>
        <Input
          prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
          placeholder="Search items by name, SKU, or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
          style={{ maxWidth: 450 }}
        />
      </div>

      <div className="whiteBox shadow">
        <Table
          columns={columns}
          dataSource={products}
          rowKey={(p) => p.id}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </div>

      <Modal
        title={editingItem ? 'Edit Catalog Item' : 'Add New Item / Service'}
        open={isModalOpen}
        onOk={handleSave}
        onCancel={() => setIsModalOpen(false)}
        okText={editingItem ? 'Save Changes' : 'Create Item'}
        width={550}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="Item / Service Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. Enterprise Cloud Deployment" />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="sku" label="SKU / Identifier">
                <Input placeholder="e.g. SRV-CLD-01" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="category" label="Category">
                <Input placeholder="Engineering / Consulting / Support" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="price" label="Default Unit Price ($)" rules={[{ required: true }]}>
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="taxRate" label="Tax Rate (%)">
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="stock" label="Current Stock">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="reorderLevel" label="Reorder Alert Level">
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="Detailed Description / Scope">
            <Input.TextArea rows={3} placeholder="Default scope description for invoices..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

