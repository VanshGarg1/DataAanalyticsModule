import React, { useState, useEffect } from 'react';
import { DataProvider } from './context/DataContext';
import Dashboard from './components/Dashboard/Dashboard';
import DataImport from './components/DataImport/DataImport';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    // Check if data exists in localStorage
    const saleData = localStorage.getItem('saleTransactions');
    const purchaseData = localStorage.getItem('purchaseTransactions');
    setHasData(!!(saleData || purchaseData));
  }, []);

  return (
    <DataProvider>
      <div className="app">
        <header className="app-header">
          <h1>Data Analytics Module</h1>
          <nav className="nav-tabs">
            <button 
              className={activeTab === 'dashboard' ? 'active' : ''}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>
            <button 
              className={activeTab === 'import' ? 'active' : ''}
              onClick={() => setActiveTab('import')}
            >
              Import Data
            </button>
          </nav>
        </header>
        <main className="app-main">
          {activeTab === 'dashboard' ? (
            hasData ? <Dashboard /> : (
              <div className="no-data-message">
                <h2>No Data Available</h2>
                <p>Please import transaction data first.</p>
                <button onClick={() => setActiveTab('import')}>
                  Go to Import
                </button>
              </div>
            )
          ) : (
            <DataImport onImportComplete={() => {
              setHasData(true);
              setActiveTab('dashboard');
            }} />
          )}
        </main>
      </div>
    </DataProvider>
  );
}

export default App;