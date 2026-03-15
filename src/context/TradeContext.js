// src/context/TradeContext.js
import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import { calculateStats } from '../utils/calculations';

const TradeContext = createContext();

// ── Load persisted data ONCE before building initial state ──
// This runs synchronously at module parse time so the reducer
// starts with the correct data and never overwrites it with defaults.
function getInitialState() {
  const saved = loadFromStorage('tradingJournalState');
  if (saved && saved.trades) {
    const capital = saved.startingCapital || 100000;
    return {
      trades: saved.trades,
      startingCapital: capital,
      userName: saved.userName || 'Trader Pro',
      stats: calculateStats(saved.trades, capital),
    };
  }
  return {
    trades: [],
    startingCapital: 100000,
    userName: 'Trader Pro',
    stats: calculateStats([], 100000),
  };
}

function tradesReducer(state, action) {
  switch (action.type) {
    case 'ADD_TRADE': {
      const newTrades = [action.payload, ...state.trades];
      const stats = calculateStats(newTrades, state.startingCapital);
      return { ...state, trades: newTrades, stats };
    }

    case 'UPDATE_TRADE': {
      const updated = state.trades.map(t =>
        t.id === action.payload.id ? action.payload : t
      );
      const stats = calculateStats(updated, state.startingCapital);
      return { ...state, trades: updated, stats };
    }

    case 'DELETE_TRADE': {
      const filtered = state.trades.filter(t => t.id !== action.payload);
      const stats = calculateStats(filtered, state.startingCapital);
      return { ...state, trades: filtered, stats };
    }

    case 'SET_STARTING_CAPITAL': {
      const capital = Number(action.payload);
      const stats = calculateStats(state.trades, capital);
      return { ...state, startingCapital: capital, stats };
    }

    case 'SET_USER_NAME':
      return { ...state, userName: action.payload };

    default:
      return state;
  }
}

export function TradeProvider({ children }) {
  // initialise reducer directly from localStorage — no async loading needed
  const [state, dispatch] = useReducer(tradesReducer, undefined, getInitialState);

  // Track whether this is the very first render to skip the initial save
  // (the data just came FROM storage, no need to write it back immediately)
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return; // skip saving on first render — data already in storage
    }
    // Persist on every subsequent state change
    saveToStorage('tradingJournalState', {
      trades: state.trades,
      startingCapital: state.startingCapital,
      userName: state.userName,
    });
  }, [state.trades, state.startingCapital, state.userName]);

  const addTrade = (trade) => {
    const newTrade = {
      ...trade,
      id: `trade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: 'ADD_TRADE', payload: newTrade });
  };

  const updateTrade = (trade) => dispatch({ type: 'UPDATE_TRADE', payload: trade });
  const deleteTrade = (id)   => dispatch({ type: 'DELETE_TRADE', payload: id });

  const setStartingCapital = (capital) =>
    dispatch({ type: 'SET_STARTING_CAPITAL', payload: capital });

  const setUserName = (name) =>
    dispatch({ type: 'SET_USER_NAME', payload: name });

  return (
    <TradeContext.Provider
      value={{
        ...state,
        addTrade,
        updateTrade,
        deleteTrade,
        setStartingCapital,
        setUserName,
      }}
    >
      {children}
    </TradeContext.Provider>
  );
}

export function useTrades() {
  const ctx = useContext(TradeContext);
  if (!ctx) throw new Error('useTrades must be used within TradeProvider');
  return ctx;
}