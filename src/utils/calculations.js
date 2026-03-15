// src/utils/calculations.js

/**
 * Calculate comprehensive stats from trades array
 */
export function calculateStats(trades, startingCapital) {
  if (!trades || trades.length === 0) {
    return {
      currentBalance: startingCapital,
      totalProfit: 0,
      totalLoss: 0,
      netPnL: 0,
      winRate: 0,
      totalTradingDays: 0,
      todayPnL: 0,
      roi: 0,
      bestDay: null,
      worstDay: null,
      profitableDays: 0,
      losingDays: 0,
    };
  }

  // Group trades by date to compute per-day P&L
  const byDate = {};
  trades.forEach(trade => {
    const date = trade.date;
    if (!byDate[date]) byDate[date] = { profit: 0, loss: 0, trades: [] };
    const amount = Number(trade.amount);
    if (trade.type === 'profit') byDate[date].profit += amount;
    else byDate[date].loss += amount;
    byDate[date].trades.push(trade);
  });

  // Per-day net
  const dayResults = Object.entries(byDate).map(([date, data]) => ({
    date,
    net: data.profit - data.loss,
    profit: data.profit,
    loss: data.loss,
    trades: data.trades,
  }));

  const totalProfit = dayResults.reduce((s, d) => s + d.profit, 0);
  const totalLoss = dayResults.reduce((s, d) => s + d.loss, 0);
  const netPnL = totalProfit - totalLoss;
  const currentBalance = startingCapital + netPnL;

  const profitableDays = dayResults.filter(d => d.net > 0).length;
  const losingDays = dayResults.filter(d => d.net < 0).length;
  const totalTradingDays = dayResults.length;
  const winRate = totalTradingDays > 0 ? (profitableDays / totalTradingDays) * 100 : 0;
  const roi = startingCapital > 0 ? (netPnL / startingCapital) * 100 : 0;

  // Today's P&L
  const today = new Date().toISOString().split('T')[0];
  const todayData = byDate[today];
  const todayPnL = todayData ? todayData.profit - todayData.loss : 0;

  // Best / worst day
  const sortedDays = [...dayResults].sort((a, b) => b.net - a.net);
  const bestDay = sortedDays[0] || null;
  const worstDay = sortedDays[sortedDays.length - 1] || null;

  return {
    currentBalance,
    totalProfit,
    totalLoss,
    netPnL,
    winRate,
    totalTradingDays,
    todayPnL,
    roi,
    bestDay,
    worstDay,
    profitableDays,
    losingDays,
    dayResults,
  };
}

/**
 * Get trades in a date range
 */
export function getTradesInRange(trades, startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  return trades.filter(t => {
    const d = new Date(t.date);
    return d >= start && d <= end;
  });
}

/**
 * Calculate report stats for a date range
 */
export function calculateRangeStats(trades, startingCapital) {
  return calculateStats(trades, startingCapital);
}

/**
 * Get monthly breakdown of trades
 */
export function getMonthlyBreakdown(trades) {
  const monthly = {};
  trades.forEach(trade => {
    const month = trade.date.substring(0, 7); // YYYY-MM
    if (!monthly[month]) monthly[month] = { profit: 0, loss: 0, count: 0 };
    const amount = Number(trade.amount);
    if (trade.type === 'profit') monthly[month].profit += amount;
    else monthly[month].loss += amount;
    monthly[month].count++;
  });

  return Object.entries(monthly)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      label: new Date(month + '-01').toLocaleString('default', { month: 'short', year: '2-digit' }),
      profit: data.profit,
      loss: data.loss,
      net: data.profit - data.loss,
      count: data.count,
    }));
}

/**
 * Format currency
 */
export function formatCurrency(amount, compact = false) {
  const num = Number(amount);
  if (compact && Math.abs(num) >= 100000) {
    return `₹${(num / 100000).toFixed(1)}L`;
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

/**
 * Format percentage
 */
export function formatPercent(value) {
  const num = Number(value);
  return `${num >= 0 ? '+' : ''}${num.toFixed(2)}%`;
}
