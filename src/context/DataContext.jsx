import React, { createContext, useState, useContext } from 'react';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [saleTransactions, setSaleTransactions] = useState([]);
  const [purchaseTransactions, setPurchaseTransactions] = useState([]);
  const [masters, setMasters] = useState({
    gstin: [],
    city: [],
    product: [],
    salesRep: []
  });

  const loadData = () => {
    try {
      const saleData = localStorage.getItem('saleTransactions');
      const purchaseData = localStorage.getItem('purchaseTransactions');
      const masterData = localStorage.getItem('masterData');

      if (saleData) setSaleTransactions(JSON.parse(saleData));
      if (purchaseData) setPurchaseTransactions(JSON.parse(purchaseData));
      if (masterData) setMasters(JSON.parse(masterData));
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const saveSaleData = (data) => {
    localStorage.setItem('saleTransactions', JSON.stringify(data));
    setSaleTransactions(data);
  };

  const savePurchaseData = (data) => {
    localStorage.setItem('purchaseTransactions', JSON.stringify(data));
    setPurchaseTransactions(data);
  };

  const saveMasterData = (data) => {
    localStorage.setItem('masterData', JSON.stringify(data));
    setMasters(data);
  };

  const clearData = () => {
    localStorage.removeItem('saleTransactions');
    localStorage.removeItem('purchaseTransactions');
    localStorage.removeItem('masterData');
    setSaleTransactions([]);
    setPurchaseTransactions([]);
    setMasters({
      gstin: [],
      city: [],
      product: [],
      salesRep: []
    });
  };

  return (
    <DataContext.Provider value={{
      saleTransactions,
      purchaseTransactions,
      masters,
      loadData,
      saveSaleData,
      savePurchaseData,
      saveMasterData,
      clearData
    }}>
      {children}
    </DataContext.Provider>
  );
};