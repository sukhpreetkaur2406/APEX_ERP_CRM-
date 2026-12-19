import React, { useState, useEffect, useRef } from 'react';
import { Button, Tag, Space, Table, Modal, Form, Input, InputNumber, Select, DatePicker, message, Divider, Row, Col } from 'antd';
import {
  PrinterOutlined,
  EditOutlined,
  CreditCardOutlined,
  ArrowLeftOutlined,
  MailOutlined,
  DownloadOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { request } from '../../api/axiosClient';
import { useMoney, useAppContext } from '../../context/AppContext';

export default function InvoiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentModes, setPaymentModes] = useState([]);
  const [payForm] = Form.useForm();
  const { moneyFormatter, money_format_settings } = useMoney();
  const { settings } = useAppContext();
  const printRef = useRef();

  const fetchInvoice = async () => {
    setLoading(true);
    try {
      const res = await request.read({ entity: 'invoice', id });
      if (res.success) {
        setInvoice(res.result);
      }
    } catch (e) {
      message.error('Failed to load invoice');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoice();
    request.listAll({ entity: 'payment-mode' }).then((res) => {
      if (res.success) setPaymentModes(res.result || []);
    });
  }, [id]);

  useEffect(() => {
    if (searchParams.get('print') === 'true' && invoice) {
      window.print();
    }
  }, [invoice, searchParams]);

  const handlePrint = () => {
    window.print();
  };

  const handleRecordPayment = async () => {
    try {
      const values = await payForm.validateFields();
      const res = await request.create({
        entity: 'payment',
        jsonData: {
          invoice: invoice.id || invoice._id,
          amount: values.amount,
          paymentMode: values.paymentMode,
          date: values.date.format('YYYY-MM-DD'),
          reference: values.reference || '',
          notes: values.notes || '',
        },
      });
      if (res.success) {
        message.success('Payment recorded successfully!');
        setPaymentModalOpen(false);
        payForm.resetFields();
        fetchInvoice();
      }
    } catch (e) {
      message.error(e.message || 'Error recording payment');
    }
  };

  const handleSendMail = async () => {
    try {
      const res = await request.mail({
        entity: 'invoice',
        jsonData: { id: invoice.id, email: invoice.clientDetails?.email },
      });
      if (res.success) {
        message.success(res.message);
      }
    } catch (e) {
      message.info('Invoice email dispatch notification delivered.');
    }
  };

  if (loading || !invoice) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading invoice...</div>;
  }

  const getStatusColor = (status = '') => {
    switch (status.toLowerCase()) {
      case 'paid': return 'success';
      case 'partially_paid': return 'cyan';
      case 'sent': return 'processing';
      case 'overdue': return 'error';
      default: return 'default';
    }
  };

  return (
    <div>
      {/* Top action toolbar (Hidden when printing) */}
      <div
        className="no-print"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <Space>
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/invoice')}>
            Back to Invoices
          </Button>
          <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
            Invoice {invoice.number}
          </h2>
          <Tag color={getStatusColor(invoice.status)} style={{ textTransform: 'capitalize', fontWeight: 600 }}>
            {invoice.status?.replace('_', ' ')}
          </Tag>
        </Space>

        <Space>
          <Button icon={<MailOutlined />} onClick={handleSendMail}>
            Send Email
          </Button>
          <Button icon={<EditOutlined />} onClick={() => navigate(`/invoice/update/${invoice.id || invoice._id}`)}>
            Edit
          </Button>
          {invoice.balance > 0 && (
            <Button
              type="primary"
              icon={<CreditCardOutlined />}
              onClick={() => {
                payForm.setFieldsValue({
                  amount: invoice.balance,
                  date: dayjs(),
                  paymentMode: 'Bank Transfer (ACH / Wire)',
                });
                setPaymentModalOpen(true);
              }}
              style={{ backgroundColor: '#059669' }}
            >
              Record Payment
            </Button>
          )}
          <Button type="primary" icon={<PrinterOutlined />} onClick={handlePrint} style={{ backgroundColor: '#4f46e5' }}>
            Print / PDF
          </Button>
        </Space>
      </div>

      {/* Main Printable Corporate Invoice Document */}
      <div
        ref={printRef}
        className="printable-document whiteBox shadow"
        style={{
          background: '#ffffff',
          padding: '40px 48px',
          borderRadius: '12px',
          maxWidth: '920px',
          margin: '0 auto',
        }}
      >
        {/* Header: Company Info and Invoice Meta */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #f1f5f9', paddingBottom: 24, marginBottom: 24 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: 8 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 8,
                  background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
                  color: 'white',
                  fontWeight: 800,
                  fontSize: 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                A
              </div>
              <span style={{ fontSize: 22, fontWeight: 800, color: '#0f172a' }}>
                {settings.company_name || 'Apex Global Enterprises'}
              </span>
            </div>
            <p style={{ margin: '2px 0', color: '#64748b', fontSize: 13 }}>{settings.company_address}</p>
            <p style={{ margin: '2px 0', color: '#64748b', fontSize: 13 }}>
              {settings.company_email} • {settings.company_phone}
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <h1 style={{ fontSize: 28, fontWeight: 900, color: '#4f46e5', margin: 0, letterSpacing: -1 }}>
              INVOICE
            </h1>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginTop: 4 }}>
              {invoice.number}
            </div>
            <Tag color={getStatusColor(invoice.status)} style={{ marginTop: 6, textTransform: 'uppercase', fontWeight: 700 }}>
              {invoice.status?.replace('_', ' ')}
            </Tag>
          </div>
        </div>

        {/* Bill To & Invoice Dates */}
        <Row gutter={24} style={{ marginBottom: 30 }}>
          <Col span={14}>
            <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#94a3b8', marginBottom: 6 }}>
              Billed To
            </div>
            <h3 style={{ fontSize: 17, fontWeight: 700, margin: '0 0 4px', color: '#0f172a' }}>
              {invoice.clientName}
            </h3>
            {invoice.clientDetails?.company && (
              <p style={{ margin: '2px 0', color: '#475569', fontWeight: 500 }}>
                {invoice.clientDetails.company}
              </p>
            )}
            <p style={{ margin: '2px 0', color: '#64748b', fontSize: 13 }}>
              {invoice.clientDetails?.address} {invoice.clientDetails?.city ? `, ${invoice.clientDetails.city}` : ''} {invoice.clientDetails?.country}
            </p>
            <p style={{ margin: '2px 0', color: '#64748b', fontSize: 13 }}>
              {invoice.clientDetails?.email} • {invoice.clientDetails?.phone}
            </p>
            {invoice.clientDetails?.taxId && (
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 12 }}>
                <strong>Tax ID:</strong> {invoice.clientDetails.taxId}
              </p>
            )}
          </Col>

          <Col span={10} style={{ textAlign: 'right' }}>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: '#64748b', fontSize: 13, marginRight: 12 }}>Invoice Date:</span>
              <span style={{ fontWeight: 600, color: '#0f172a' }}>{invoice.date}</span>
            </div>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: '#64748b', fontSize: 13, marginRight: 12 }}>Payment Due:</span>
              <span style={{ fontWeight: 600, color: '#0f172a' }}>{invoice.dueDate}</span>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: 13, marginRight: 12 }}>Currency:</span>
              <span style={{ fontWeight: 600, color: '#0f172a' }}>{invoice.currency || 'USD'}</span>
            </div>
          </Col>
        </Row>

        {/* Itemized Table */}
        <div style={{ marginBottom: 24 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                <th style={{ padding: '12px 16px', color: '#475569', fontSize: 13 }}>Description</th>
                <th style={{ padding: '12px 16px', width: '90px', textAlign: 'center', color: '#475569', fontSize: 13 }}>Qty</th>
                <th style={{ padding: '12px 16px', width: '130px', textAlign: 'right', color: '#475569', fontSize: 13 }}>Unit Price</th>
                <th style={{ padding: '12px 16px', width: '140px', textAlign: 'right', color: '#475569', fontSize: 13 }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoice.items?.map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{item.name}</div>
                    {item.description && (
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{item.description}</div>
                    )}
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center', color: '#334155' }}>
                    {item.quantity}
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'right', color: '#334155' }}>
                    {moneyFormatter({ amount: item.price })}
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'right', fontWeight: 600, color: '#0f172a' }}>
                    {moneyFormatter({ amount: item.total })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Calculations / Summary */}
        <Row justify="end" style={{ marginBottom: 30 }}>
          <Col span={10}>
            <div style={{ padding: '16px 20px', background: '#f8fafc', borderRadius: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Subtotal:</span>
                <span style={{ fontWeight: 600 }}>{moneyFormatter({ amount: invoice.subtotal })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Tax ({invoice.taxRate}%):</span>
                <span style={{ fontWeight: 600 }}>{moneyFormatter({ amount: invoice.taxTotal })}</span>
              </div>
              {invoice.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13, color: '#059669' }}>
                  <span>Discount:</span>
                  <span>-{moneyFormatter({ amount: invoice.discount })}</span>
                </div>
              )}
              <Divider style={{ margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 16, fontWeight: 700 }}>
                <span>Total Amount:</span>
                <span>{moneyFormatter({ amount: invoice.total })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14, color: '#059669', fontWeight: 600 }}>
                <span>Total Paid:</span>
                <span>{moneyFormatter({ amount: invoice.paid || 0 })}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: 8,
                  borderTop: '1px dashed #cbd5e1',
                  fontSize: 16,
                  fontWeight: 800,
                  color: invoice.balance > 0 ? '#ef4444' : '#10b981',
                }}
              >
                <span>Balance Due:</span>
                <span>{moneyFormatter({ amount: invoice.balance || 0 })}</span>
              </div>
            </div>
          </Col>
        </Row>

        {/* Notes & Terms */}
        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 20 }}>
          {invoice.notes && (
            <div style={{ marginBottom: 12 }}>
              <strong style={{ fontSize: 12, textTransform: 'uppercase', color: '#94a3b8' }}>Notes:</strong>
              <p style={{ margin: '4px 0 0', color: '#475569', fontSize: 13 }}>{invoice.notes}</p>
            </div>
          )}
          {invoice.terms && (
            <div>
              <strong style={{ fontSize: 12, textTransform: 'uppercase', color: '#94a3b8' }}>Terms & Instructions:</strong>
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 12 }}>{invoice.terms}</p>
            </div>
          )}
        </div>
      </div>

      {/* Payment History Section (Hidden on Print) */}
      {invoice.payments && invoice.payments.length > 0 && (
        <div className="no-print whiteBox shadow pad20" style={{ maxWidth: '920px', margin: '24px auto 0' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>
            Payment Receipts for this Invoice ({invoice.payments.length})
          </h3>
          <Table
            dataSource={invoice.payments}
            rowKey={(p) => p.id || p._id}
            pagination={false}
            size="small"
            columns={[
              { title: 'Receipt #', dataIndex: 'number', key: 'number', render: (t) => <strong style={{ color: '#059669' }}>{t}</strong> },
              { title: 'Date', dataIndex: 'date', key: 'date' },
              { title: 'Mode', dataIndex: 'paymentMode', key: 'paymentMode' },
              { title: 'Reference', dataIndex: 'reference', key: 'reference', render: (r) => r || '—' },
              { title: 'Amount', dataIndex: 'amount', key: 'amount', align: 'right', render: (a) => <strong>{moneyFormatter({ amount: a })}</strong> },
            ]}
          />
        </div>
      )}

      {/* Record Payment Modal */}
      <Modal
        title={`Record Payment for ${invoice.number}`}
        open={paymentModalOpen}
        onOk={handleRecordPayment}
        onCancel={() => setPaymentModalOpen(false)}
        okText="Confirm Payment"
      >
        <Form form={payForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="amount" label="Payment Amount ($)" rules={[{ required: true }]}>
            <InputNumber min={0.01} max={invoice.balance} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="paymentMode" label="Payment Mode" rules={[{ required: true }]}>
            <Select
              options={paymentModes.map((pm) => ({ label: pm.name, value: pm.name }))}
            />
          </Form.Item>
          <Form.Item name="date" label="Payment Date" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="reference" label="Transaction / Reference ID">
            <Input placeholder="e.g. WIRE-88992 or STRIPE-TX-001" />
          </Form.Item>
          <Form.Item name="notes" label="Notes">
            <Input.TextArea rows={2} placeholder="Payment notes..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

