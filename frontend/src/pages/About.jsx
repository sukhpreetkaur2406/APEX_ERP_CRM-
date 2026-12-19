import React from 'react';
import { Descriptions, Row, Col, Divider } from 'antd';
import { CheckCircleFilled } from '@ant-design/icons';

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
              Interactive Portfolio & Academic Minor Project — Live Frontend Demo Edition
            </p>
          </div>
        </div>

        <Divider />

        <Descriptions title="Project Specifications" bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Project Title">Apex ERP CRM (Live Demo)</Descriptions.Item>
          <Descriptions.Item label="Developer / Author">Sukhpreet Kaur</Descriptions.Item>
          <Descriptions.Item label="System Version">2.0.0 (Live Demo Edition)</Descriptions.Item>
          <Descriptions.Item label="Frontend Stack">React 18, Vite, Ant Design 5, Recharts</Descriptions.Item>
          <Descriptions.Item label="Data Persistence">Browser localStorage (Zero API Keys Required)</Descriptions.Item>
          <Descriptions.Item label="Hosting">Single-Project Vercel Deployment</Descriptions.Item>
        </Descriptions>
      </div>

      <div className="whiteBox shadow pad25">
        <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16, color: '#0f172a' }}>
          Included Modules & Demo Capabilities
        </h3>

        <Row gutter={[16, 16]}>
          {[
            {
              title: 'Instant Access Without Login',
              desc: 'Opens directly to the Executive Dashboard with realistic sample data and zero credential prompts.',
            },
            {
              title: 'CRM Customers & Leads Pipeline',
              desc: 'Manage customers with 360° billing drawers, track sales leads by stage, and convert leads in 1 click.',
            },
            {
              title: 'Sales, Inventory & HR Modules',
              desc: 'Create sales orders that auto-deduct warehouse stock, audit movement logs, and manage employees.',
            },
            {
              title: 'Invoicing, Quotes & Reports',
              desc: 'Convert quotes to invoices, record payments with auto-balance sync, and export CSV financial reports.',
            },
          ].map((item) => (
            <Col xs={24} md={12} key={item.title}>
              <div style={{ display: 'flex', gap: 12 }}>
                <CheckCircleFilled style={{ color: '#10b981', fontSize: 20, marginTop: 2 }} />
                <div>
                  <strong style={{ color: '#1e293b' }}>{item.title}:</strong>
                  <p style={{ color: '#64748b', fontSize: 13, margin: '2px 0 0' }}>
                    {item.desc}
                  </p>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  );
}
