// src/utils/storage.js

/**
 * Save data to localStorage with error handling
 */
export function saveToStorage(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('Storage save error:', err);
    return false;
  }
}

/**
 * Load data from localStorage with error handling
 */
export function loadFromStorage(key) {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  } catch (err) {
    console.error('Storage load error:', err);
    return null;
  }
}

/**
 * Remove item from localStorage
 */
export function removeFromStorage(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (err) {
    return false;
  }
}

/**
 * Clear all app data from localStorage
 */
export function clearStorage() {
  try {
    localStorage.removeItem('tradingJournalState');
    localStorage.removeItem('tradingJournalTheme');
    return true;
  } catch (err) {
    return false;
  }
}
