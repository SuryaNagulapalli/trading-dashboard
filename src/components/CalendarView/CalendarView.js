// src/components/CalendarView/CalendarView.js
import React, { useState, useMemo } from 'react';
import { useTrades } from '../../context/TradeContext';
import { formatCurrency } from '../../utils/calculations';
import { getDaysInMonth, getFirstWeekday, formatDate } from '../../utils/dateHelpers';
import { getHolidayName, isWeekend, getHolidaysInMonth } from '../../utils/holidays';
import './CalendarView.css';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function CalendarView() {
  const { trades } = useTrades();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selected, setSelected] = useState(null);

  const tradeMap = useMemo(() => {
    const map = {};
    trades.forEach(t => {
      if (!map[t.date]) map[t.date] = { profit: 0, loss: 0, trades: [] };
      const amt = Number(t.amount);
      if (t.type === 'profit') map[t.date].profit += amt;
      else map[t.date].loss += amt;
      map[t.date].trades.push(t);
    });
    return map;
  }, [trades]);

  const days = getDaysInMonth(year, month);
  const firstWeekday = getFirstWeekday(year, month);
  const today = new Date().toISOString().split('T')[0];
  const monthHolidays = useMemo(() => getHolidaysInMonth(year, month), [year, month]);

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
  };

  const getDayStatus = (date) => {
    if (monthHolidays[date]) return 'holiday';
    if (isWeekend(date)) return 'weekend';
    const d = tradeMap[date];
    if (!d) return 'none';
    const net = d.profit - d.loss;
    if (net > 0) return 'profit';
    if (net < 0) return 'loss';
    return 'neutral';
  };

  const getDayIntensity = (date) => {
    const d = tradeMap[date];
    if (!d) return 0;
    const net = Math.abs(d.profit - d.loss);
    if (net >= 50000) return 4;
    if (net >= 20000) return 3;
    if (net >= 5000) return 2;
    return 1;
  };

  const selectedData = selected ? tradeMap[selected] : null;
  const selectedHoliday = selected ? getHolidayName(selected) : null;
  const selectedNet = selectedData ? selectedData.profit - selectedData.loss : 0;

  const monthStats = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    let profit = 0, loss = 0, days_p = 0, days_l = 0;
    Object.entries(tradeMap).forEach(([date, data]) => {
      if (date.startsWith(prefix)) {
        profit += data.profit; loss += data.loss;
        const net = data.profit - data.loss;
        if (net > 0) days_p++; else if (net < 0) days_l++;
      }
    });
    return { profit, loss, net: profit - loss, days_p, days_l, holidays: Object.keys(monthHolidays).length };
  }, [tradeMap, year, month, monthHolidays]);

  const handleDayClick = (date, status) => {
    const isClickable = tradeMap[date] || monthHolidays[date] || isWeekend(date);
    if (isClickable) setSelected(s => s === date ? null : date);
  };

  return (
    <div className="calendar-container">
      <div className="calendar-nav">
        <button className="cal-nav-btn" onClick={prevMonth}><i className="fas fa-chevron-left"></i></button>
        <div className="cal-month-label">
          <span className="cal-month">{MONTHS[month]}</span>
          <span className="cal-year">{year}</span>
        </div>
        <button className="cal-nav-btn" onClick={nextMonth}><i className="fas fa-chevron-right"></i></button>
      </div>

      <div className="month-summary-bar">
        <div className="ms-item profit"><span className="ms-label">Profit Days</span><span className="ms-value">{monthStats.days_p}</span></div>
        <div className="ms-divider"></div>
        <div className="ms-item loss"><span className="ms-label">Loss Days</span><span className="ms-value">{monthStats.days_l}</span></div>
        <div className="ms-divider"></div>
        <div className="ms-item holiday-stat"><span className="ms-label">Holidays</span><span className="ms-value">{monthStats.holidays}</span></div>
        <div className="ms-divider"></div>
        <div className="ms-item">
          <span className="ms-label">Month Net</span>
          <span className={`ms-value ${monthStats.net >= 0 ? 'text-profit' : 'text-loss'}`}>{formatCurrency(monthStats.net)}</span>
        </div>
      </div>

      <div className="calendar-weekdays">
        {WEEKDAYS.map(d => <div key={d} className="weekday-label">{d}</div>)}
      </div>

      <div className="calendar-grid">
        {Array.from({ length: firstWeekday }).map((_, i) => (
          <div key={`empty-${i}`} className="calendar-day empty"></div>
        ))}
        {days.map(date => {
          const status = getDayStatus(date);
          const intensity = getDayIntensity(date);
          const isToday = date === today;
          const isSelected = selected === date;
          const hasTrades = !!tradeMap[date];
          const holidayName = monthHolidays[date];
          const isClickable = hasTrades || holidayName || isWeekend(date);

          return (
            <div
              key={date}
              className={`calendar-day ${status} intensity-${intensity} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${isClickable ? 'clickable' : ''}`}
              onClick={() => isClickable && handleDayClick(date, status)}
              title={holidayName ? `🎌 ${holidayName}` : isWeekend(date) ? 'Weekend – Market Closed' : hasTrades ? `${formatDate(date)}: ${formatCurrency(tradeMap[date].profit - tradeMap[date].loss)}` : formatDate(date)}
            >
              <span className="day-number">{parseInt(date.split('-')[2])}</span>
              {holidayName && <span className="holiday-flag">🎌</span>}
              {!holidayName && !isWeekend(date) && hasTrades && <span className="day-dot"></span>}
              {isWeekend(date) && !holidayName && <span className="weekend-bar"></span>}
            </div>
          );
        })}
      </div>

      <div className="calendar-legend">
        <div className="legend-item"><div className="legend-dot none"></div><span>No Trade</span></div>
        <div className="legend-item">
          <div className="legend-dot profit intensity-1"></div>
          <div className="legend-dot profit intensity-2"></div>
          <div className="legend-dot profit intensity-3"></div>
          <div className="legend-dot profit intensity-4"></div>
          <span>Profit</span>
        </div>
        <div className="legend-item">
          <div className="legend-dot loss intensity-1"></div>
          <div className="legend-dot loss intensity-2"></div>
          <span>Loss</span>
        </div>
        <div className="legend-item"><div className="legend-dot holiday-legend"></div><span>🎌 Holiday</span></div>
        <div className="legend-item"><div className="legend-dot weekend-legend"></div><span>Weekend</span></div>
      </div>

      {selected && (selectedData || selectedHoliday || isWeekend(selected)) && (
        <div className="day-detail animate-fadeInUp">
          <div className="day-detail-header">
            <div>
              <h3 className="day-detail-date">{formatDate(selected)}</h3>
              <p className="day-detail-count">
                {selectedHoliday ? `🎌 NSE Holiday: ${selectedHoliday}` : isWeekend(selected) ? '🔒 Weekend — Market Closed' : `${selectedData.trades.length} trade(s)`}
              </p>
            </div>
            <div className="day-detail-net">
              {selectedData && (
                <span className={selectedNet >= 0 ? 'text-profit' : 'text-loss'}>
                  {selectedNet >= 0 ? '+' : ''}{formatCurrency(selectedNet)}
                </span>
              )}
              <button className="day-detail-close" onClick={() => setSelected(null)}><i className="fas fa-times"></i></button>
            </div>
          </div>

          {selectedHoliday && !selectedData && (
            <div className="holiday-info-box">
              <i className="fas fa-calendar-xmark"></i>
              <div><p>NSE market was closed on this day.</p><p className="holiday-name-big">{selectedHoliday}</p></div>
            </div>
          )}

          {isWeekend(selected) && !selectedHoliday && !selectedData && (
            <div className="holiday-info-box weekend">
              <i className="fas fa-moon"></i>
              <div><p>Market is closed on weekends.</p><p className="holiday-name-big">Rest Day</p></div>
            </div>
          )}

          {selectedData && (
            <>
              <div className="day-detail-stats">
                <div className="day-stat profit"><span>Profit</span><span>{formatCurrency(selectedData.profit)}</span></div>
                <div className="day-stat loss"><span>Loss</span><span>{formatCurrency(selectedData.loss)}</span></div>
              </div>
              {selectedData.trades.map(t => (
                <div key={t.id} className="day-trade-item">
                  <div className="day-trade-left">
                    <span className={`day-trade-type ${t.type}`}><i className={`fas fa-arrow-${t.type === 'profit' ? 'up' : 'down'}`}></i></span>
                    <div>
                      <p className="day-trade-symbol">{t.symbol || t.tradeType || 'Trade'}</p>
                      {t.notes && <p className="day-trade-notes">{t.notes}</p>}
                    </div>
                  </div>
                  <span className={`day-trade-amount ${t.type}`}>{t.type === 'profit' ? '+' : '-'}{formatCurrency(t.amount)}</span>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}