import React from 'react';
import { Statistic, Progress, Divider, Spin, Avatar, Space } from 'antd';
import { ArrowUpOutlined, UserOutlined } from '@ant-design/icons';

export default function CustomerPreviewCard({
  isLoading = false,
  activeCustomer = 6,
  newCustomer = 6,
  topClients = [],
}) {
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
          Customers Overview
        </h3>

        {isLoading ? (
          <Spin />
        ) : (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Progress
              type="dashboard"
              percent={100}
              format={() => `${newCustomer}`}
              strokeColor={{
                '0%': '#6366f1',
                '100%': '#4338ca',
              }}
              size={135}
            />
            <p style={{ marginTop: '8px', color: '#64748b', fontSize: '13px', fontWeight: 500 }}>
              New Customers this Month
            </p>

            <Divider style={{ margin: '14px 0' }} />

            <Statistic
              title="Active Retention Rate"
              value={100}
              precision={0}
              valueStyle={{ color: '#10b981', fontWeight: 700, fontSize: '24px' }}
              prefix={<ArrowUpOutlined />}
              suffix="%"
            />

            <div style={{ marginTop: '16px', display: 'flex', gap: '8px', justifyContent: 'center' }}>
              <Avatar.Group maxCount={4} size="small">
                <Avatar style={{ backgroundColor: '#6366f1' }}>AC</Avatar>
                <Avatar style={{ backgroundColor: '#0ea5e9' }}>ND</Avatar>
                <Avatar style={{ backgroundColor: '#10b981' }}>ZR</Avatar>
                <Avatar style={{ backgroundColor: '#f59e0b' }}>CP</Avatar>
              </Avatar.Group>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

