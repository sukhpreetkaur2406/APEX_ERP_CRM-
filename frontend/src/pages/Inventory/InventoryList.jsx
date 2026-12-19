import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  InputNumber,
  Tag,
  Space,
  Row,
  Col,
  Statistic,
  Tabs,
  Progress,
  message,
} from 'antd';
import {
  SearchOutlined,
  SwapOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { request } from '../../api/axiosClient';
import { useMoney } from '../../context/AppContext';

export default function InventoryList() {
  const navigate = useNavigate();
  const { moneyFormatter } = useMoney();
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [form] = Form.useForm();

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const [prodRes, logRes] = await Promise.all([
        request.list({ entity: 'product', options: { q: search } }),
        request.list({ entity: 'inventoryLog' }),
      ]);
      if (prodRes.success) setProducts(prodRes.result || []);
      if (logRes.success) setLogs(logRes.result || []);
    } catch (e) {
      message.error(e.message || 'Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [search]);

  const openAdjustModal = (product) => {
    setSelectedProduct(product);
    form.resetFields();
    form.setFieldsValue({ type: 'restock', quantityChange: 10 });
    setAdjustModalOpen(true);
  };

  const handleAdjustStock = async () => {
    try {
      const values = await form.validateFields();
      const sign = ['sale', 'damaged'].includes(values.type) ? -1 : 1;
      const qty = values.type === 'adjustment' ? values.quantityChange : sign * Math.abs(values.quantityChange);
      const res = await request.adjustStock({
        productId: selectedProduct.id,
        type: values.type,
        quantityChange: qty,
        reference: values.reference || '',
        note: values.note || '',
      });
      if (res.success) {
        message.success(res.message);
        setAdjustModalOpen(false);
        fetchInventory();
      }
    } catch (e) {
      if (e?.message) message.error(e.message);
    }
  };

  const getStockStatus = (item) => {
    const stock = Number(item.stock) || 0;
    const reorder = Number(item.reorderLevel) || 0;
    if (stock <= 0) return { key: 'out', label: 'Out of Stock', color: 'error' };
    if (stock <= reorder) return { key: 'low', label: 'Low Stock', color: 'warning' };
    return { key: 'in', label: 'In Stock', color: 'success' };
  };

  const filteredProducts = products.filter((p) => {
    if (stockFilter === 'all') return true;
    return getStockStatus(p).key === stockFilter;
  });

  const totalUnits = products.reduce((s, p) => s + (Number(p.stock) || 0), 0);
  const totalValue = products.reduce((s, p) => s + (Number(p.stock) || 0) * (Number(p.price) || 0), 0);
  const lowCount = products.filter((p) => getStockStatus(p).key === 'low').length;
  const outCount = products.filter((p) => getStockStatus(p).key === 'out').length;

  const stockColumns = [
    {
      title: 'Item / SKU',
      dataIndex: 'name',
      key: 'name',
      render: (name, rec) => (
        <div>
          <div style={{ fontWeight: 700, color: '#1e293b' }}>{name}</div>
          <Tag color="geekblue" style={{ marginTop: 2 }}>{rec.sku}</Tag>
        </div>
      ),
    },
    {
      title: 'Warehouse / Location',
      dataIndex: 'warehouse',
      key: 'warehouse',
      render: (w) => w || 'Main Warehouse',
    },
    {
      title: 'Stock Level',
      key: 'level',
      width: 200,
      render: (_, rec) => {
        const stock = Number(rec.stock) || 0;
        const reorder = Number(rec.reorderLevel) || 10;
        const pct = Math.min(100, Math.round((stock / Math.max(1, reorder * 2)) * 100));
        const st = getStockStatus(rec);
        const stroke = st.key === 'out' ? '#ef4444' : st.key === 'low' ? '#f59e0b' : '#10b981';
        return (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 600 }}>
              <span>{stock} units</span>
              <span style={{ color: '#94a3b8' }}>Min: {reorder}</span>
            </div>
            <Progress percent={pct} showInfo={false} strokeColor={stroke} size="small" />
          </div>
        );
      },
    },
    {
      title: 'Inventory Value',
      key: 'value',
      align: 'right',
      render: (_, rec) => (
        <span style={{ fontWeight: 700, color: '#0f172a' }}>
          {moneyFormatter({ amount: (Number(rec.stock) || 0) * (Number(rec.price) || 0) })}
        </span>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      align: 'center',
      render: (_, rec) => {
        const st = getStockStatus(rec);
        return (
          <Tag
            color={st.color}
            icon={st.key === 'in' ? <CheckCircleOutlined /> : <WarningOutlined />}
            style={{ borderRadius: 4, fontWeight: 600 }}
          >
            {st.label}
          </Tag>
        );
      },
    },
    {
      title: 'Action',
      key: 'action',
      width: 140,
      render: (_, rec) => (
        <Button size="small" icon={<SwapOutlined />} onClick={() => openAdjustModal(rec)}>
          Adjust Stock
        </Button>
      ),
    },
  ];

  const logColumns = [
    { title: 'Date', dataIndex: 'date', key: 'date' },
    {
      title: 'Product',
      dataIndex: 'productName',
      key: 'productName',
      render: (name, rec) => (
        <div>
          <div style={{ fontWeight: 600 }}>{name}</div>
          <div style={{ fontSize: 12, color: '#94a3b8' }}>{rec.sku}</div>
        </div>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (t) => (
        <Tag color={t === 'restock' ? 'success' : t === 'sale' ? 'blue' : 'warning'} style={{ textTransform: 'capitalize' }}>
          {t}
        </Tag>
      ),
    },
    {
      title: 'Change',
      dataIndex: 'quantity',
      key: 'quantity',
      align: 'right',
      render: (q) => (
        <span style={{ fontWeight: 700, color: q >= 0 ? '#10b981' : '#ef4444' }}>
          {q >= 0 ? `+${q}` : q}
        </span>
      ),
    },
    {
      title: 'Stock (Prev → New)',
      key: 'delta',
      render: (_, rec) => `${rec.previousStock} → ${rec.newStock}`,
    },
    { title: 'Reference', dataIndex: 'reference', key: 'reference' },
    { title: 'Note', dataIndex: 'note', key: 'note' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Inventory & Stock Control
          </h2>
          <p style={{ color: '#64748b', fontSize: 13, margin: '4px 0 0' }}>
            Monitor warehouse levels, handle restocks, and audit stock movement history.
          </p>
        </div>
        <Button icon={<PlusOutlined />} type="primary" onClick={() => navigate('/product')} style={{ backgroundColor: '#4f46e5' }}>
          Manage Products
        </Button>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={12} sm={6}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Total Units On Hand" value={totalUnits} valueStyle={{ color: '#4f46e5', fontWeight: 800 }} />
          </div>
        </Col>
        <Col xs={12} sm={6}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Stock Valuation" value={moneyFormatter({ amount: totalValue })} valueStyle={{ color: '#0284c7', fontWeight: 800 }} />
          </div>
        </Col>
        <Col xs={12} sm={6}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Low Stock Alerts" value={lowCount} valueStyle={{ color: '#f59e0b', fontWeight: 800 }} />
          </div>
        </Col>
        <Col xs={12} sm={6}>
          <div className="whiteBox shadow pad20">
            <Statistic title="Out of Stock" value={outCount} valueStyle={{ color: '#ef4444', fontWeight: 800 }} />
          </div>
        </Col>
      </Row>

      <div className="whiteBox shadow pad20">
        <Tabs
          items={[
            {
              key: 'levels',
              label: `Stock Levels (${filteredProducts.length})`,
              children: (
                <>
                  <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
                    <Col xs={24} sm={16}>
                      <Input
                        prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
                        placeholder="Search by item name, SKU, or warehouse..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        allowClear
                      />
                    </Col>
                    <Col xs={24} sm={8}>
                      <Select
                        style={{ width: '100%' }}
                        value={stockFilter}
                        onChange={setStockFilter}
                        options={[
                          { label: 'All Stock Statuses', value: 'all' },
                          { label: 'In Stock', value: 'in' },
                          { label: 'Low Stock', value: 'low' },
                          { label: 'Out of Stock', value: 'out' },
                        ]}
                      />
                    </Col>
                  </Row>
                  <Table
                    columns={stockColumns}
                    dataSource={filteredProducts}
                    rowKey={(r) => r.id}
                    loading={loading}
                    pagination={{ pageSize: 8 }}
                    scroll={{ x: true }}
                  />
                </>
              ),
            },
            {
              key: 'logs',
              label: `Movement History (${logs.length})`,
              children: (
                <Table
                  columns={logColumns}
                  dataSource={logs}
                  rowKey={(r) => r.id}
                  loading={loading}
                  pagination={{ pageSize: 10 }}
                  scroll={{ x: true }}
                />
              ),
            },
          ]}
        />
      </div>

      <Modal
        title={selectedProduct ? `Adjust Stock — ${selectedProduct.name}` : 'Adjust Stock'}
        open={adjustModalOpen}
        onOk={handleAdjustStock}
        onCancel={() => setAdjustModalOpen(false)}
        okText="Apply Adjustment"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          {selectedProduct && (
            <p style={{ color: '#64748b', marginBottom: 16 }}>
              Current Stock: <strong>{selectedProduct.stock} units</strong> (SKU: {selectedProduct.sku})
            </p>
          )}
          <Form.Item name="type" label="Movement Type" rules={[{ required: true }]}>
            <Select
              options={[
                { label: 'Restock (Add Units)', value: 'restock' },
                { label: 'Sale / Dispatch (Subtract)', value: 'sale' },
                { label: 'Damaged / Write-off (Subtract)', value: 'damaged' },
                { label: 'Manual Adjustment (+/-)', value: 'adjustment' },
              ]}
            />
          </Form.Item>
          <Form.Item name="quantityChange" label="Quantity" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reference" label="Reference / PO #">
            <Input placeholder="e.g. PO-2026-099" />
          </Form.Item>
          <Form.Item name="note" label="Reason / Note">
            <Input.TextArea rows={2} placeholder="Brief note for audit trail..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

