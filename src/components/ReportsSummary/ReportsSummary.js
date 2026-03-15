// src/components/ReportsSummary/ReportsSummary.js
import React from 'react';
import { formatCurrency, formatPercent } from '../../utils/calculations';
import { formatDate } from '../../utils/dateHelpers';
import './ReportsSummary.css';

export default function ReportsSummary({ stats, period }) {
  if (!stats) return null;

  const { totalProfit, totalLoss, netPnL, winRate, totalTradingDays,
    profitableDays, losingDays, bestDay, worstDay, roi } = stats;

  const isPositive = netPnL >= 0;

  const summaryItems = [
    { label: 'Total Profit', value: formatCurrency(totalProfit), color: 'profit', icon: 'fas fa-arrow-trend-up' },
    { label: 'Total Loss', value: formatCurrency(totalLoss), color: 'loss', icon: 'fas fa-arrow-trend-down' },
    { label: 'Net Result', value: formatCurrency(netPnL), color: isPositive ? 'profit' : 'loss', icon: 'fas fa-balance-scale', large: true },
    { label: 'Win Rate', value: `${winRate.toFixed(1)}%`, color: 'accent', icon: 'fas fa-bullseye' },
    { label: 'Profitable Days', value: profitableDays, color: 'profit', icon: 'fas fa-calendar-check' },
    { label: 'Losing Days', value: losingDays, color: 'loss', icon: 'fas fa-calendar-xmark' },
    { label: 'Total Trading Days', value: totalTradingDays, color: 'neutral', icon: 'fas fa-calendar-days' },
    { label: 'ROI', value: formatPercent(roi), color: isPositive ? 'profit' : 'loss', icon: 'fas fa-percent' },
  ];

  return (
    <div className="reports-summary">
      <div className="summary-grid">
        {summaryItems.map((item, i) => (
          <div key={i} className={`summary-card ${item.large ? 'summary-card-large' : ''}`}>
            <div className={`summary-icon icon-${item.color}`}>
              <i className={item.icon}></i>
            </div>
            <div className="summary-content">
              <div className={`summary-value text-${item.color}`}>{item.value}</div>
              <div className="summary-label">{item.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Best / Worst */}
      <div className="extremes-row">
        <div className="extreme-report-card best">
          <div className="er-header">
            <i className="fas fa-crown"></i>
            <span>Best Trading Day</span>
          </div>
          <div className="er-value text-profit">
            {bestDay && bestDay.net > 0 ? formatCurrency(bestDay.net) : '—'}
          </div>
          <div className="er-date">
            {bestDay && bestDay.net > 0 ? formatDate(bestDay.date) : 'No profitable days in this period'}
          </div>
        </div>

        <div className="extreme-report-card worst">
          <div className="er-header">
            <i className="fas fa-skull-crossbones"></i>
            <span>Worst Trading Day</span>
          </div>
          <div className="er-value text-loss">
            {worstDay && worstDay.net < 0 ? formatCurrency(worstDay.net) : '—'}
          </div>
          <div className="er-date">
            {worstDay && worstDay.net < 0 ? formatDate(worstDay.date) : 'No losing days in this period'}
          </div>
        </div>
      </div>
    </div>
  );
}
