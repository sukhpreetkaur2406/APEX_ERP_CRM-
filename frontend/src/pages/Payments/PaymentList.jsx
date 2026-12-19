import React, { useState, useEffect } from 'react';
import { Table, Button, Input, Modal, Form, Select, DatePicker, InputNumber, Tag, Space, message, Popconfirm, Row, Col } from 'antd';
import {
  PlusOutlined,
  SearchOutlined,
  DeleteOutlined,
  CreditCardOutlined,
  CheckCircleOutlined,
  PrinterOutlined,
} from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { request } from '../../api/axiosClient';
import { useMoney } from '../../context/AppContext';

export default function PaymentList() {
  const location = useLocation();
  const navigate = useNavigate();
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [paymentModes, setPaymentModes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form] = Form.useForm();
  const { moneyFormatter, money_format_settings } = useMoney();

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await request.list({
        entity: 'payment',
        options: { q: search },
      });
      if (res.success) setPayments(res.result || []);
    } catch (e) {
      message.error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  const loadDependencies = async () => {
    try {
      const [invRes, pmRes] = await Promise.all([
        request.listAll({ entity: 'invoice' }),
        request.listAll({ entity: 'payment-mode' }),
      ]);
      if (invRes.success) {
        // filter unpaid/partially paid
        setInvoices(invRes.result || []);
      }
      if (pmRes.success) setPaymentModes(pmRes.result || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [search]);

  useEffect(() => {
    loadDependencies();
    const params = new URLSearchParams(location.search);
    if (params.get('action') === 'create') {
      const targetInvoice = params.get('invoice');
      openModal(targetInvoice);
    }
  }, [location]);

  const openModal = (invoiceId) => {
    form.resetFields();
    if (invoiceId) {
      const inv = invoices.find((i) => i.id === invoiceId || i._id === invoiceId);
      if (inv) {
        form.setFieldsValue({
          invoice: inv.id || inv._id,
          amount: inv.balance,
          date: dayjs(),
          paymentMode: 'Bank Transfer (ACH / Wire)',
        });
      }
    } else {
      form.setFieldsValue({
        date: dayjs(),
        paymentMode: 'Bank Transfer (ACH / Wire)',
      });
    }
    setIsModalOpen(true);
  };

  const handleInvoiceChange = (invId) => {
    const inv = invoices.find((i) => i.id === invId || i._id === invId);
    if (inv) {
      form.setFieldsValue({ amount: inv.balance });
    }
  };

  const handleSavePayment = async () => {
    try {
      const values = await form.validateFields();
      const res = await request.create({
        entity: 'payment',
        jsonData: {
          invoice: values.invoice,
          amount: values.amount,
          paymentMode: values.paymentMode,
          date: values.date.format('YYYY-MM-DD'),
          reference: values.reference || '',
          notes: values.notes || '',
        },
      });

      if (res.success) {
        message.success(res.message || 'Payment recorded successfully!');
        setIsModalOpen(false);
        fetchPayments();
        loadDependencies();
      }
    } catch (e) {
      message.error(e.message || 'Error processing payment');
    }
  };

  const handleDelete = async (id) => {
    try {
      const res = await request.delete({ entity: 'payment', id });
      if (res.success) {
        message.success('Payment record removed.');
        fetchPayments();
        loadDependencies();
      }
    } catch (e) {
      message.error(e.message || 'Could not delete payment');
    }
  };

  const columns = [
    {
      title: 'Receipt #',
      dataIndex: 'number',
      key: 'number',
      render: (num) => <span style={{ fontWeight: 700, color: '#059669' }}>{num}</span>,
    },
    {
      title: 'Invoice Ref',
      dataIndex: 'invoiceNumber',
      key: 'invoiceNumber',
      render: (invNum, record) => (
        <a
          onClick={() => navigate(`/invoice/read/${record.invoice}`)}
          style={{ fontWeight: 600, color: '#4f46e5' }}
        >
          {invNum}
        </a>
      ),
    },
    {
      title: 'Client',
      dataIndex: 'clientName',
      key: 'clientName',
      render: (cName) => <span style={{ fontWeight: 600, color: '#1e293b' }}>{cName}</span>,
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
    },
    {
      title: 'Payment Method',
      dataIndex: 'paymentMode',
      key: 'paymentMode',
      render: (mode) => <Tag color="blue">{mode || 'Bank Transfer'}</Tag>,
    },
    {
      title: 'Amount Paid',
      dataIndex: 'amount',
      key: 'amount',
      align: 'right',
      render: (amt) => (
        <span style={{ fontWeight: 800, color: '#059669', fontSize: '15px' }}>
          {moneyFormatter({ amount: amt })}
        </span>
      ),
    },
    {
      title: 'Reference ID',
      dataIndex: 'reference',
      key: 'reference',
      render: (ref) => ref || <span style={{ color: '#94a3b8' }}>—</span>,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 80,
      render: (_, record) => (
        <Popconfirm
          title="Delete payment record?"
          description="This will restore the unpaid balance on the associated invoice."
          onConfirm={() => handleDelete(record.id || record._id)}
          okText="Delete"
          cancelText="Cancel"
          okButtonProps={{ danger: true }}
        >
          <Button size="small" danger icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Payments & Receipts
          </h2>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
            Track collections, wire transfers, cards, and update balances in real time.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => openModal()}
          style={{ backgroundColor: '#059669' }}
        >
          Record Payment
        </Button>
      </div>

      <div className="whiteBox shadow pad20" style={{ marginBottom: 20 }}>
        <Input
          prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
          placeholder="Search by receipt number, invoice, client, or transaction reference..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
          style={{ maxWidth: 450 }}
        />
      </div>

      <div className="whiteBox shadow">
        <Table
          columns={columns}
          dataSource={payments}
          rowKey={(p) => p.id || p._id}
          loading={loading}
          pagination={{ pageSize: 8 }}
        />
      </div>

      {/* Record Payment Modal */}
      <Modal
        title="Record Client Payment"
        open={isModalOpen}
        onOk={handleSavePayment}
        onCancel={() => setIsModalOpen(false)}
        okText="Record Payment"
        width={550}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item
            name="invoice"
            label="Select Invoice"
            rules={[{ required: true, message: 'Please select an invoice' }]}
          >
            <Select
              showSearch
              placeholder="Search invoice number..."
              onChange={handleInvoiceChange}
              options={invoices.map((inv) => ({
                label: `${inv.number} — ${inv.clientName} (Due: $${inv.balance})`,
                value: inv.id || inv._id,
              }))}
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="amount"
                label="Amount Paid ($)"
                rules={[{ required: true, message: 'Please enter amount' }]}
              >
                <InputNumber min={0.01} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="date" label="Payment Date" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} format="YYYY-MM-DD" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="paymentMode"
            label="Payment Mode"
            rules={[{ required: true }]}
          >
            <Select
              options={paymentModes.map((pm) => ({ label: pm.name, value: pm.name }))}
            />
          </Form.Item>

          <Form.Item name="reference" label="Reference / Transaction Number">
            <Input placeholder="e.g. ACH-TRANS-77291 or STRIPE-TX-002" />
          </Form.Item>

          <Form.Item name="notes" label="Internal Notes">
            <Input.TextArea rows={2} placeholder="Optional memo..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

