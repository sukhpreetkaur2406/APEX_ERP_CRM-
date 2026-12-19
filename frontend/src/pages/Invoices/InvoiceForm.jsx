import React, { useState, useEffect } from 'react';
import {
  Form,
  Input,
  Button,
  Select,
  DatePicker,
  InputNumber,
  Row,
  Col,
  Table,
  Space,
  Card,
  Divider,
  message,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  ArrowLeftOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { request } from '../../api/axiosClient';
import { useMoney, useAppContext } from '../../context/AppContext';

export default function InvoiceForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [form] = Form.useForm();
  const [clients, setClients] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const { moneyFormatter, money_format_settings } = useMoney();
  const { settings } = useAppContext();

  const [items, setItems] = useState([
    { id: '1', name: '', description: '', quantity: 1, price: 0, total: 0 },
  ]);
  const [taxRate, setTaxRate] = useState(10);
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    const initData = async () => {
      try {
        const [clRes, prRes] = await Promise.all([
          request.listAll({ entity: 'client' }),
          request.list({ entity: 'product' }),
        ]);
        if (clRes.success) setClients(clRes.result || []);
        if (prRes.success) setProducts(prRes.result || []);

        if (isEdit) {
          const invRes = await request.read({ entity: 'invoice', id });
          if (invRes.success && invRes.result) {
            const inv = invRes.result;
            form.setFieldsValue({
              client: inv.client,
              number: inv.number,
              date: dayjs(inv.date),
              dueDate: dayjs(inv.dueDate),
              status: inv.status,
              notes: inv.notes,
              terms: inv.terms,
            });
            if (inv.items && inv.items.length > 0) {
              setItems(inv.items);
            }
            if (inv.taxRate !== undefined) setTaxRate(inv.taxRate);
            if (inv.discount !== undefined) setDiscount(inv.discount);
          }
        } else {
          form.setFieldsValue({
            date: dayjs(),
            dueDate: dayjs().add(30, 'day'),
            status: 'sent',
            notes: 'Thank you for partnering with Apex Solutions.',
            terms: 'Payment due within 30 days of invoice date.',
          });
        }
      } catch (e) {
        message.error('Failed to initialize form');
      }
    };

    initData();
  }, [id, isEdit]);

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;

    if (field === 'quantity' || field === 'price') {
      const q = Number(updated[index].quantity) || 0;
      const p = Number(updated[index].price) || 0;
      updated[index].total = q * p;
    }

    setItems(updated);
  };

  const handleProductSelect = (index, productId) => {
    const prod = products.find((p) => p.id === productId);
    if (prod) {
      const updated = [...items];
      updated[index].name = prod.name;
      updated[index].description = prod.description;
      updated[index].price = prod.price;
      const q = Number(updated[index].quantity) || 1;
      updated[index].total = q * prod.price;
      setItems(updated);
    }
  };

  const addItemRow = () => {
    setItems([
      ...items,
      { id: `item-${Date.now()}`, name: '', description: '', quantity: 1, price: 0, total: 0 },
    ]);
  };

  const removeItemRow = (index) => {
    if (items.length <= 1) {
      message.warning('At least one line item is required.');
      return;
    }
    const updated = items.filter((_, idx) => idx !== index);
    setItems(updated);
  };

  // Calculations
  const subtotal = items.reduce((acc, it) => acc + (Number(it.total) || 0), 0);
  const taxAmount = Math.round(((subtotal * Number(taxRate)) / 100) * 100) / 100;
  const grandTotal = Math.max(0, subtotal + taxAmount - Number(discount || 0));

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!items.some((i) => i.name && i.price > 0)) {
        message.error('Please enter at least one item with a valid name and price.');
        return;
      }

      setLoading(true);
      const payload = {
        ...values,
        date: values.date.format('YYYY-MM-DD'),
        dueDate: values.dueDate.format('YYYY-MM-DD'),
        items,
        taxRate,
        discount,
      };

      if (isEdit) {
        const res = await request.update({
          entity: 'invoice',
          id,
          jsonData: payload,
        });
        if (res.success) {
          message.success('Invoice updated successfully!');
          navigate(`/invoice/read/${id}`);
        }
      } else {
        const res = await request.create({
          entity: 'invoice',
          jsonData: payload,
        });
        if (res.success) {
          message.success('Invoice generated successfully!');
          navigate(`/invoice/read/${res.result.id}`);
        }
      }
    } catch (err) {
      console.error(err);
      message.error(err.message || 'Error saving invoice');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/invoice')}>
            Back
          </Button>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            {isEdit ? 'Edit Invoice' : 'Create New Invoice'}
          </h2>
        </Space>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          onClick={handleSubmit}
          loading={loading}
          style={{ backgroundColor: '#4f46e5' }}
        >
          {isEdit ? 'Save Changes' : 'Generate Invoice'}
        </Button>
      </div>

      <Form form={form} layout="vertical">
        {/* Top Card: Meta Information */}
        <div className="whiteBox shadow pad25" style={{ marginBottom: 24 }}>
          <Row gutter={24}>
            <Col xs={24} md={8}>
              <Form.Item
                name="client"
                label="Select Client"
                rules={[{ required: true, message: 'Please select a client' }]}
              >
                <Select
                  showSearch
                  placeholder="Choose customer..."
                  optionFilterProp="children"
                  options={clients.map((c) => ({
                    label: `${c.name} (${c.company})`,
                    value: c.id || c._id,
                  }))}
                />
              </Form.Item>
            </Col>

            <Col xs={24} md={5}>
              <Form.Item name="number" label="Invoice Number (optional)">
                <Input placeholder="Auto-generated if empty" />
              </Form.Item>
            </Col>

            <Col xs={12} md={4}>
              <Form.Item name="date" label="Issue Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>

            <Col xs={12} md={4}>
              <Form.Item name="dueDate" label="Due Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>

            <Col xs={24} md={3}>
              <Form.Item name="status" label="Initial Status">
                <Select
                  options={[
                    { label: 'Sent', value: 'sent' },
                    { label: 'Draft', value: 'draft' },
                    { label: 'Paid', value: 'paid' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </div>

        {/* Middle Card: Line Items */}
        <div className="whiteBox shadow pad25" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#1e293b' }}>
              Itemized Products & Services
            </h3>
            <Button type="dashed" icon={<PlusOutlined />} onClick={addItemRow}>
              Add Line Item
            </Button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                  <th style={{ padding: '12px', minWidth: '220px' }}>Item / Service</th>
                  <th style={{ padding: '12px', minWidth: '250px' }}>Description</th>
                  <th style={{ padding: '12px', width: '90px' }}>Qty</th>
                  <th style={{ padding: '12px', width: '130px' }}>Unit Price ($)</th>
                  <th style={{ padding: '12px', width: '120px', textAlign: 'right' }}>Total ($)</th>
                  <th style={{ padding: '12px', width: '60px' }}></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={item.id || index} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px' }}>
                      <Select
                        placeholder="Catalog preset..."
                        style={{ width: '100%', marginBottom: 6 }}
                        onChange={(val) => handleProductSelect(index, val)}
                        allowClear
                        options={products.map((p) => ({
                          label: `${p.name} ($${p.price})`,
                          value: p.id,
                        }))}
                      />
                      <Input
                        placeholder="Custom title..."
                        value={item.name}
                        onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                      />
                    </td>
                    <td style={{ padding: '10px' }}>
                      <Input.TextArea
                        rows={2}
                        placeholder="Detailed deliverables description..."
                        value={item.description}
                        onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                      />
                    </td>
                    <td style={{ padding: '10px' }}>
                      <InputNumber
                        min={1}
                        value={item.quantity}
                        onChange={(val) => handleItemChange(index, 'quantity', val)}
                        style={{ width: '100%' }}
                      />
                    </td>
                    <td style={{ padding: '10px' }}>
                      <InputNumber
                        min={0}
                        value={item.price}
                        onChange={(val) => handleItemChange(index, 'price', val)}
                        style={{ width: '100%' }}
                      />
                    </td>
                    <td style={{ padding: '10px', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                      {moneyFormatter({ amount: item.total || 0 })}
                    </td>
                    <td style={{ padding: '10px', textAlign: 'center' }}>
                      <Button
                        type="text"
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => removeItemRow(index)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Divider style={{ margin: '24px 0' }} />

          {/* Totals Summary */}
          <Row justify="end">
            <Col xs={24} sm={12} md={8}>
              <div style={{ background: '#f8fafc', padding: '18px', borderRadius: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <span style={{ color: '#64748b' }}>Subtotal:</span>
                  <span style={{ fontWeight: 600 }}>{moneyFormatter({ amount: subtotal })}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ color: '#64748b' }}>Tax Rate (%):</span>
                  <InputNumber
                    min={0}
                    max={100}
                    value={taxRate}
                    onChange={(val) => setTaxRate(val || 0)}
                    size="small"
                    style={{ width: 80 }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <span style={{ color: '#64748b' }}>Tax Amount:</span>
                  <span style={{ fontWeight: 600 }}>{moneyFormatter({ amount: taxAmount })}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                  <span style={{ color: '#64748b' }}>Discount ($):</span>
                  <InputNumber
                    min={0}
                    value={discount}
                    onChange={(val) => setDiscount(val || 0)}
                    size="small"
                    style={{ width: 80 }}
                  />
                </div>

                <Divider style={{ margin: '8px 0' }} />

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 800, color: '#4f46e5' }}>
                  <span>Grand Total:</span>
                  <span>{moneyFormatter({ amount: grandTotal })}</span>
                </div>
              </div>
            </Col>
          </Row>
        </div>

        {/* Bottom Card: Notes & Terms */}
        <div className="whiteBox shadow pad25">
          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item name="notes" label="Invoice Customer Note">
                <Input.TextArea rows={3} placeholder="Note to be printed on the invoice footer..." />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item name="terms" label="Terms & Conditions">
                <Input.TextArea rows={3} placeholder="Payment policies, wire details, late fee policy..." />
              </Form.Item>
            </Col>
          </Row>
        </div>
      </Form>
    </div>
  );
}

