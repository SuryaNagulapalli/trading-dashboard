// src/pages/IPOPage/IPOPage.js
import React, { useState, useMemo } from 'react';
import { useIPO, ALLOTMENT_STATUS, IPO_CATEGORIES } from '../../context/IPOContext';
import { formatCurrency } from '../../utils/calculations';
import { formatDate, getToday } from '../../utils/dateHelpers';
import './IPOPage.css';

/* ─── helpers ─────────────────────────────── */
const STATUS_META = {
  [ALLOTMENT_STATUS.PENDING]:      { label: 'Pending',       color: 'amber',  icon: 'fas fa-clock' },
  [ALLOTMENT_STATUS.ALLOTTED]:     { label: 'Allotted ✓',    color: 'green',  icon: 'fas fa-check-circle' },
  [ALLOTMENT_STATUS.NOT_ALLOTTED]: { label: 'Not Allotted',  color: 'red',    icon: 'fas fa-times-circle' },
  [ALLOTMENT_STATUS.PARTIAL]:      { label: 'Partial',       color: 'blue',   icon: 'fas fa-circle-half-stroke' },
};

const EMPTY_FORM = {
  companyName: '', symbol: '', category: 'Mainboard',
  issuePrice: '', lotSize: '', lotsApplied: '',
  appliedAmount: '', appliedDate: getToday(),
  status: ALLOTMENT_STATUS.PENDING,
  allottedShares: '', allottedAmount: '',
  listingDate: '', listingPrice: '',
  exchange: 'NSE', registrar: '', notes: '',
};

/* ─── Stat Card ───────────────────────────── */
function StatCard({ icon, iconClass, label, value, sub, subClass }) {
  return (
    <div className="ipo-stat-card glass-card">
      <div className="ipo-stat-icon-wrap">
        <div className={`ipo-stat-icon ${iconClass}`}><i className={icon}></i></div>
      </div>
      <div className="ipo-stat-value">{value}</div>
      <div className="ipo-stat-label">{label}</div>
      {sub && <div className={`ipo-stat-sub ${subClass || ''}`}>{sub}</div>}
    </div>
  );
}

/* ─── Main Component ─────────────────────── */
export default function IPOPage() {
  const { ipos, stats, addIPO, updateIPO, deleteIPO } = useIPO();

  const [showForm, setShowForm]           = useState(false);
  const [form, setForm]                   = useState(EMPTY_FORM);
  const [editId, setEditId]               = useState(null);
  const [errors, setErrors]               = useState({});
  const [filterStatus, setFilterStatus]   = useState('all');
  const [search, setSearch]               = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [submitting, setSubmitting]       = useState(false);
  const [activeTab, setActiveTab]         = useState('all'); // all | applied | allotted

  /* ── auto-calc applied amount when lot fields change ── */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => {
      const updated = { ...f, [name]: value };
      if ((name === 'issuePrice' || name === 'lotSize' || name === 'lotsApplied')) {
        const price = Number(name === 'issuePrice' ? value : updated.issuePrice);
        const lot   = Number(name === 'lotSize'    ? value : updated.lotSize);
        const lots  = Number(name === 'lotsApplied'? value : updated.lotsApplied);
        if (price > 0 && lot > 0 && lots > 0) updated.appliedAmount = String(price * lot * lots);
      }
      // auto allotted amount = 1 lot by default when status set to allotted
      if (name === 'status' && value === ALLOTMENT_STATUS.ALLOTTED && !updated.allottedShares) {
        updated.allottedShares = updated.lotSize;
        const price = Number(updated.issuePrice);
        const ls    = Number(updated.lotSize);
        if (price > 0 && ls > 0) updated.allottedAmount = String(price * ls);
      }
      return updated;
    });
    if (errors[name]) setErrors(e => ({ ...e, [name]: '' }));
  };

  const validate = () => {
    const e = {};
    if (!form.companyName.trim()) e.companyName = 'Company name is required';
    if (!form.issuePrice || isNaN(form.issuePrice) || Number(form.issuePrice) <= 0) e.issuePrice = 'Valid issue price required';
    if (!form.lotSize    || isNaN(form.lotSize)    || Number(form.lotSize)    <= 0) e.lotSize    = 'Valid lot size required';
    if (!form.lotsApplied|| isNaN(form.lotsApplied)|| Number(form.lotsApplied)<= 0) e.lotsApplied= 'Lots applied required';
    if (!form.appliedDate) e.appliedDate = 'Application date required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 300));
    const payload = {
      ...form,
      issuePrice:      Number(form.issuePrice),
      lotSize:         Number(form.lotSize),
      lotsApplied:     Number(form.lotsApplied),
      appliedAmount:   Number(form.appliedAmount),
      allottedShares:  Number(form.allottedShares) || 0,
      allottedAmount:  Number(form.allottedAmount) || 0,
      listingPrice:    Number(form.listingPrice)   || 0,
    };
    if (editId) { updateIPO({ ...payload, id: editId }); setEditId(null); }
    else          addIPO(payload);
    setForm(EMPTY_FORM);
    setShowForm(false);
    setSubmitting(false);
  };

  const handleEdit = (ipo) => {
    setForm({ ...EMPTY_FORM, ...ipo,
      issuePrice:   String(ipo.issuePrice),
      lotSize:      String(ipo.lotSize),
      lotsApplied:  String(ipo.lotsApplied),
      appliedAmount:String(ipo.appliedAmount),
      allottedShares:String(ipo.allottedShares || ''),
      allottedAmount: String(ipo.allottedAmount|| ''),
      listingPrice:  String(ipo.listingPrice  || ''),
    });
    setEditId(ipo.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancel = () => {
    setForm(EMPTY_FORM); setEditId(null); setShowForm(false); setErrors({});
  };

  /* ── filtered list ── */
  const filtered = useMemo(() => {
    let list = [...ipos];
    if (filterStatus !== 'all') list = list.filter(i => i.status === filterStatus);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(i =>
        i.companyName?.toLowerCase().includes(q) ||
        i.symbol?.toLowerCase().includes(q) ||
        i.category?.toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => b.appliedDate.localeCompare(a.appliedDate));
  }, [ipos, filterStatus, search]);

  /* ── listing gain for a single IPO ── */
  const listingGain = (ipo) => {
    if (!ipo.listingPrice || !ipo.issuePrice || !ipo.allottedShares) return null;
    return (Number(ipo.listingPrice) - Number(ipo.issuePrice)) * Number(ipo.allottedShares);
  };

  const listingGainPct = (ipo) => {
    if (!ipo.listingPrice || !ipo.issuePrice) return null;
    return ((Number(ipo.listingPrice) - Number(ipo.issuePrice)) / Number(ipo.issuePrice)) * 100;
  };

  return (
    <div className="ipo-page animate-fadeIn">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>IPO Tracker</h1>
          <p>Track applied IPOs, allotment status, and listing gains</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowForm(s => !s); setEditId(null); setForm(EMPTY_FORM); }}>
          <i className={`fas fa-${showForm ? 'times' : 'plus'}`}></i>
          {showForm ? 'Cancel' : 'Add IPO'}
        </button>
      </div>

      {/* ── Stats Row ── */}
      <div className="ipo-stats-grid">
        <StatCard icon="fas fa-list-check"    iconClass="icon-blue"   label="Total Applied"    value={stats.total}         sub={`${stats.pending} pending`} />
        <StatCard icon="fas fa-check-circle"  iconClass="icon-green"  label="Allotted"         value={stats.allotted}      sub={`${stats.successRate.toFixed(0)}% success rate`} subClass="text-profit" />
        <StatCard icon="fas fa-times-circle"  iconClass="icon-red"    label="Not Allotted"     value={stats.notAllotted}   />
        <StatCard icon="fas fa-wallet"        iconClass="icon-purple" label="Total Applied ₹"  value={formatCurrency(stats.totalAppliedAmount, true)} />
        <StatCard icon="fas fa-coins"         iconClass="icon-amber"  label="Amount Blocked"   value={formatCurrency(stats.totalAllottedAmount, true)} sub="in allotted IPOs" />
        <StatCard icon={stats.totalListingGain >= 0 ? 'fas fa-arrow-trend-up' : 'fas fa-arrow-trend-down'}
                  iconClass={stats.totalListingGain >= 0 ? 'icon-green' : 'icon-red'}
                  label="Total Listing Gain"
                  value={formatCurrency(stats.totalListingGain)}
                  subClass={stats.totalListingGain >= 0 ? 'text-profit' : 'text-loss'}
                  sub={stats.totalListingGain >= 0 ? 'Profit from listings' : 'Loss from listings'} />
      </div>

      {/* ── ADD / EDIT FORM ── */}
      {showForm && (
        <div className="ipo-form-card glass-card animate-fadeInUp">
          <div className="ipo-form-header">
            <div className="ipo-form-icon"><i className="fas fa-file-invoice"></i></div>
            <div>
              <h2>{editId ? 'Edit IPO Entry' : 'New IPO Application'}</h2>
              <p>Fill in the IPO details below</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* Row 1 */}
            <div className="ipo-form-row-3">
              <div className="form-group">
                <label className="form-label">Company Name *</label>
                <input name="companyName" value={form.companyName} onChange={handleChange}
                  className={`form-control ${errors.companyName ? 'error-input' : ''}`}
                  placeholder="e.g. Ola Electric" />
                {errors.companyName && <p className="field-error"><i className="fas fa-exclamation-circle"></i> {errors.companyName}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Symbol / Ticker</label>
                <input name="symbol" value={form.symbol} onChange={handleChange}
                  className="form-control" placeholder="e.g. OLAELEC" />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select name="category" value={form.category} onChange={handleChange} className="form-control">
                  {IPO_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {/* Row 2 */}
            <div className="ipo-form-row-4">
              <div className="form-group">
                <label className="form-label">Issue Price (₹) *</label>
                <input name="issuePrice" type="number" value={form.issuePrice} onChange={handleChange}
                  className={`form-control ${errors.issuePrice ? 'error-input' : ''}`} placeholder="0.00" min="1" />
                {errors.issuePrice && <p className="field-error"><i className="fas fa-exclamation-circle"></i> {errors.issuePrice}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Lot Size (shares) *</label>
                <input name="lotSize" type="number" value={form.lotSize} onChange={handleChange}
                  className={`form-control ${errors.lotSize ? 'error-input' : ''}`} placeholder="0" min="1" />
                {errors.lotSize && <p className="field-error"><i className="fas fa-exclamation-circle"></i> {errors.lotSize}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Lots Applied *</label>
                <input name="lotsApplied" type="number" value={form.lotsApplied} onChange={handleChange}
                  className={`form-control ${errors.lotsApplied ? 'error-input' : ''}`} placeholder="1" min="1" />
                {errors.lotsApplied && <p className="field-error"><i className="fas fa-exclamation-circle"></i> {errors.lotsApplied}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Applied Amount (₹)</label>
                <input name="appliedAmount" type="number" value={form.appliedAmount} onChange={handleChange}
                  className="form-control ipo-amount-field" placeholder="Auto-calculated" readOnly={!!(form.issuePrice && form.lotSize && form.lotsApplied)} />
              </div>
            </div>

            {/* Row 3 */}
            <div className="ipo-form-row-3">
              <div className="form-group">
                <label className="form-label">Application Date *</label>
                <input name="appliedDate" type="date" value={form.appliedDate} onChange={handleChange}
                  className={`form-control ${errors.appliedDate ? 'error-input' : ''}`} max={getToday()} />
              </div>
              <div className="form-group">
                <label className="form-label">Exchange</label>
                <select name="exchange" value={form.exchange} onChange={handleChange} className="form-control">
                  <option>NSE</option><option>BSE</option><option>NSE + BSE</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Registrar</label>
                <input name="registrar" value={form.registrar} onChange={handleChange}
                  className="form-control" placeholder="e.g. KFin Tech" />
              </div>
            </div>

            {/* Allotment section */}
            <div className="ipo-allotment-section">
              <div className="ipo-section-divider">
                <span>Allotment Details</span>
              </div>
              <div className="ipo-form-row-4">
                <div className="form-group">
                  <label className="form-label">Allotment Status</label>
                  <select name="status" value={form.status} onChange={handleChange} className="form-control">
                    {Object.entries(ALLOTMENT_STATUS).map(([k, v]) => (
                      <option key={v} value={v}>{STATUS_META[v].label}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Allotted Shares</label>
                  <input name="allottedShares" type="number" value={form.allottedShares} onChange={handleChange}
                    className="form-control" placeholder="0"
                    disabled={form.status === ALLOTMENT_STATUS.NOT_ALLOTTED || form.status === ALLOTMENT_STATUS.PENDING} />
                </div>
                <div className="form-group">
                  <label className="form-label">Allotted Amount (₹)</label>
                  <input name="allottedAmount" type="number" value={form.allottedAmount} onChange={handleChange}
                    className="form-control" placeholder="0"
                    disabled={form.status === ALLOTMENT_STATUS.NOT_ALLOTTED || form.status === ALLOTMENT_STATUS.PENDING} />
                </div>
                <div className="form-group">
                  <label className="form-label">Listing Date</label>
                  <input name="listingDate" type="date" value={form.listingDate} onChange={handleChange} className="form-control" />
                </div>
              </div>
              <div className="ipo-form-row-3">
                <div className="form-group">
                  <label className="form-label">Listing Price (₹)</label>
                  <input name="listingPrice" type="number" value={form.listingPrice} onChange={handleChange}
                    className="form-control" placeholder="0.00"
                    disabled={form.status !== ALLOTMENT_STATUS.ALLOTTED && form.status !== ALLOTMENT_STATUS.PARTIAL} />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Notes</label>
                  <input name="notes" value={form.notes} onChange={handleChange}
                    className="form-control" placeholder="Any notes about this IPO..." />
                </div>
              </div>
            </div>

            {/* Preview calc */}
            {form.issuePrice && form.lotSize && form.lotsApplied && (
              <div className="ipo-calc-preview">
                <div className="ipo-calc-item">
                  <span>Total Shares</span>
                  <strong>{Number(form.lotSize) * Number(form.lotsApplied)}</strong>
                </div>
                <div className="ipo-calc-item">
                  <span>Applied Amount</span>
                  <strong className="text-accent">{formatCurrency(Number(form.appliedAmount) || 0)}</strong>
                </div>
                {form.listingPrice && form.allottedShares && (
                  <>
                    <div className="ipo-calc-item">
                      <span>Listing Gain</span>
                      <strong className={(Number(form.listingPrice) - Number(form.issuePrice)) >= 0 ? 'text-profit' : 'text-loss'}>
                        {formatCurrency((Number(form.listingPrice) - Number(form.issuePrice)) * Number(form.allottedShares))}
                      </strong>
                    </div>
                    <div className="ipo-calc-item">
                      <span>Gain %</span>
                      <strong className={(Number(form.listingPrice) - Number(form.issuePrice)) >= 0 ? 'text-profit' : 'text-loss'}>
                        {(((Number(form.listingPrice) - Number(form.issuePrice)) / Number(form.issuePrice)) * 100).toFixed(2)}%
                      </strong>
                    </div>
                  </>
                )}
              </div>
            )}

            <div className="ipo-form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? <><span className="spinner"></span> Saving...</> : <><i className="fas fa-save"></i> {editId ? 'Update IPO' : 'Save IPO'}</>}
              </button>
              <button type="button" className="btn btn-outline" onClick={handleCancel}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* ── FILTERS ── */}
      <div className="ipo-filter-bar glass-card">
        <div className="search-box">
          <i className="fas fa-search search-icon-inner"></i>
          <input className="search-input" placeholder="Search IPOs…" value={search}
            onChange={e => setSearch(e.target.value)} />
          {search && <button className="search-clear" onClick={() => setSearch('')}><i className="fas fa-times"></i></button>}
        </div>
        <div className="filter-pills">
          {[
            { v: 'all',                        l: 'All' },
            { v: ALLOTMENT_STATUS.PENDING,      l: 'Pending' },
            { v: ALLOTMENT_STATUS.ALLOTTED,     l: 'Allotted' },
            { v: ALLOTMENT_STATUS.NOT_ALLOTTED, l: 'Not Allotted' },
            { v: ALLOTMENT_STATUS.PARTIAL,      l: 'Partial' },
          ].map(f => (
            <button key={f.v}
              className={`filter-pill ${filterStatus === f.v ? 'active-all' : ''}`}
              onClick={() => setFilterStatus(f.v)}>
              {f.l}
            </button>
          ))}
        </div>
        <span className="result-count">{filtered.length} IPOs</span>
      </div>

      {/* ── TABLE ── */}
      {filtered.length === 0 ? (
        <div className="glass-card">
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No IPOs found</h3>
            <p>{ipos.length === 0 ? 'Click "Add IPO" to start tracking your applications.' : 'Try changing your filters.'}</p>
          </div>
        </div>
      ) : (
        <div className="glass-card ipo-table-card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Category</th>
                  <th>Issue Price</th>
                  <th>Lots</th>
                  <th>Applied ₹</th>
                  <th>Status</th>
                  <th>Allotted</th>
                  <th>Listing Price</th>
                  <th>Gain / Loss</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(ipo => {
                  const gain    = listingGain(ipo);
                  const gainPct = listingGainPct(ipo);
                  const meta    = STATUS_META[ipo.status];
                  return (
                    <tr key={ipo.id}>
                      <td>
                        <div className="ipo-company-cell">
                          <span className="ipo-company-name">{ipo.companyName}</span>
                          {ipo.symbol && <span className="ipo-symbol">{ipo.symbol}</span>}
                        </div>
                      </td>
                      <td><span className={`tag ipo-cat-${ipo.category?.toLowerCase().replace(' ','-')}`}>{ipo.category}</span></td>
                      <td><span className="mono-val">₹{ipo.issuePrice?.toLocaleString()}</span></td>
                      <td><span className="mono-val">{ipo.lotsApplied} × {ipo.lotSize}</span></td>
                      <td><span className="mono-val text-accent">{formatCurrency(ipo.appliedAmount)}</span></td>
                      <td>
                        <span className={`ipo-status-badge status-${meta.color}`}>
                          <i className={meta.icon}></i> {meta.label}
                        </span>
                      </td>
                      <td>
                        {ipo.allottedShares > 0
                          ? <span className="mono-val text-profit">{ipo.allottedShares} shares</span>
                          : <span className="text-muted">—</span>}
                      </td>
                      <td>
                        {ipo.listingPrice > 0
                          ? <span className="mono-val">₹{ipo.listingPrice?.toLocaleString()}</span>
                          : <span className="text-muted">—</span>}
                      </td>
                      <td>
                        {gain !== null ? (
                          <div className="ipo-gain-cell">
                            <span className={gain >= 0 ? 'text-profit' : 'text-loss'}>{formatCurrency(gain)}</span>
                            <span className={`ipo-gain-pct ${gain >= 0 ? 'profit' : 'loss'}`}>
                              {gain >= 0 ? '+' : ''}{gainPct.toFixed(2)}%
                            </span>
                          </div>
                        ) : <span className="text-muted">—</span>}
                      </td>
                      <td><span className="ipo-date">{formatDate(ipo.appliedDate)}</span></td>
                      <td>
                        <div className="ipo-row-actions">
                          <button className="ipo-edit-btn" onClick={() => handleEdit(ipo)} title="Edit">
                            <i className="fas fa-pen"></i>
                          </button>
                          {deleteConfirm === ipo.id ? (
                            <>
                              <button className="btn-danger-sm" onClick={() => { deleteIPO(ipo.id); setDeleteConfirm(null); }}>Yes</button>
                              <button className="btn-cancel-sm" onClick={() => setDeleteConfirm(null)}>No</button>
                            </>
                          ) : (
                            <button className="delete-btn" onClick={() => setDeleteConfirm(ipo.id)} title="Delete">
                              <i className="fas fa-trash-alt"></i>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}