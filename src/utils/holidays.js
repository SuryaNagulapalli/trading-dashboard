// src/utils/holidays.js
// NSE (National Stock Exchange of India) Market Holidays
// Covers 2023, 2024, 2025, 2026

const NSE_HOLIDAYS = {
  // 2023
  '2023-01-26': 'Republic Day',
  '2023-03-07': 'Holi',
  '2023-03-30': 'Ram Navami',
  '2023-04-04': 'Mahavir Jayanti',
  '2023-04-07': 'Good Friday',
  '2023-04-14': 'Dr. Ambedkar Jayanti',
  '2023-05-01': 'Maharashtra Day',
  '2023-06-29': 'Id-Ul-Adha (Bakri Eid)',
  '2023-08-15': 'Independence Day',
  '2023-09-19': 'Ganesh Chaturthi',
  '2023-10-02': 'Gandhi Jayanti / Dussehra',
  '2023-10-24': 'Diwali - Laxmi Puja',
  '2023-11-14': 'Diwali - Balipratipada',
  '2023-11-27': 'Gurunanak Jayanti',
  '2023-12-25': 'Christmas',

  // 2024
  '2024-01-22': 'Ram Mandir Pran Pratishtha',
  '2024-01-26': 'Republic Day',
  '2024-03-25': 'Holi',
  '2024-04-09': 'Gudi Padwa',
  '2024-04-11': 'Id-Ul-Fitr (Ramzan Eid)',
  '2024-04-14': 'Dr. Ambedkar Jayanti',
  '2024-04-17': 'Ram Navami',
  '2024-04-21': 'Mahavir Jayanti',
  '2024-05-01': 'Maharashtra Day',
  '2024-05-23': 'Buddha Purnima',
  '2024-06-17': 'Bakri Eid',
  '2024-07-17': 'Muharram',
  '2024-08-15': 'Independence Day',
  '2024-10-02': 'Mahatma Gandhi Jayanti',
  '2024-11-01': 'Diwali - Laxmi Puja',
  '2024-11-15': 'Gurunanak Jayanti',
  '2024-12-25': 'Christmas',

  // 2025
  '2025-01-26': 'Republic Day',
  '2025-02-26': 'Maha Shivratri',
  '2025-03-14': 'Holi',
  '2025-03-31': 'Id-Ul-Fitr (Ramzan Eid)',
  '2025-04-10': 'Shri Ram Navami',
  '2025-04-14': 'Dr. Ambedkar Jayanti',
  '2025-04-18': 'Good Friday',
  '2025-05-01': 'Maharashtra Day',
  '2025-05-12': 'Buddha Purnima',
  '2025-06-07': 'Bakri Eid',
  '2025-06-27': 'Muharram',
  '2025-08-15': 'Independence Day',
  '2025-08-27': 'Ganesh Chaturthi',
  '2025-10-02': 'Gandhi Jayanti',
  '2025-10-02': 'Dussehra',
  '2025-10-20': 'Diwali - Laxmi Puja',
  '2025-10-21': 'Diwali - Balipratipada',
  '2025-11-05': 'Gurunanak Jayanti',
  '2025-12-25': 'Christmas',

  // 2026
  '2026-01-26': 'Republic Day',
  '2026-03-03': 'Maha Shivratri',
  '2026-03-20': 'Eid-ul-Fitr (Ramzan Eid)',
  '2026-03-26': 'Holi',
  '2026-04-03': 'Good Friday',
  '2026-04-14': 'Dr. Ambedkar Jayanti',
  '2026-04-19': 'Ram Navami',
  '2026-04-23': 'Mahavir Jayanti',
  '2026-05-01': 'Maharashtra Day',
  '2026-05-31': 'Buddha Purnima',
  '2026-06-27': 'Bakri Eid',
  '2026-07-16': 'Muharram',
  '2026-08-15': 'Independence Day',
  '2026-09-16': 'Ganesh Chaturthi',
  '2026-10-02': 'Gandhi Jayanti',
  '2026-10-27': 'Diwali - Laxmi Puja',
  '2026-11-24': 'Gurunanak Jayanti',
  '2026-12-25': 'Christmas',
};

/**
 * Check if a date is an NSE market holiday
 * @param {string} dateStr - YYYY-MM-DD
 * @returns {string|null} holiday name or null
 */
export function getHolidayName(dateStr) {
  return NSE_HOLIDAYS[dateStr] || null;
}

/**
 * Check if a date is a weekend (Sat/Sun)
 * @param {string} dateStr - YYYY-MM-DD
 * @returns {boolean}
 */
export function isWeekend(dateStr) {
  const day = new Date(dateStr + 'T00:00:00').getDay();
  return day === 0 || day === 6;
}

/**
 * Check if market is closed on a given date (holiday OR weekend)
 * @param {string} dateStr - YYYY-MM-DD
 * @returns {boolean}
 */
export function isMarketClosed(dateStr) {
  return isWeekend(dateStr) || !!NSE_HOLIDAYS[dateStr];
}

/**
 * Get all holidays in a given month
 * @param {number} year
 * @param {number} month - 0-indexed
 * @returns {Object} map of date → holiday name
 */
export function getHolidaysInMonth(year, month) {
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const result = {};
  Object.entries(NSE_HOLIDAYS).forEach(([date, name]) => {
    if (date.startsWith(prefix)) result[date] = name;
  });
  return result;
}