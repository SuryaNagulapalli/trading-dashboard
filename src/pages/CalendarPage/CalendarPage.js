// src/pages/CalendarPage/CalendarPage.js
import React from 'react';
import CalendarView from '../../components/CalendarView/CalendarView';
import './CalendarPage.css';

export default function CalendarPage() {
  return (
    <div className="calendar-page animate-fadeIn">
      <div className="page-header">
        <h1>Trading Calendar</h1>
        <p>Visual overview of your trading performance by day</p>
      </div>

      <div className="calendar-layout">
        <div className="glass-card calendar-main">
          <CalendarView />
        </div>

        <div className="calendar-guide glass-card">
          <h3 className="guide-title">
            <i className="fas fa-circle-info"></i>
            How to Read
          </h3>
          <div className="guide-items">
            <div className="guide-item">
              <div className="guide-swatch profit-dark"></div>
              <div>
                <p className="guide-label">High Profit</p>
                <p className="guide-desc">₹20,000+ gain</p>
              </div>
            </div>
            <div className="guide-item">
              <div className="guide-swatch profit-mid"></div>
              <div>
                <p className="guide-label">Moderate Profit</p>
                <p className="guide-desc">₹5,000–₹20,000</p>
              </div>
            </div>
            <div className="guide-item">
              <div className="guide-swatch profit-light-sw"></div>
              <div>
                <p className="guide-label">Small Profit</p>
                <p className="guide-desc">Up to ₹5,000</p>
              </div>
            </div>
            <div className="guide-item">
              <div className="guide-swatch loss-light-sw"></div>
              <div>
                <p className="guide-label">Small Loss</p>
                <p className="guide-desc">Up to ₹5,000</p>
              </div>
            </div>
            <div className="guide-item">
              <div className="guide-swatch loss-dark"></div>
              <div>
                <p className="guide-label">Significant Loss</p>
                <p className="guide-desc">₹5,000+ loss</p>
              </div>
            </div>
            <div className="guide-item">
              <div className="guide-swatch no-trade"></div>
              <div>
                <p className="guide-label">No Trade</p>
                <p className="guide-desc">Rest day or holiday</p>
              </div>
            </div>
          </div>

          <div className="guide-tip">
            <i className="fas fa-hand-pointer"></i>
            Click any colored day to see trade details
          </div>
        </div>
      </div>
    </div>
  );
}
