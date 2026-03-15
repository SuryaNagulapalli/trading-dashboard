// src/pages/Settings/Settings.js
import React, { useState } from 'react';
import { useTrades } from '../../context/TradeContext';
import { useTheme } from '../../context/ThemeContext';
import { clearStorage } from '../../utils/storage';
import { formatCurrency } from '../../utils/calculations';
import './Settings.css';

export default function Settings() {
  const { startingCapital, setStartingCapital, userName, setUserName, trades, stats } = useTrades();
  const { theme, toggleTheme } = useTheme();

  const [capitalInput, setCapitalInput] = useState(startingCapital);
  const [nameInput, setNameInput] = useState(userName);
  const [saved, setSaved] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleSave = () => {
    if (capitalInput && Number(capitalInput) > 0) setStartingCapital(Number(capitalInput));
    if (nameInput.trim()) setUserName(nameInput.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    clearStorage();
    window.location.reload();
  };

  const handleExportAll = () => {
    const data = JSON.stringify({ trades, startingCapital, userName }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trading-journal-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="settings-page animate-fadeIn">
      <div className="page-header">
        <h1>Settings</h1>
        <p>Configure your trading journal preferences</p>
      </div>

      <div className="settings-layout">
        {/* Left Column */}
        <div className="settings-main">
          {/* Profile */}
          <div className="settings-card glass-card">
            <div className="settings-card-header">
              <div className="settings-card-icon icon-blue">
                <i className="fas fa-user"></i>
              </div>
              <div>
                <h2>Profile</h2>
                <p>Your trader identity</p>
              </div>
            </div>

            <div className="settings-fields">
              <div className="form-group">
                <label className="form-label">Display Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  placeholder="Your name"
                />
              </div>
            </div>
          </div>

          {/* Capital */}
          <div className="settings-card glass-card">
            <div className="settings-card-header">
              <div className="settings-card-icon icon-green">
                <i className="fas fa-rupee-sign"></i>
              </div>
              <div>
                <h2>Capital Settings</h2>
                <p>Starting capital for ROI calculations</p>
              </div>
            </div>

            <div className="settings-fields">
              <div className="form-group">
                <label className="form-label">Starting Capital (₹)</label>
                <div className="capital-input-wrap">
                  <span className="capital-prefix">₹</span>
                  <input
                    type="number"
                    className="form-control capital-input"
                    value={capitalInput}
                    onChange={e => setCapitalInput(e.target.value)}
                    min="1"
                    placeholder="100000"
                  />
                </div>
              </div>

              <div className="capital-preview">
                <div className="cp-item">
                  <span>Starting Capital</span>
                  <strong>{formatCurrency(capitalInput || 0)}</strong>
                </div>
                <div className="cp-item">
                  <span>Current Balance</span>
                  <strong className={stats.currentBalance >= capitalInput ? 'text-profit' : 'text-loss'}>
                    {formatCurrency(stats.currentBalance)}
                  </strong>
                </div>
                <div className="cp-item">
                  <span>Net P&L</span>
                  <strong className={stats.netPnL >= 0 ? 'text-profit' : 'text-loss'}>
                    {stats.netPnL >= 0 ? '+' : ''}{formatCurrency(stats.netPnL)}
                  </strong>
                </div>
                <div className="cp-item">
                  <span>ROI</span>
                  <strong className={stats.roi >= 0 ? 'text-profit' : 'text-loss'}>
                    {stats.roi >= 0 ? '+' : ''}{stats.roi.toFixed(2)}%
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Appearance */}
          <div className="settings-card glass-card">
            <div className="settings-card-header">
              <div className="settings-card-icon icon-purple">
                <i className="fas fa-palette"></i>
              </div>
              <div>
                <h2>Appearance</h2>
                <p>Customize the look & feel</p>
              </div>
            </div>

            <div className="theme-toggle-row">
              <div className="theme-info">
                <p className="theme-label">{theme === 'dark' ? '🌙 Dark Mode' : '☀️ Light Mode'}</p>
                <p className="theme-desc">
                  {theme === 'dark' ? 'Professional dark theme for night trading' : 'Clean light theme for daytime'}
                </p>
              </div>
              <button
                className={`theme-switch ${theme === 'dark' ? 'dark' : 'light'}`}
                onClick={toggleTheme}
              >
                <span className="theme-switch-thumb">
                  <i className={`fas fa-${theme === 'dark' ? 'moon' : 'sun'}`}></i>
                </span>
              </button>
            </div>
          </div>

          {/* Save Button */}
          <div className="settings-save-row">
            <button className="btn btn-primary" onClick={handleSave}>
              <i className="fas fa-save"></i>
              Save Settings
            </button>
            {saved && (
              <span className="save-success animate-fadeIn">
                <i className="fas fa-check-circle"></i>
                Settings saved!
              </span>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="settings-right">
          {/* Data Management */}
          <div className="settings-card glass-card">
            <div className="settings-card-header">
              <div className="settings-card-icon icon-amber">
                <i className="fas fa-database"></i>
              </div>
              <div>
                <h2>Data Management</h2>
                <p>Backup and restore your journal</p>
              </div>
            </div>

            <div className="data-stats">
              <div className="ds-item">
                <i className="fas fa-list"></i>
                <span>{trades.length} trade entries</span>
              </div>
              <div className="ds-item">
                <i className="fas fa-calendar-days"></i>
                <span>{stats.totalTradingDays} trading days</span>
              </div>
              <div className="ds-item">
                <i className="fas fa-hard-drive"></i>
                <span>Stored in browser</span>
              </div>
            </div>

            <div className="data-actions">
              <button className="btn btn-outline" onClick={handleExportAll}>
                <i className="fas fa-download"></i>
                Export Backup (JSON)
              </button>

              {!showResetConfirm ? (
                <button className="btn-reset" onClick={() => setShowResetConfirm(true)}>
                  <i className="fas fa-trash-alt"></i>
                  Reset All Data
                </button>
              ) : (
                <div className="reset-confirm">
                  <p>⚠️ This will permanently delete all your trade data. Are you sure?</p>
                  <div className="reset-confirm-btns">
                    <button className="btn btn-danger" onClick={handleReset}>
                      Yes, Delete Everything
                    </button>
                    <button className="btn btn-outline" onClick={() => setShowResetConfirm(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* About */}
          <div className="settings-card glass-card about-card">
            <div className="about-logo">
              <i className="fas fa-chart-candlestick"></i>
            </div>
            <h3>TradeJournal Pro</h3>
            <p>v1.0.0</p>
            <p className="about-desc">
              A professional intraday trading journal built with React.
              All data is stored locally in your browser — no server, no subscription.
            </p>
            <div className="about-tags">
              <span>React</span>
              <span>Recharts</span>
              <span>LocalStorage</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
