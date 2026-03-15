// src/components/Sidebar/Sidebar.js
import React, { useState } from 'react';
import { useIPO } from '../../context/IPOContext';
import './Sidebar.css';

const navItems = [
  { id: 'dashboard', label: 'Dashboard',   icon: 'fas fa-chart-pie' },
  { id: 'add-trade', label: 'Add Trade',   icon: 'fas fa-plus-circle' },
  { id: 'calendar',  label: 'Calendar',    icon: 'fas fa-calendar-alt' },
  { id: 'reports',   label: 'Reports',     icon: 'fas fa-chart-line' },
  { id: 'ipos',      label: 'IPO Tracker', icon: 'fas fa-rocket', badge: 'ipo' },
  { id: 'settings',  label: 'Settings',    icon: 'fas fa-cog' },
];

export default function Sidebar({ activePage, onNavigate }) {
  const [collapsed, setCollapsed] = useState(false);
  const { stats: ipoStats } = useIPO();
  const pendingIPOs = ipoStats.pending;

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>

        {/* Logo + Collapse button */}
        <div className="sidebar-logo">
          <div className="logo-icon">
            <img src="/logo.png" alt="TradeJournal Logo" className="logo-img" />
          </div>
          {!collapsed && (
            <div className="logo-text">
              <span className="logo-title">TradeJournal</span>
              <span className="logo-sub">PRO</span>
            </div>
          )}
          <button
            className="collapse-btn"
            onClick={() => setCollapsed(c => !c)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <i className={`fas fa-chevron-${collapsed ? 'right' : 'left'}`}></i>
          </button>
        </div>

        {/* Market status pill */}
        {!collapsed && (
          <div className="market-status">
            <div className="market-dot"></div>
            <span>Market Open</span>
          </div>
        )}

        {/* Navigation */}
        <nav className="sidebar-nav">
          <div className="nav-section-label">{!collapsed && 'MAIN MENU'}</div>

          {navItems.map(item => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
              title={collapsed ? item.label : ''}
            >
              <i className={`${item.icon} nav-icon`}></i>

              {!collapsed && <span className="nav-label">{item.label}</span>}

              {/* Pending IPO badge */}
              {!collapsed && item.badge === 'ipo' && pendingIPOs > 0 && (
                <span className="nav-badge">{pendingIPOs}</span>
              )}

              {/* Active indicator bar */}
              {activePage === item.id && !collapsed && (
                <span className="nav-active-indicator"></span>
              )}
            </button>
          ))}
        </nav>

        {/* Footer tip */}
        {!collapsed && (
          <div className="sidebar-footer">
            <div className="sidebar-tip">
              <i className="fas fa-lightbulb"></i>
              <p>Consistent journaling improves win rate by 35%</p>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-nav">
        {navItems.map(item => (
          <button
            key={item.id}
            className={`mobile-nav-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <i className={item.icon}></i>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}