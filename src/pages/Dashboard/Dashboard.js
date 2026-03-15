// src/pages/Dashboard/Dashboard.js
import React from 'react';
import { useTrades } from '../../context/TradeContext';
import DashboardCards from '../../components/DashboardCards/DashboardCards';
import TradeTable from '../../components/TradeTable/TradeTable';
import { PnLLineChart, MonthlyBarChart, WinLossPie } from '../../components/Charts/Charts';
import { formatCurrency } from '../../utils/calculations';
import './Dashboard.css';

export default function Dashboard({ onNavigate }) {
  const { trades, stats, startingCapital } = useTrades();

  return (
    <div className="dashboard-page animate-fadeIn">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Trading Dashboard</h1>
          <p>Track, analyze, and improve your intraday performance</p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('add-trade')}>
          <i className="fas fa-plus"></i> Log Trade
        </button>
      </div>

      {/* Stats Cards */}
      <DashboardCards />

      {/* Charts Section */}
      <div className="dashboard-charts">
        {/* P&L Curve */}
        <div className="chart-card glass-card">
          <div className="chart-card-header">
            <div>
              <h3 className="chart-title">P&L Curve</h3>
              <p className="chart-sub">Cumulative vs daily performance</p>
            </div>
            <div className="chart-badge">
              <span className={stats.netPnL >= 0 ? 'text-profit' : 'text-loss'}>
                {formatCurrency(stats.netPnL)}
              </span>
            </div>
          </div>
          <PnLLineChart trades={trades} height={240} />
        </div>

        {/* Win/Loss Pie */}
        <div className="chart-card chart-card-sm glass-card">
          <div className="chart-card-header">
            <div>
              <h3 className="chart-title">Win vs Loss</h3>
              <p className="chart-sub">Day distribution</p>
            </div>
          </div>
          <WinLossPie stats={stats} height={220} />
        </div>
      </div>

      {/* Monthly Chart */}
      <div className="glass-card chart-card-full">
        <div className="chart-card-header">
          <div>
            <h3 className="chart-title">Monthly Performance</h3>
            <p className="chart-sub">Profit vs loss by month</p>
          </div>
        </div>
        <MonthlyBarChart trades={trades} height={220} />
      </div>

      {/* Recent Trades */}
      <div className="glass-card recent-trades-card">
        <div className="recent-trades-header">
          <div className="chart-card-header" style={{ marginBottom: 0 }}>
            <div>
              <h3 className="chart-title">Recent Trades</h3>
              <p className="chart-sub">Last 10 entries</p>
            </div>
          </div>
          {trades.length > 10 && (
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate('add-trade')}>
              View All
            </button>
          )}
        </div>
        <TradeTable limit={10} showSearch={false} />
      </div>
    </div>
  );
}
