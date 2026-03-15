// src/components/TradeTable/TradeTable.js
import React, { useState, useMemo } from 'react';
import { useTrades } from '../../context/TradeContext';
import { formatCurrency } from '../../utils/calculations';
import { formatDate } from '../../utils/dateHelpers';
import './TradeTable.css';

const TYPE_TAG_CLASS = {
  Equity: 'tag-equity',
  Options: 'tag-options',
  Futures: 'tag-futures',
  Crypto: 'tag-crypto',
  Forex: 'tag-forex',
  Commodity: 'tag-amber',
};

export default function TradeTable({ limit, showSearch = true }) {
  const { trades, deleteTrade } = useTrades();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleSort = (key) => {
    if (sortKey === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('desc'); }
  };

  const filtered = useMemo(() => {
    let list = [...trades];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        t.symbol?.toLowerCase().includes(q) ||
        t.notes?.toLowerCase().includes(q) ||
        t.tradeType?.toLowerCase().includes(q) ||
        t.strategy?.toLowerCase().includes(q) ||
        t.date.includes(q)
      );
    }
    if (filterType !== 'all') list = list.filter(t => t.type === filterType);
    list.sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey];
      if (sortKey === 'amount') { va = Number(va); vb = Number(vb); }
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    if (limit) list = list.slice(0, limit);
    return list;
  }, [trades, search, filterType, sortKey, sortDir, limit]);

  const SortIcon = ({ col }) => (
    <i
      className={`fas fa-sort${sortKey === col ? (sortDir === 'asc' ? '-up' : '-down') : ''} sort-icon ${sortKey === col ? 'active' : ''}`}
    ></i>
  );

  return (
    <div className="trade-table-wrapper">
      {/* Controls */}
      {showSearch && (
        <div className="table-controls">
          <div className="search-box">
            <i className="fas fa-search search-icon-inner"></i>
            <input
              type="text"
              placeholder="Search trades..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="search-input"
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch('')}>
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
          <div className="filter-pills">
            {['all', 'profit', 'loss'].map(f => (
              <button
                key={f}
                className={`filter-pill ${filterType === f ? 'active-' + f : ''}`}
                onClick={() => setFilterType(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <span className="result-count">{filtered.length} entries</span>
        </div>
      )}

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <h3>No trades found</h3>
          <p>{trades.length === 0 ? 'Start logging your trades to see them here.' : 'Try adjusting your search filters.'}</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th onClick={() => handleSort('date')} className="sortable">
                  Date <SortIcon col="date" />
                </th>
                <th>Type</th>
                <th>Symbol</th>
                <th onClick={() => handleSort('amount')} className="sortable">
                  Amount <SortIcon col="amount" />
                </th>
                <th>P&L</th>
                <th>Strategy</th>
                <th>Notes</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(trade => (
                <tr key={trade.id} className="trade-row">
                  <td>
                    <span className="trade-date">{formatDate(trade.date)}</span>
                  </td>
                  <td>
                    {trade.tradeType ? (
                      <span className={`tag ${TYPE_TAG_CLASS[trade.tradeType] || ''}`}>
                        {trade.tradeType}
                      </span>
                    ) : <span className="text-muted">—</span>}
                  </td>
                  <td>
                    <span className="trade-symbol">{trade.symbol || '—'}</span>
                  </td>
                  <td>
                    <span className={`trade-amount ${trade.type}`}>
                      {trade.type === 'profit' ? '+' : '-'}{formatCurrency(trade.amount)}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${trade.type === 'profit' ? 'badge-profit' : 'badge-loss'}`}>
                      <i className={`fas fa-arrow-${trade.type === 'profit' ? 'up' : 'down'}`}></i>
                      {trade.type.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <span className="text-secondary" style={{ fontSize: '0.82rem' }}>
                      {trade.strategy || '—'}
                    </span>
                  </td>
                  <td>
                    <span className="trade-notes" title={trade.notes}>
                      {trade.notes ? trade.notes.substring(0, 40) + (trade.notes.length > 40 ? '...' : '') : '—'}
                    </span>
                  </td>
                  <td>
                    {deleteConfirm === trade.id ? (
                      <div className="delete-confirm">
                        <button className="btn-danger-sm" onClick={() => { deleteTrade(trade.id); setDeleteConfirm(null); }}>
                          Confirm
                        </button>
                        <button className="btn-cancel-sm" onClick={() => setDeleteConfirm(null)}>
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        className="delete-btn"
                        onClick={() => setDeleteConfirm(trade.id)}
                        title="Delete trade"
                      >
                        <i className="fas fa-trash-alt"></i>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
