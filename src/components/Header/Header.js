// src/components/Header/Header.js
import React, { useState } from 'react';
import { useTrades } from '../../context/TradeContext';
import { useTheme } from '../../context/ThemeContext';
import { formatCurrency } from '../../utils/calculations';
import './Header.css';

export default function Header({ activePage, onNavigate }) {
  const { stats, userName } = useTrades();
  const { theme, toggleTheme } = useTheme();
  const [notifOpen, setNotifOpen] = useState(false);

  const pageLabels = {
    dashboard: 'Dashboard',
    'add-trade': 'Add Trade',
    calendar: 'Trading Calendar',
    reports: 'Reports & Analytics',
    settings: 'Settings',
  };

  const isProfit = stats.netPnL >= 0;

  return (
    <header className="header">
      {/* Left: Page title */}
      <div className="header-left">
        <div className="breadcrumb">
          <span className="breadcrumb-root">TradeJournal</span>
          <i className="fas fa-chevron-right breadcrumb-sep"></i>
          <span className="breadcrumb-current">{pageLabels[activePage] || activePage}</span>
        </div>
      </div>

      {/* Center: Balance */}
      <div className="header-center">
        <div className="header-balance-widget">
          <div className="balance-label">Current Balance</div>
          <div className="balance-value">{formatCurrency(stats.currentBalance)}</div>
          <span className={`balance-change ${isProfit ? 'profit' : 'loss'}`}>
            <i className={`fas fa-arrow-${isProfit ? 'up' : 'down'}`}></i>
            {formatCurrency(Math.abs(stats.netPnL))}
          </span>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="header-right">
        {/* Add Trade shortcut */}
        <button
          className="header-btn add-trade-btn"
          onClick={() => onNavigate('add-trade')}
          title="Add Trade"
        >
          <i className="fas fa-plus"></i>
          <span>Add Trade</span>
        </button>

        {/* Theme toggle */}
        <button
          className="header-icon-btn tooltip"
          onClick={toggleTheme}
          data-tip={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        >
          <i className={`fas fa-${theme === 'dark' ? 'sun' : 'moon'}`}></i>
        </button>

        {/* Notifications */}
        <div className="notif-wrapper">
          <button
            className="header-icon-btn"
            onClick={() => setNotifOpen(o => !o)}
          >
            <i className="fas fa-bell"></i>
            <span className="notif-badge">2</span>
          </button>
          {notifOpen && (
            <div className="notif-dropdown">
              <div className="notif-header">
                <span>Notifications</span>
                <button onClick={() => setNotifOpen(false)}><i className="fas fa-times"></i></button>
              </div>
              <div className="notif-item">
                <div className="notif-dot profit"></div>
                <div>
                  <p className="notif-title">Weekly target reached!</p>
                  <p className="notif-time">2 hours ago</p>
                </div>
              </div>
              <div className="notif-item">
                <div className="notif-dot accent"></div>
                <div>
                  <p className="notif-title">Don't forget to log today's trades</p>
                  <p className="notif-time">6 hours ago</p>
                </div>
              </div>
              <button className="notif-clear" onClick={() => setNotifOpen(false)}>
                Mark all read
              </button>
            </div>
          )}
        </div>

        {/* User profile */}
        <div className="header-user">
          <div className="user-avatar">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="user-info">
            <span className="user-name">{userName}</span>
            <span className="user-role">Intraday Trader</span>
          </div>
        </div>
      </div>
    </header>
  );
}
