// src/components/Charts/Charts.js
import React, { useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell,
  Area, AreaChart, Legend
} from 'recharts';
import { useTrades } from '../../context/TradeContext';
import { getMonthlyBreakdown, formatCurrency } from '../../utils/calculations';
import { formatDate } from '../../utils/dateHelpers';
import './Charts.css';

/* ===== CUSTOM TOOLTIP ===== */
const CustomTooltip = ({ active, payload, label, prefix = '' }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="tooltip-value" style={{ color: entry.color }}>
          <span>{entry.name}:</span>
          <strong>{prefix}{typeof entry.value === 'number' ? formatCurrency(entry.value) : entry.value}</strong>
        </p>
      ))}
    </div>
  );
};

/* ===== CUMULATIVE P&L LINE CHART ===== */
export function PnLLineChart({ trades, height = 260 }) {
  const data = useMemo(() => {
    const sorted = [...trades].sort((a, b) => a.date.localeCompare(b.date));
    // group by date
    const byDate = {};
    sorted.forEach(t => {
      if (!byDate[t.date]) byDate[t.date] = { profit: 0, loss: 0 };
      const amt = Number(t.amount);
      if (t.type === 'profit') byDate[t.date].profit += amt;
      else byDate[t.date].loss += amt;
    });
    let cumulative = 0;
    return Object.entries(byDate).map(([date, d]) => {
      const daily = d.profit - d.loss;
      cumulative += daily;
      return {
        date: formatDate(date, { day: '2-digit', month: 'short' }),
        daily,
        cumulative,
      };
    });
  }, [trades]);

  if (data.length === 0) return <EmptyChart label="P&L Line Chart" />;

  const isPositive = data[data.length - 1]?.cumulative >= 0;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
        <defs>
          <linearGradient id="gradProfit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gradLoss" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="cumulative"
          name="Cumulative P&L"
          stroke={isPositive ? '#10b981' : '#ef4444'}
          strokeWidth={2.5}
          fill={isPositive ? 'url(#gradProfit)' : 'url(#gradLoss)'}
          dot={false}
          activeDot={{ r: 5, strokeWidth: 2, stroke: '#fff' }}
        />
        <Line
          type="monotone"
          dataKey="daily"
          name="Daily P&L"
          stroke="#3b82f6"
          strokeWidth={1.5}
          dot={false}
          strokeDasharray="4 4"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/* ===== MONTHLY PERFORMANCE BAR CHART ===== */
export function MonthlyBarChart({ trades, height = 260 }) {
  const data = useMemo(() => getMonthlyBreakdown(trades), [trades]);
  if (data.length === 0) return <EmptyChart label="Monthly Bar Chart" />;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 5 }} barGap={4}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11, fill: 'var(--text-muted)' }} tickLine={false} axisLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: '0.78rem', color: 'var(--text-muted)' }} />
        <Bar dataKey="profit" name="Profit" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
        <Bar dataKey="loss" name="Loss" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/* ===== WIN VS LOSS PIE CHART ===== */
const PIE_COLORS = { profit: '#10b981', loss: '#ef4444', neutral: '#64748b' };

export function WinLossPie({ stats, height = 240 }) {
  const data = useMemo(() => {
    const items = [];
    if (stats.profitableDays > 0) items.push({ name: 'Profit Days', value: stats.profitableDays, color: '#10b981' });
    if (stats.losingDays > 0) items.push({ name: 'Loss Days', value: stats.losingDays, color: '#ef4444' });
    const neutral = stats.totalTradingDays - stats.profitableDays - stats.losingDays;
    if (neutral > 0) items.push({ name: 'Neutral Days', value: neutral, color: '#64748b' });
    return items;
  }, [stats]);

  if (data.length === 0) return <EmptyChart label="Win/Loss Pie" />;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={4}
          dataKey="value"
          strokeWidth={0}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(val, name) => [`${val} days`, name]} contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-card)', borderRadius: 8, fontSize: 12 }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '0.78rem', color: 'var(--text-muted)' }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

/* ===== EMPTY STATE ===== */
function EmptyChart({ label }) {
  return (
    <div className="empty-chart">
      <i className="fas fa-chart-line"></i>
      <p>No data for {label}</p>
      <span>Add trades to see charts</span>
    </div>
  );
}
