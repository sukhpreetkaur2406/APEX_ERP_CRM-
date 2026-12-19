import React, { useState } from 'react';
import { Segmented } from 'antd';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useMoney } from '../../context/AppContext';

export default function RevenueChart({ data = [] }) {
  const [view, setView] = useState('revenue');
  const { moneyFormatter } = useMoney();

  const chartData = data && data.length > 0 ? data : [];

  return (
    <div className="whiteBox shadow pad20" style={{ marginBottom: 30 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <h3 style={{ color: '#1e1b4b', fontSize: '17px', fontWeight: 700, margin: 0 }}>
            Sales Analytics & Financial Performance
          </h3>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
            {view === 'revenue'
              ? '6-month trend of Invoiced Revenue, Collections, and Operating Expenses'
              : 'Monthly comparison of Sales Orders vs Collected Revenue'}
          </p>
        </div>

        <Segmented
          value={view}
          onChange={setView}
          options={[
            { label: 'Revenue & Cash Flow', value: 'revenue' },
            { label: 'Sales Orders', value: 'orders' },
          ]}
        />
      </div>

      <div style={{ width: '100%', height: 290 }}>
        <ResponsiveContainer width="100%" height="100%">
          {view === 'revenue' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorInvoiced" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
                tickFormatter={(val) => `${Math.round(val / 1000)}k`}
              />
              <Tooltip
                formatter={(value) => moneyFormatter({ amount: value })}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
              <Legend verticalAlign="top" height={36} />
              <Area
                type="monotone"
                dataKey="invoiced"
                name="Invoiced Revenue"
                stroke="#6366f1"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorInvoiced)"
              />
              <Area
                type="monotone"
                dataKey="collected"
                name="Collections (Paid)"
                stroke="#10b981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#colorCollected)"
              />
              <Area
                type="monotone"
                dataKey="expenses"
                name="Expenses"
                stroke="#f43f5e"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorExpenses)"
              />
            </AreaChart>
          ) : (
            <BarChart data={chartData} margin={{ top: 10, right: 24, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
              <YAxis
                stroke="#94a3b8"
                tick={{ fontSize: 12 }}
                tickFormatter={(val) => `${Math.round(val / 1000)}k`}
              />
              <Tooltip
                formatter={(value) => moneyFormatter({ amount: value })}
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
              <Legend verticalAlign="top" height={36} />
              <Bar dataKey="orders" name="Sales Orders" fill="#0284c7" radius={[6, 6, 0, 0]} />
              <Bar dataKey="collected" name="Collected Revenue" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
