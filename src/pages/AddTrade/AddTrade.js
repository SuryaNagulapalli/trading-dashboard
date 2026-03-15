// src/pages/AddTrade/AddTrade.js
import React, { useState } from 'react';
import { useTrades } from '../../context/TradeContext';
import TradeForm from '../../components/TradeForm/TradeForm';
import TradeTable from '../../components/TradeTable/TradeTable';
import { formatCurrency } from '../../utils/calculations';
import './AddTrade.css';

export default function AddTrade() {
  const { stats, trades } = useTrades();
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSuccess = () => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="add-trade-page animate-fadeIn">
      <div className="page-header">
        <h1>Log a Trade</h1>
        <p>Record your profit or loss with detailed notes</p>
      </div>

      <div className="add-trade-layout">
        {/* Form Panel */}
        <div className="form-panel glass-card">
          <div className="form-panel-header">
            <div className="form-panel-icon">
              <i className="fas fa-pen-to-square"></i>
            </div>
            <div>
              <h2>New Trade Entry</h2>
              <p>Fill in the details below</p>
            </div>
          </div>

          {showSuccess && (
            <div className="success-toast animate-fadeInUp">
              <i className="fas fa-check-circle"></i>
              <span>Trade logged successfully!</span>
            </div>
          )}

          <TradeForm onSuccess={handleSuccess} />
        </div>

        {/* Right Panel */}
        <div className="right-panel">
          {/* Quick Stats */}
          <div className="glass-card quick-stats">
            <h3 className="quick-stats-title">Account Overview</h3>
            <div className="qs-grid">
              <div className="qs-item">
                <span className="qs-label">Balance</span>
                <span className="qs-value">{formatCurrency(stats.currentBalance)}</span>
              </div>
              <div className="qs-item">
                <span className="qs-label">Net P&L</span>
                <span className={`qs-value ${stats.netPnL >= 0 ? 'text-profit' : 'text-loss'}`}>
                  {stats.netPnL >= 0 ? '+' : ''}{formatCurrency(stats.netPnL)}
                </span>
              </div>
              <div className="qs-item">
                <span className="qs-label">Win Rate</span>
                <span className="qs-value text-accent">{stats.winRate.toFixed(1)}%</span>
              </div>
              <div className="qs-item">
                <span className="qs-label">Trades Logged</span>
                <span className="qs-value">{trades.length}</span>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="glass-card trading-tips">
            <h3 className="tips-title">
              <i className="fas fa-lightbulb"></i>
              Journaling Tips
            </h3>
            <ul className="tips-list">
              <li>
                <i className="fas fa-circle-dot"></i>
                Log trades as soon as they close for accuracy
              </li>
              <li>
                <i className="fas fa-circle-dot"></i>
                Note your emotions — they reveal psychological patterns
              </li>
              <li>
                <i className="fas fa-circle-dot"></i>
                Record the strategy used so you can track what works
              </li>
              <li>
                <i className="fas fa-circle-dot"></i>
                Review your journal weekly for improvement insights
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Full Trade History */}
      <div className="glass-card trade-history-section">
        <div className="trade-history-header">
          <h2>Trade History</h2>
          <span className="trade-count-badge">{trades.length} entries</span>
        </div>
        <TradeTable />
      </div>
    </div>
  );
}
