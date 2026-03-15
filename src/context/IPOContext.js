// src/context/IPOContext.js
import React, { createContext, useContext, useReducer, useEffect, useRef } from 'react';
import { loadFromStorage, saveToStorage } from '../utils/storage';

const IPOContext = createContext();

// ── Allotment status options
export const ALLOTMENT_STATUS = {
  PENDING:   'pending',
  ALLOTTED:  'allotted',
  NOT_ALLOTTED: 'not_allotted',
  PARTIAL:   'partial',
};

// ── IPO Category
export const IPO_CATEGORIES = ['Mainboard', 'SME', 'Rights Issue', 'OFS', 'NCD'];

function getInitialState() {
  const saved = loadFromStorage('tradingJournalIPOs');
  if (saved && Array.isArray(saved.ipos)) return { ipos: saved.ipos };
  return { ipos: [] };
}

function ipoReducer(state, action) {
  switch (action.type) {
    case 'ADD_IPO': {
      return { ...state, ipos: [action.payload, ...state.ipos] };
    }
    case 'UPDATE_IPO': {
      return {
        ...state,
        ipos: state.ipos.map(i => i.id === action.payload.id ? action.payload : i),
      };
    }
    case 'DELETE_IPO': {
      return { ...state, ipos: state.ipos.filter(i => i.id !== action.payload) };
    }
    default:
      return state;
  }
}

export function IPOProvider({ children }) {
  const [state, dispatch] = useReducer(ipoReducer, undefined, getInitialState);
  const isFirst = useRef(true);

  useEffect(() => {
    if (isFirst.current) { isFirst.current = false; return; }
    saveToStorage('tradingJournalIPOs', { ipos: state.ipos });
  }, [state.ipos]);

  const addIPO = (ipo) => {
    dispatch({
      type: 'ADD_IPO',
      payload: {
        ...ipo,
        id: `ipo_${Date.now()}_${Math.random().toString(36).substr(2, 8)}`,
        createdAt: new Date().toISOString(),
      },
    });
  };

  const updateIPO = (ipo) => dispatch({ type: 'UPDATE_IPO', payload: ipo });
  const deleteIPO = (id)  => dispatch({ type: 'DELETE_IPO', payload: id });

  // ── Computed stats
  const stats = React.useMemo(() => {
    const total       = state.ipos.length;
    const applied     = state.ipos.filter(i => i.status !== ALLOTMENT_STATUS.PENDING).length;
    const allotted    = state.ipos.filter(i => i.status === ALLOTMENT_STATUS.ALLOTTED || i.status === ALLOTMENT_STATUS.PARTIAL).length;
    const notAllotted = state.ipos.filter(i => i.status === ALLOTMENT_STATUS.NOT_ALLOTTED).length;
    const pending     = state.ipos.filter(i => i.status === ALLOTMENT_STATUS.PENDING).length;

    const totalAppliedAmount  = state.ipos.reduce((s, i) => s + (Number(i.appliedAmount) || 0), 0);
    const totalAllottedAmount = state.ipos
      .filter(i => i.status === ALLOTMENT_STATUS.ALLOTTED || i.status === ALLOTMENT_STATUS.PARTIAL)
      .reduce((s, i) => s + (Number(i.allottedAmount) || Number(i.appliedAmount) || 0), 0);

    const totalListingGain = state.ipos
      .filter(i => i.listingPrice && i.issuePrice && (i.status === ALLOTMENT_STATUS.ALLOTTED || i.status === ALLOTMENT_STATUS.PARTIAL))
      .reduce((s, i) => {
        const shares = Number(i.allottedShares) || 0;
        const gain   = (Number(i.listingPrice) - Number(i.issuePrice)) * shares;
        return s + gain;
      }, 0);

    const successRate = applied > 0 ? (allotted / applied) * 100 : 0;

    return { total, applied, allotted, notAllotted, pending, totalAppliedAmount, totalAllottedAmount, totalListingGain, successRate };
  }, [state.ipos]);

  return (
    <IPOContext.Provider value={{ ipos: state.ipos, stats, addIPO, updateIPO, deleteIPO }}>
      {children}
    </IPOContext.Provider>
  );
}

export function useIPO() {
  const ctx = useContext(IPOContext);
  if (!ctx) throw new Error('useIPO must be used within IPOProvider');
  return ctx;
}