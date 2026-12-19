import React from 'react';
import { Col, Progress, Spin, Tag } from 'antd';

const statusColorMap = {
  draft: '#64748b',
  sent: '#0284c7',
  pending: '#0284c7',
  unpaid: '#f59e0b',
  overdue: '#ef4444',
  partially: '#06b6d4',
  partially_paid: '#06b6d4',
  paid: '#10b981',
  declined: '#ef4444',
  accepted: '#10b981',
  expired: '#854d0e',
};

const PreviewState = ({ tag, value = 0 }) => {
  const cleanTag = tag.toLowerCase().replace('_', ' ');
  const color = statusColorMap[tag.toLowerCase()] || '#6366f1';

  return (
    <div style={{ color: '#475569', marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <span style={{ textTransform: 'capitalize', fontWeight: 600, fontSize: '13px' }}>
          <Tag color={color} style={{ marginRight: 6, borderRadius: 4 }}>
            {cleanTag}
          </Tag>
        </span>
        <span style={{ fontWeight: 700, fontSize: '13px', color: '#1e293b' }}>{value}%</span>
      </div>
      <Progress
        percent={value}
        showInfo={false}
        strokeColor={color}
        trailColor="#f1f5f9"
        size={['100%', 8]}
      />
    </div>
  );
};

export default function PreviewCard({
  title = 'Preview',
  statistics = [],
  isLoading = false,
  entity = 'invoice',
}) {
  const defaultInvoiceStats = [
    { tag: 'draft', value: 16 },
    { tag: 'sent', value: 33 },
    { tag: 'partially_paid', value: 17 },
    { tag: 'paid', value: 17 },
    { tag: 'overdue', value: 17 },
  ];

  const defaultQuoteStats = [
    { tag: 'draft', value: 25 },
    { tag: 'sent', value: 25 },
    { tag: 'accepted', value: 25 },
    { tag: 'declined', value: 25 },
  ];

  const items = statistics && statistics.length > 0
    ? statistics
    : (entity === 'invoice' ? defaultInvoiceStats : defaultQuoteStats);

  return (
    <Col
      className="gutter-row"
      xs={{ span: 24 }}
      sm={{ span: 24 }}
      md={{ span: 12 }}
      lg={{ span: 12 }}
    >
      <div className="pad20">
        <h3
          style={{
            color: '#1e1b4b',
            fontSize: '17px',
            fontWeight: 700,
            marginBottom: 24,
            marginTop: 0,
          }}
        >
          {title}
        </h3>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <Spin />
          </div>
        ) : (
          <div>
            {items.map((item, idx) => (
              <PreviewState key={idx} tag={item.tag || item.status} value={item.value !== undefined ? item.value : item.percentage} />
            ))}
          </div>
        )}
      </div>
    </Col>
  );
}

