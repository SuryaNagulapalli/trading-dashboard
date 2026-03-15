// src/App.js
import React, { useState, Suspense } from 'react';
import { TradeProvider } from './context/TradeContext';
import { ThemeProvider } from './context/ThemeContext';
import { IPOProvider } from './context/IPOContext';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import Loader from './components/Loader/Loader';
import Dashboard from './pages/Dashboard/Dashboard';
import AddTrade from './pages/AddTrade/AddTrade';
import CalendarPage from './pages/CalendarPage/CalendarPage';
import ReportsPage from './pages/ReportsPage/ReportsPage';
import Settings from './pages/Settings/Settings';
import IPOPage from './pages/IPOPage/IPOPage';
import './styles/global.css';

function AppContent() {
  const [activePage, setActivePage] = useState('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard onNavigate={setActivePage} />;
      case 'add-trade': return <AddTrade />;
      case 'calendar':  return <CalendarPage />;
      case 'reports':   return <ReportsPage />;
      case 'ipos':      return <IPOPage />;
      case 'settings':  return <Settings />;
      default:          return <Dashboard onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <div className="main-content">
        <Header activePage={activePage} onNavigate={setActivePage} />
        <main className="page-container">
          <Suspense fallback={<Loader />}>
            {renderPage()}
          </Suspense>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <TradeProvider>
        <IPOProvider>
          <AppContent />
        </IPOProvider>
      </TradeProvider>
    </ThemeProvider>
  );
}