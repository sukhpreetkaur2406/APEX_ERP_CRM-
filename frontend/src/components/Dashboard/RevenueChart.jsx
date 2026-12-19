import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

export default function RevenueChart({ data = [] }) {
  const chartData = data && data.length > 0 ? data : [
    { month: 'Jun', invoiced: 18500, collected: 16200, expenses: 5400 },
    { month: 'Jul', invoiced: 22400, collected: 19800, expenses: 6100 },
    { month: 'Aug', invoiced: 26000, collected: 24500, expenses: 5800 },
    { month: 'Sep', invoiced: 28900, collected: 26100, expenses: 6700 },
    { month: 'Oct', invoiced: 34500, collected: 31200, expenses: 7200 },
    { month: 'Nov', invoiced: 15400, collected: 12800, expenses: 3100 },
  ];

  return (
    <div className="whiteBox shadow pad20" style={{ marginBottom: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h3 style={{ color: '#1e1b4b', fontSize: '17px', fontWeight: 700, margin: 0 }}>
            Financial Performance & Cash Flow
          </h3>
          <p style={{ color: '#64748b', fontSize: '13px', margin: '4px 0 0 0' }}>
            Bi-annual comparison of Total Invoiced, Collections, and Operating Expenses
          </p>
        </div>
      </div>

      <div style={{ width: '100%', height: 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorInvoiced" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="month" stroke="#94a3b8" tick={{ fontSize: 12 }} />
            <YAxis stroke="#94a3b8" tick={{ fontSize: 12 }} tickFormatter={(val) => `$${val / 1000}k`} />
            <Tooltip
              formatter={(value) => [`$${Number(value).toLocaleString()}`, '']}
              contentStyle={{ backgroundColor: '#ffffff', borderRadius: 8, border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
            />
            <Legend verticalAlign="top" height={36} />
            <Area type="monotone" dataKey="invoiced" name="Invoiced Revenue" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorInvoiced)" />
            <Area type="monotone" dataKey="collected" name="Collections (Paid)" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCollected)" />
            <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorExpenses)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

