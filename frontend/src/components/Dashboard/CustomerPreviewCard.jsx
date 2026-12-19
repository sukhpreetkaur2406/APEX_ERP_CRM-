import React from 'react';
import { Statistic, Progress, Divider, Spin, Avatar } from 'antd';
import { ArrowUpOutlined } from '@ant-design/icons';

const AVATAR_COLORS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6'];

export default function CustomerPreviewCard({
  isLoading = false,
  activeCustomer = 0,
  newCustomer = 0,
  retentionRate,
  topClients = [],
}) {
  const rate =
    retentionRate !== undefined
      ? retentionRate
      : newCustomer > 0
      ? Math.round((activeCustomer / newCustomer) * 100)
      : 0;

  return (
    <div className="whiteBox shadow" style={{ height: 458, display: 'flex', flexDirection: 'column' }}>
      <div
        className="pad20"
        style={{
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
        }}
      >
        <h3
          style={{
            color: '#1e1b4b',
            marginBottom: 20,
            marginTop: 5,
            fontSize: '17px',
            fontWeight: 700,
          }}
        >
          Customer Statistics
        </h3>

        {isLoading ? (
          <Spin />
        ) : (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Progress
              type="dashboard"
              percent={rate}
              format={() => `${activeCustomer}/${newCustomer}`}
              strokeColor={{
                '0%': '#6366f1',
                '100%': '#4338ca',
              }}
              size={135}
            />
            <p style={{ marginTop: '8px', color: '#64748b', fontSize: '13px', fontWeight: 500 }}>
              Active of Total Customers
            </p>

            <Divider style={{ margin: '14px 0' }} />

            <Statistic
              title="Active Retention Rate"
              value={rate}
              precision={0}
              valueStyle={{ color: '#10b981', fontWeight: 700, fontSize: '24px' }}
              prefix={<ArrowUpOutlined />}
              suffix="%"
            />

            <div style={{ marginTop: '16px', display: 'flex', gap: '8px', justifyContent: 'center' }}>
              <Avatar.Group max={{ count: 4 }} size="small">
                {(topClients.length > 0 ? topClients : [{ name: 'AC' }, { name: 'ND' }, { name: 'ZR' }]).map(
                  (c, idx) => (
                    <Avatar
                      key={c.id || idx}
                      style={{ backgroundColor: AVATAR_COLORS[idx % AVATAR_COLORS.length] }}
                    >
                      {(c.name || 'CL').slice(0, 2).toUpperCase()}
                    </Avatar>
                  )
                )}
              </Avatar.Group>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
