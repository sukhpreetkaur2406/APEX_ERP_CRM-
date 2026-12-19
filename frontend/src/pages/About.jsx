import React from 'react';
import { Card, Descriptions, Tag, Row, Col, Divider } from 'antd';
import { CheckCircleFilled, CodeOutlined, DatabaseOutlined, RocketOutlined } from '@ant-design/icons';

export default function About() {
  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div className="whiteBox shadow pad25" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
              color: 'white',
              fontSize: 28,
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            A
          </div>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: 0 }}>
              Apex ERP CRM Platform
            </h2>
            <p style={{ color: '#64748b', fontSize: 14, margin: '4px 0 0' }}>
              Academic Minor Project — Next-Generation Enterprise Resource Planning & Customer Relationship Management
            </p>
          </div>
        </div>

        <Divider />

        <Descriptions title="Project Specifications" bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Project Title">Apex ERP CRM</Descriptions.Item>
          <Descriptions.Item label="Developer / Author">Sukhpreet Kaur</Descriptions.Item>
          <Descriptions.Item label="System Version">1.0.0 (Enhanced Edition)</Descriptions.Item>
          <Descriptions.Item label="Frontend Stack">React 18, Vite, Ant Design 5, Recharts</Descriptions.Item>
          <Descriptions.Item label="Backend Stack">Node.js, Express, JWT, Bcrypt, RESTful APIs</Descriptions.Item>
          <Descriptions.Item label="Database Engine">Smart Dual-Mode (MongoDB + Zero-Config Embedded Local Store)</Descriptions.Item>
        </Descriptions>
      </div>

      <div className="whiteBox shadow pad25">
        <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>
          Key Architectural Enhancements Over Traditional ERPs
        </h3>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <div style={{ display: 'flex', gap: 12 }}>
              <CheckCircleFilled style={{ color: '#10b981', fontSize: 20, marginTop: 2 }} />
              <div>
                <strong style={{ color: '#1e293b' }}>Zero-Config Dual-Mode Database:</strong>
                <p style={{ color: '#64748b', fontSize: 13, margin: '2px 0 0' }}>
                  Runs instantly out of the box with embedded persistent JSON storage, or switches to MongoDB Atlas with a single .env configuration.
                </p>
              </div>
            </div>
          </Col>

          <Col xs={24} md={12}>
            <div style={{ display: 'flex', gap: 12 }}>
              <CheckCircleFilled style={{ color: '#10b981', fontSize: 20, marginTop: 2 }} />
              <div>
                <strong style={{ color: '#1e293b' }}>Interactive Financial Telemetry:</strong>
                <p style={{ color: '#64748b', fontSize: 13, margin: '2px 0 0' }}>
                  Real-time area charts tracking Invoiced Revenue, Collections, and Operating Expenses with month-by-month cash flow analysis.
                </p>
              </div>
            </div>
          </Col>

          <Col xs={24} md={12}>
            <div style={{ display: 'flex', gap: 12 }}>
              <CheckCircleFilled style={{ color: '#10b981', fontSize: 20, marginTop: 2 }} />
              <div>
                <strong style={{ color: '#1e293b' }}>1-Click Quote-to-Invoice Conversion:</strong>
                <p style={{ color: '#64748b', fontSize: 13, margin: '2px 0 0' }}>
                  Accepted estimates seamlessly convert to active invoices with all line items, tax computations, and customer associations preserved.
                </p>
              </div>
            </div>
          </Col>

          <Col xs={24} md={12}>
            <div style={{ display: 'flex', gap: 12 }}>
              <CheckCircleFilled style={{ color: '#10b981', fontSize: 20, marginTop: 2 }} />
              <div>
                <strong style={{ color: '#1e293b' }}>Real-Time Balance Recalculation:</strong>
                <p style={{ color: '#64748b', fontSize: 13, margin: '2px 0 0' }}>
                  Recording payments automatically updates unpaid invoice balances and shifts status from Unpaid &rarr; Partially Paid &rarr; Paid.
                </p>
              </div>
            </div>
          </Col>
        </Row>
      </div>
    </div>
  );
}

