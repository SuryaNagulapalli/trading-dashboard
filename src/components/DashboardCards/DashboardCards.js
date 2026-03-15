// src/components/DashboardCards/DashboardCards.js
import React from 'react';
import { useTrades } from '../../context/TradeContext';
import { formatCurrency, formatPercent } from '../../utils/calculations';
import { formatDate } from '../../utils/dateHelpers';
import './DashboardCards.css';

function StatCard({ icon, iconClass, label, value, sub, subClass, badge, delay = 0, gradient }) {
  return (
    <div
      className={`stat-card ${gradient || ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="stat-card-header">
        <div className={`stat-icon-wrap ${iconClass || ''}`}>
          <i className={icon}></i>
        </div>
        {badge && <span className={`stat-badge ${badge.class}`}>{badge.text}</span>}
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className={`stat-sub ${subClass || ''}`}>{sub}</div>}
    </div>
  );
}

export default function DashboardCards() {
  const { stats, startingCapital } = useTrades();

  const {
    currentBalance,
    totalProfit,
    totalLoss,
    netPnL,
    winRate,
    totalTradingDays,
    todayPnL,
    roi,
    bestDay,
    worstDay,
    profitableDays,
    losingDays,
  } = stats;

  const isProfit = netPnL >= 0;
  const isTodayProfit = todayPnL >= 0;

  return (
    <div className="dashboard-cards">
      {/* Row 1: Main metrics */}
      <div className="cards-grid-main">
        {/* Starting Capital */}
        <StatCard
          icon="fas fa-wallet"
          iconClass="icon-blue"
          label="Starting Capital"
          value={formatCurrency(startingCapital)}
          sub="Initial investment"
          delay={0}
        />

        {/* Current Balance */}
        <StatCard
          icon="fas fa-coins"
          iconClass={isProfit ? 'icon-green' : 'icon-red'}
          label="Current Balance"
          value={formatCurrency(currentBalance)}
          sub={`ROI: ${formatPercent(roi)}`}
          subClass={isProfit ? 'text-profit' : 'text-loss'}
          badge={{ text: isProfit ? '↑ Growing' : '↓ Down', class: isProfit ? 'badge-profit' : 'badge-loss' }}
          delay={60}
        />

        {/* Net P&L */}
        <StatCard
          icon={isProfit ? 'fas fa-trending-up' : 'fas fa-trending-down'}
          iconClass={isProfit ? 'icon-green' : 'icon-red'}
          label="Total Net P&L"
          value={formatCurrency(netPnL)}
          sub={isProfit ? 'Overall profit' : 'Overall loss'}
          subClass={isProfit ? 'text-profit' : 'text-loss'}
          delay={120}
        />

        {/* Today's P&L */}
        <StatCard
          icon="fas fa-calendar-day"
          iconClass={isTodayProfit ? 'icon-green' : 'icon-red'}
          label="Today's P&L"
          value={todayPnL === 0 ? '—' : formatCurrency(todayPnL)}
          sub={todayPnL === 0 ? 'No trades today' : isTodayProfit ? "Today's gain" : "Today's loss"}
          subClass={isTodayProfit ? 'text-profit' : 'text-loss'}
          delay={180}
        />
      </div>

      {/* Row 2: Secondary metrics */}
      <div className="cards-grid-secondary">
        {/* Win Rate */}
        <div className="stat-card win-rate-card animate-fadeInUp" style={{ animationDelay: '240ms' }}>
          <div className="stat-card-header">
            <div className="stat-icon-wrap icon-purple">
              <i className="fas fa-trophy"></i>
            </div>
            <span className="stat-badge badge-purple">
              {profitableDays}W / {losingDays}L
            </span>
          </div>
          <div className="stat-value">{winRate.toFixed(1)}%</div>
          <div className="stat-label">Win Rate</div>
          {/* Win rate bar */}
          <div className="win-rate-bar">
            <div className="win-rate-fill" style={{ width: `${winRate}%` }}></div>
          </div>
          <div className="win-rate-detail">
            <span className="text-profit">{profitableDays} profitable</span>
            <span className="text-loss">{losingDays} losing</span>
          </div>
        </div>

        {/* Total Profit */}
        <StatCard
          icon="fas fa-arrow-trend-up"
          iconClass="icon-green"
          label="Total Profit"
          value={formatCurrency(totalProfit)}
          sub={`${profitableDays} profit days`}
          subClass="text-profit"
          delay={300}
        />

        {/* Total Loss */}
        <StatCard
          icon="fas fa-arrow-trend-down"
          iconClass="icon-red"
          label="Total Loss"
          value={formatCurrency(totalLoss)}
          sub={`${losingDays} loss days`}
          subClass="text-loss"
          delay={360}
        />

        {/* Trading Days */}
        <StatCard
          icon="fas fa-calendar-check"
          iconClass="icon-amber"
          label="Trading Days"
          value={totalTradingDays}
          sub="Days in market"
          delay={420}
        />
      </div>

      {/* Row 3: Best/Worst */}
      <div className="cards-grid-extremes">
        <div className="extreme-card best animate-fadeInUp" style={{ animationDelay: '480ms' }}>
          <div className="extreme-icon">
            <i className="fas fa-crown"></i>
          </div>
          <div>
            <div className="extreme-label">Best Trading Day</div>
            <div className="extreme-value text-profit">
              {bestDay && bestDay.net > 0 ? formatCurrency(bestDay.net) : '—'}
            </div>
            <div className="extreme-date">
              {bestDay && bestDay.net > 0 ? formatDate(bestDay.date) : 'No profitable days yet'}
            </div>
          </div>
        </div>

        <div className="extreme-card worst animate-fadeInUp" style={{ animationDelay: '520ms' }}>
          <div className="extreme-icon loss">
            <i className="fas fa-skull-crossbones"></i>
          </div>
          <div>
            <div className="extreme-label">Worst Trading Day</div>
            <div className="extreme-value text-loss">
              {worstDay && worstDay.net < 0 ? formatCurrency(worstDay.net) : '—'}
            </div>
            <div className="extreme-date">
              {worstDay && worstDay.net < 0 ? formatDate(worstDay.date) : 'No losing days yet'}
            </div>
          </div>
        </div>

        {/* ROI Card */}
        <div className="extreme-card roi animate-fadeInUp" style={{ animationDelay: '560ms' }}>
          <div className="extreme-icon roi-icon">
            <i className="fas fa-percent"></i>
          </div>
          <div>
            <div className="extreme-label">Return on Investment</div>
            <div className={`extreme-value ${roi >= 0 ? 'text-profit' : 'text-loss'}`}>
              {formatPercent(roi)}
            </div>
            <div className="extreme-date">
              {formatCurrency(startingCapital)} → {formatCurrency(currentBalance)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
