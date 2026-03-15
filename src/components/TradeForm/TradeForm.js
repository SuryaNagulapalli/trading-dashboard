// src/components/TradeForm/TradeForm.js
import React, { useState } from 'react';
import { useTrades } from '../../context/TradeContext';
import { getToday } from '../../utils/dateHelpers';
import './TradeForm.css';

const TRADE_TYPES = ['Equity', 'Options', 'Futures', 'Crypto', 'Forex', 'Commodity'];

const initialForm = {
  date: getToday(),
  amount: '',
  type: 'profit',
  tradeType: '',
  symbol: '',
  notes: '',
  strategy: '',
  emotion: '',
};

export default function TradeForm({ onSuccess }) {
  const { addTrade } = useTrades();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.date) e.date = 'Date is required';
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0)
      e.amount = 'Enter a valid positive amount';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    if (errors[name]) setErrors(e => ({ ...e, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 400)); // smooth UX
    addTrade({ ...form, amount: Number(form.amount) });
    setForm({ ...initialForm, date: getToday() });
    setSubmitting(false);
    if (onSuccess) onSuccess();
  };

  return (
    <form className="trade-form" onSubmit={handleSubmit} noValidate>
      {/* P&L Type Toggle */}
      <div className="pnl-toggle">
        <button
          type="button"
          className={`pnl-btn profit ${form.type === 'profit' ? 'active' : ''}`}
          onClick={() => setForm(f => ({ ...f, type: 'profit' }))}
        >
          <i className="fas fa-arrow-trend-up"></i>
          Profit
        </button>
        <button
          type="button"
          className={`pnl-btn loss ${form.type === 'loss' ? 'active' : ''}`}
          onClick={() => setForm(f => ({ ...f, type: 'loss' }))}
        >
          <i className="fas fa-arrow-trend-down"></i>
          Loss
        </button>
      </div>

      {/* Amount */}
      <div className="amount-field">
        <div className="amount-prefix">₹</div>
        <input
          type="text"
          name="amount"
          value={form.amount}
          onChange={handleChange}
          placeholder="0.00"
          className={`amount-input ${form.type === 'profit' ? 'profit' : 'loss'} ${errors.amount ? 'error' : ''}`}
          min="0"
          step="0.01"
          autoFocus
        />
      </div>
      {errors.amount && <p className="field-error"><i className="fas fa-exclamation-circle"></i> {errors.amount}</p>}

      {/* Core Fields */}
      <div className="form-row-2">
        <div className="form-group">
          <label className="form-label">Date *</label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            className={`form-control ${errors.date ? 'error-input' : ''}`}
            max={getToday()}
          />
          {errors.date && <p className="field-error"><i className="fas fa-exclamation-circle"></i> {errors.date}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">Symbol / Instrument</label>
          <input
            type="text"
            name="symbol"
            value={form.symbol}
            onChange={handleChange}
            className="form-control"
            placeholder="e.g., NIFTY, RELIANCE"
          />
        </div>
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label className="form-label">Trade Type</label>
          <select name="tradeType" value={form.tradeType} onChange={handleChange} className="form-control">
            <option value="">Select type...</option>
            {TRADE_TYPES.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Strategy</label>
          <input
            type="text"
            name="strategy"
            value={form.strategy}
            onChange={handleChange}
            className="form-control"
            placeholder="e.g., Breakout, Reversal"
          />
        </div>
      </div>

      {/* Notes */}
      <div className="form-group">
        <label className="form-label">Trade Notes</label>
        <textarea
          name="notes"
          value={form.notes}
          onChange={handleChange}
          className="form-control"
          placeholder="What happened? Entry reason, exit reason, mistakes made..."
          rows={3}
        />
      </div>

      {/* Advanced toggle */}
      <button
        type="button"
        className="advanced-toggle"
        onClick={() => setShowAdvanced(s => !s)}
      >
        <i className={`fas fa-chevron-${showAdvanced ? 'up' : 'down'}`}></i>
        {showAdvanced ? 'Hide' : 'Show'} Advanced Fields
      </button>

      {showAdvanced && (
        <div className="advanced-fields">
          <div className="form-group">
            <label className="form-label">Emotion / Psychology</label>
            <select name="emotion" value={form.emotion} onChange={handleChange} className="form-control">
              <option value="">Select emotion...</option>
              <option value="Confident">Confident</option>
              <option value="Fearful">Fearful</option>
              <option value="Greedy">Greedy</option>
              <option value="Calm">Calm</option>
              <option value="Impulsive">Impulsive</option>
              <option value="Disciplined">Disciplined</option>
              <option value="FOMO">FOMO</option>
            </select>
          </div>
        </div>
      )}

      {/* Submit */}
      <button
        type="submit"
        className={`submit-btn ${form.type === 'profit' ? 'submit-profit' : 'submit-loss'} ${submitting ? 'loading' : ''}`}
        disabled={submitting}
      >
        {submitting ? (
          <>
            <span className="spinner"></span>
            Saving...
          </>
        ) : (
          <>
            <i className={`fas fa-${form.type === 'profit' ? 'plus-circle' : 'minus-circle'}`}></i>
            Log {form.type === 'profit' ? 'Profit' : 'Loss'}
          </>
        )}
      </button>
    </form>
  );
}
