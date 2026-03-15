import React, { useState, useMemo } from 'react';
import { useTrades } from '../../context/TradeContext';
import ReportsSummary from '../../components/ReportsSummary/ReportsSummary';
import { PnLLineChart, MonthlyBarChart, WinLossPie } from '../../components/Charts/Charts';
import { getTradesInRange, calculateStats, formatCurrency, getMonthlyBreakdown } from '../../utils/calculations';
import { getRangeStart, getToday, formatDate } from '../../utils/dateHelpers';
import './ReportsPage.css';

const PERIODS = [
  { label: '1 Week',   value: '1W' },
  { label: '1 Month',  value: '1M' },
  { label: '6 Months', value: '6M' },
  { label: '1 Year',   value: '1Y' },
  { label: 'All Time', value: 'ALL' },
];

export default function ReportsPage() {
  const { trades, startingCapital } = useTrades();
  const [period, setPeriod]         = useState('1M');
  const [dateFrom, setDateFrom]     = useState('');
  const [dateTo, setDateTo]         = useState(getToday());
  const [customMode, setCustomMode] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting]   = useState(null);

  /* ── Filtered trades for selected period ── */
  const filteredTrades = useMemo(() => {
    if (customMode) {
      if (!dateFrom) return trades;
      return getTradesInRange(trades, dateFrom, dateTo || getToday());
    }
    if (period === 'ALL') return trades;
    return getTradesInRange(trades, getRangeStart(period), getToday());
  }, [trades, period, dateFrom, dateTo, customMode]);

  /* ── Stats ONLY for the filtered period ── */
  const stats = useMemo(
    () => calculateStats(filteredTrades, startingCapital),
    [filteredTrades, startingCapital]
  );

  /* ── Period label for display ── */
  const periodLabel = customMode
    ? `${dateFrom || '…'} → ${dateTo}`
    : PERIODS.find(p => p.value === period)?.label || period;

  /* ─────────────── EXPORT HANDLERS ─────────────── */

  const handleExportCSV = () => {
    const headers = ['Date','Type','Amount','Symbol','TradeType','Strategy','Notes','Emotion'];
    const rows = filteredTrades.map(t => [
      t.date, t.type, t.amount, t.symbol || '', t.tradeType || '',
      t.strategy || '', (t.notes || '').replace(/,/g, ';'), t.emotion || '',
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `trading-journal-${period}-${getToday()}.csv`; a.click();
    URL.revokeObjectURL(url);
    setExportOpen(false);
  };

  const handleExportXLSX = async () => {
    setExporting('xlsx');
    try {
      // Build a simple HTML table that Excel can open
      const rows = filteredTrades.map(t =>
        `<tr>
          <td>${t.date}</td>
          <td>${t.type.toUpperCase()}</td>
          <td>${t.amount}</td>
          <td>${t.symbol || ''}</td>
          <td>${t.tradeType || ''}</td>
          <td>${t.strategy || ''}</td>
          <td>${(t.notes || '').replace(/</g,'&lt;')}</td>
          <td>${t.emotion || ''}</td>
        </tr>`
      ).join('');

      const summaryRows = `
        <tr><td><b>Total Profit</b></td><td>${formatCurrency(stats.totalProfit)}</td></tr>
        <tr><td><b>Total Loss</b></td><td>${formatCurrency(stats.totalLoss)}</td></tr>
        <tr><td><b>Net P&amp;L</b></td><td>${formatCurrency(stats.netPnL)}</td></tr>
        <tr><td><b>Win Rate</b></td><td>${stats.winRate.toFixed(1)}%</td></tr>
        <tr><td><b>Profitable Days</b></td><td>${stats.profitableDays}</td></tr>
        <tr><td><b>Losing Days</b></td><td>${stats.losingDays}</td></tr>
        <tr><td><b>Total Trading Days</b></td><td>${stats.totalTradingDays}</td></tr>
        <tr><td><b>ROI</b></td><td>${stats.roi.toFixed(2)}%</td></tr>
      `;

      const html = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office"
              xmlns:x="urn:schemas-microsoft-com:office:excel"
              xmlns="http://www.w3.org/TR/REC-html40">
        <head><meta charset="UTF-8"/>
          <style>
            table { border-collapse: collapse; }
            th, td { border: 1px solid #ccc; padding: 6px 10px; font-size: 12px; }
            th { background: #1e3a8a; color: white; font-weight: bold; }
            .summary-header { background: #065f46; color: white; }
          </style>
        </head>
        <body>
          <h2>Trading Journal Report — ${periodLabel}</h2>
          <p>Generated: ${formatDate(getToday())}</p>
          <h3>Summary</h3>
          <table><tbody>${summaryRows}</tbody></table>
          <br/>
          <h3>Trade History</h3>
          <table>
            <thead><tr>
              <th>Date</th><th>Type</th><th>Amount (₹)</th><th>Symbol</th>
              <th>Trade Type</th><th>Strategy</th><th>Notes</th><th>Emotion</th>
            </tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </body></html>`;

      const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url; a.download = `trading-report-${period}-${getToday()}.xls`; a.click();
      URL.revokeObjectURL(url);
    } catch(e) { console.error(e); }
    setExporting(null);
    setExportOpen(false);
  };

  const handleExportPDF = async () => {
    setExporting('pdf');
    try {
      const { default: jsPDF }     = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');
      const doc = new jsPDF({ orientation: 'landscape' });

      // Header bar
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, 300, 22, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(255,255,255);
      doc.text('Trading Journal Report', 14, 14);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(148, 163, 184);
      doc.text(`Period: ${periodLabel}   |   Generated: ${formatDate(getToday())}   |   ${filteredTrades.length} trades`, 14, 20);

      // Summary table
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('Performance Summary', 14, 32);

      const summaryData = [
        ['Total Profit', formatCurrency(stats.totalProfit), 'Total Loss', formatCurrency(stats.totalLoss)],
        ['Net P&L', formatCurrency(stats.netPnL), 'ROI', `${stats.roi.toFixed(2)}%`],
        ['Win Rate', `${stats.winRate.toFixed(1)}%`, 'Trading Days', String(stats.totalTradingDays)],
        ['Profitable Days', String(stats.profitableDays), 'Losing Days', String(stats.losingDays)],
        ['Best Day', stats.bestDay && stats.bestDay.net > 0 ? formatCurrency(stats.bestDay.net) : '—',
         'Worst Day', stats.worstDay && stats.worstDay.net < 0 ? formatCurrency(stats.worstDay.net) : '—'],
      ];

      autoTable(doc, {
        startY: 36, head: [['Metric','Value','Metric','Value']],
        body: summaryData, theme: 'grid',
        headStyles: { fillColor: [30,58,138], textColor:255, fontStyle:'bold', fontSize:9 },
        styles: { fontSize:9 },
        columnStyles: { 1: { fontStyle:'bold', textColor:[16,185,129] }, 3: { fontStyle:'bold', textColor:[239,68,68] } },
      });

      // Monthly table
      const monthly = getMonthlyBreakdown(filteredTrades);
      if (monthly.length > 0) {
        const y2 = doc.lastAutoTable.finalY + 8;
        doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
        doc.text('Monthly Breakdown', 14, y2);
        autoTable(doc, {
          startY: y2 + 4,
          head: [['Month','Profit','Loss','Net','Trades']],
          body: monthly.map(m => [m.label, formatCurrency(m.profit), formatCurrency(m.loss), formatCurrency(m.net), m.count]),
          theme: 'striped',
          headStyles: { fillColor: [30,58,138], textColor:255, fontStyle:'bold', fontSize:9 },
          styles: { fontSize: 9 },
          columnStyles: {
            1: { textColor:[16,185,129] },
            2: { textColor:[239,68,68] },
            3: { fontStyle:'bold' },
          },
        });
      }

      // Trade history
      const y3 = doc.lastAutoTable.finalY + 8;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
      doc.text('Trade History', 14, y3);
      autoTable(doc, {
        startY: y3 + 4,
        head: [['Date','Symbol','Category','P/L','Amount','Strategy','Notes']],
        body: filteredTrades.map(t => [
          formatDate(t.date), t.symbol || '—', t.tradeType || '—',
          t.type.toUpperCase(), formatCurrency(t.amount), t.strategy || '—',
          (t.notes || '').substring(0,40),
        ]),
        theme: 'striped',
        headStyles: { fillColor: [30,58,138], textColor:255, fontStyle:'bold', fontSize:8 },
        styles: { fontSize:8 },
        columnStyles: {
          3: { fontStyle:'bold' },
          4: { fontStyle:'bold' },
        },
        didParseCell(data) {
          if (data.column.index === 3 && data.section === 'body') {
            data.cell.styles.textColor = data.cell.text[0] === 'PROFIT' ? [16,185,129] : [239,68,68];
          }
        },
      });

      doc.save(`trading-report-${period}-${getToday()}.pdf`);
    } catch(err) {
      alert('PDF export failed. Make sure jspdf and jspdf-autotable are installed.');
      console.error(err);
    }
    setExporting(null);
    setExportOpen(false);
  };

  /* ─────────────── RENDER ─────────────── */
  return (
    <div className="reports-page animate-fadeIn">
      <div className="page-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Performance breakdown for: <strong>{periodLabel}</strong> — {filteredTrades.length} trades</p>
        </div>

        {/* Export Dropdown */}
        <div className="export-dropdown-wrap">
          <button className="btn btn-primary btn-sm" onClick={() => setExportOpen(o => !o)}>
            <i className="fas fa-download"></i>
            Download Report
            <i className={`fas fa-chevron-${exportOpen ? 'up' : 'down'}`} style={{fontSize:'0.7rem'}}></i>
          </button>
          {exportOpen && (
            <div className="export-dropdown animate-fadeInUp">
              <p className="export-dropdown-label">Choose Format</p>
              <button className="export-option" onClick={handleExportCSV}>
                <div className="export-icon csv"><i className="fas fa-file-csv"></i></div>
                <div><p>CSV File</p><span>Comma-separated values</span></div>
              </button>
              <button className="export-option" onClick={handleExportXLSX} disabled={exporting === 'xlsx'}>
                <div className="export-icon xlsx"><i className="fas fa-file-excel"></i></div>
                <div><p>Excel (XLS)</p><span>Open in Microsoft Excel</span></div>
                {exporting === 'xlsx' && <i className="fas fa-spinner fa-spin" style={{marginLeft:'auto'}}></i>}
              </button>
              <button className="export-option" onClick={handleExportPDF} disabled={exporting === 'pdf'}>
                <div className="export-icon pdf"><i className="fas fa-file-pdf"></i></div>
                <div><p>PDF Report</p><span>Formatted report with tables</span></div>
                {exporting === 'pdf' && <i className="fas fa-spinner fa-spin" style={{marginLeft:'auto'}}></i>}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Period Selector */}
      <div className="period-selector glass-card">
        <div className="period-pills">
          {PERIODS.map(p => (
            <button
              key={p.value}
              className={`period-pill ${!customMode && period === p.value ? 'active' : ''}`}
              onClick={() => { setPeriod(p.value); setCustomMode(false); setExportOpen(false); }}
            >
              {p.label}
            </button>
          ))}
          <button
            className={`period-pill ${customMode ? 'active' : ''}`}
            onClick={() => setCustomMode(true)}
          >
            <i className="fas fa-calendar"></i> Custom
          </button>
        </div>

        {customMode && (
          <div className="custom-date-range animate-fadeInUp">
            <div className="form-group">
              <label className="form-label">From</label>
              <input type="date" className="form-control" value={dateFrom}
                onChange={e => setDateFrom(e.target.value)} max={dateTo || getToday()} />
            </div>
            <div className="form-group">
              <label className="form-label">To</label>
              <input type="date" className="form-control" value={dateTo}
                onChange={e => setDateTo(e.target.value)} max={getToday()} />
            </div>
          </div>
        )}

        <div className="period-result-info">
          <span className="result-count">
            <i className="fas fa-database"></i>
            {filteredTrades.length} trades · {periodLabel}
          </span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="glass-card reports-section">
        <h2 className="reports-section-title">
          Performance Summary
          <span className="period-tag">{periodLabel}</span>
        </h2>
        <ReportsSummary stats={stats} period={period} />
      </div>

      {/* Charts */}
      <div className="reports-charts-grid">
        <div className="glass-card chart-card">
          <div className="chart-card-header">
            <div>
              <h3 className="chart-title">P&L Timeline</h3>
              <p className="chart-sub">Cumulative performance · {periodLabel}</p>
            </div>
            <span className={`chart-pnl-badge ${stats.netPnL >= 0 ? 'profit' : 'loss'}`}>
              {stats.netPnL >= 0 ? '+' : ''}{formatCurrency(stats.netPnL)}
            </span>
          </div>
          <PnLLineChart trades={filteredTrades} height={260} />
        </div>

        <div className="glass-card chart-card">
          <div className="chart-card-header">
            <div>
              <h3 className="chart-title">Win vs Loss Distribution</h3>
              <p className="chart-sub">{stats.profitableDays}W / {stats.losingDays}L · {periodLabel}</p>
            </div>
          </div>
          <WinLossPie stats={stats} height={260} />
        </div>
      </div>

      <div className="glass-card chart-card-full">
        <div className="chart-card-header">
          <div>
            <h3 className="chart-title">Monthly Breakdown</h3>
            <p className="chart-sub">Profit vs loss per month · {periodLabel}</p>
          </div>
        </div>
        <MonthlyBarChart trades={filteredTrades} height={260} />
      </div>
    </div>
  );
}
