import React, { useState, useEffect } from 'react';
import { Button, Tag, Space, Table, message, Divider, Row, Col } from 'antd';
import {
  PrinterOutlined,
  EditOutlined,
  ArrowLeftOutlined,
  ThunderboltOutlined,
  MailOutlined,
} from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { request } from '../../api/axiosClient';
import { useMoney, useAppContext } from '../../context/AppContext';

export default function QuoteDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const { moneyFormatter } = useMoney();
  const { settings } = useAppContext();

  const fetchQuote = async () => {
    setLoading(true);
    try {
      const res = await request.read({ entity: 'quote', id });
      if (res.success) setQuote(res.result);
    } catch (e) {
      message.error('Failed to load quote');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuote();
  }, [id]);

  const handleConvert = async () => {
    try {
      const res = await request.convert({ id: quote.id || quote._id });
      if (res.success) {
        message.success(res.message);
        navigate(`/invoice/read/${res.result.id}`);
      }
    } catch (e) {
      message.error(e.message || 'Conversion failed');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading || !quote) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading proposal...</div>;
  }

  const getStatusColor = (status = '') => {
    switch (status.toLowerCase()) {
      case 'accepted': return 'success';
      case 'sent': return 'processing';
      case 'declined': return 'error';
      default: return 'default';
    }
  };

  return (
    <div>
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
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/quote')}>
            Back to Quotes
          </Button>
          <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, color: '#0f172a' }}>
            Quote {quote.number}
          </h2>
          <Tag color={getStatusColor(quote.status)} style={{ textTransform: 'capitalize', fontWeight: 600 }}>
            {quote.status}
          </Tag>
        </Space>

        <Space>
          {quote.status !== 'accepted' && (
            <Button
              type="primary"
              icon={<ThunderboltOutlined />}
              onClick={handleConvert}
              style={{ backgroundColor: '#4f46e5' }}
            >
              Convert to Invoice
            </Button>
          )}
          <Button icon={<EditOutlined />} onClick={() => navigate(`/quote/update/${quote.id || quote._id}`)}>
            Edit
          </Button>
          <Button type="primary" icon={<PrinterOutlined />} onClick={handlePrint} style={{ backgroundColor: '#0284c7' }}>
            Print / PDF
          </Button>
        </Space>
      </div>

      <div
        className="printable-document whiteBox shadow"
        style={{
          background: '#ffffff',
          padding: '40px 48px',
          borderRadius: '12px',
          maxWidth: '920px',
          margin: '0 auto',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #f1f5f9', paddingBottom: 24, marginBottom: 24 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: 8 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 8,
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  color: 'white',
                  fontWeight: 800,
                  fontSize: 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                Q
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
            <h1 style={{ fontSize: 28, fontWeight: 900, color: '#0284c7', margin: 0, letterSpacing: -1 }}>
              ESTIMATE
            </h1>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#1e293b', marginTop: 4 }}>
              {quote.number}
            </div>
            <Tag color={getStatusColor(quote.status)} style={{ marginTop: 6, textTransform: 'uppercase', fontWeight: 700 }}>
              {quote.status}
            </Tag>
          </div>
        </div>

        <Row gutter={24} style={{ marginBottom: 30 }}>
          <Col span={14}>
            <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#94a3b8', marginBottom: 6 }}>
              Proposal For
            </div>
            <h3 style={{ fontSize: 17, fontWeight: 700, margin: '0 0 4px', color: '#0f172a' }}>
              {quote.clientName}
            </h3>
            {quote.clientDetails?.company && (
              <p style={{ margin: '2px 0', color: '#475569', fontWeight: 500 }}>
                {quote.clientDetails.company}
              </p>
            )}
            <p style={{ margin: '2px 0', color: '#64748b', fontSize: 13 }}>
              {quote.clientDetails?.address} {quote.clientDetails?.city ? `, ${quote.clientDetails.city}` : ''} {quote.clientDetails?.country}
            </p>
            <p style={{ margin: '2px 0', color: '#64748b', fontSize: 13 }}>
              {quote.clientDetails?.email} • {quote.clientDetails?.phone}
            </p>
          </Col>

          <Col span={10} style={{ textAlign: 'right' }}>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: '#64748b', fontSize: 13, marginRight: 12 }}>Quote Date:</span>
              <span style={{ fontWeight: 600, color: '#0f172a' }}>{quote.date}</span>
            </div>
            <div style={{ marginBottom: 8 }}>
              <span style={{ color: '#64748b', fontSize: 13, marginRight: 12 }}>Valid Until:</span>
              <span style={{ fontWeight: 600, color: '#0f172a' }}>{quote.expiryDate}</span>
            </div>
            <div>
              <span style={{ color: '#64748b', fontSize: 13, marginRight: 12 }}>Currency:</span>
              <span style={{ fontWeight: 600, color: '#0f172a' }}>{quote.currency || 'USD'}</span>
            </div>
          </Col>
        </Row>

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
              {quote.items?.map((item, idx) => (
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

        <Row justify="end" style={{ marginBottom: 30 }}>
          <Col span={10}>
            <div style={{ padding: '16px 20px', background: '#f8fafc', borderRadius: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Subtotal:</span>
                <span style={{ fontWeight: 600 }}>{moneyFormatter({ amount: quote.subtotal })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Tax ({quote.taxRate}%):</span>
                <span style={{ fontWeight: 600 }}>{moneyFormatter({ amount: quote.taxTotal })}</span>
              </div>
              {quote.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13, color: '#059669' }}>
                  <span>Discount:</span>
                  <span>-{moneyFormatter({ amount: quote.discount })}</span>
                </div>
              )}
              <Divider style={{ margin: '8px 0' }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 800, color: '#0284c7' }}>
                <span>Estimated Total:</span>
                <span>{moneyFormatter({ amount: quote.total })}</span>
              </div>
            </div>
          </Col>
        </Row>

        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 20 }}>
          {quote.notes && (
            <div style={{ marginBottom: 12 }}>
              <strong style={{ fontSize: 12, textTransform: 'uppercase', color: '#94a3b8' }}>Notes:</strong>
              <p style={{ margin: '4px 0 0', color: '#475569', fontSize: 13 }}>{quote.notes}</p>
            </div>
          )}
          {quote.terms && (
            <div>
              <strong style={{ fontSize: 12, textTransform: 'uppercase', color: '#94a3b8' }}>Validity Terms:</strong>
              <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 12 }}>{quote.terms}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

