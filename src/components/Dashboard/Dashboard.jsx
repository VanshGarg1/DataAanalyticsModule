import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import QueryBuilder from '../QueryBuilder/QueryBuilder';
import Charts from '../Charts/Charts';
import './Dashboard.css';

const Dashboard = () => {
  const { saleTransactions, purchaseTransactions, masters } = useData();
  const [transactionType, setTransactionType] = useState('sale');
  const [filteredData, setFilteredData] = useState([]);
  const [filters, setFilters] = useState({
    dateRange: { start: '', end: '' },
    gstin: '',
    city: '',
    state: '',
    zone: '',
    productPartNo: '',
    productCategory: '',
    salesRep: ''
  });

  const currentData = transactionType === 'sale' ? saleTransactions : purchaseTransactions;

  useEffect(() => {
    // Apply filters whenever they change
    applyFilters();
  }, [filters, currentData]);

  const applyFilters = () => {
    let data = [...currentData];

    // Date range filter
    if (filters.dateRange.start && filters.dateRange.end) {
      const start = new Date(filters.dateRange.start);
      const end = new Date(filters.dateRange.end);
      data = data.filter(item => {
        const date = new Date(item.date);
        return date >= start && date <= end;
      });
    }

    // GSTIN filter
    if (filters.gstin) {
      data = data.filter(item => 
        item.sellerGstin && item.sellerGstin.includes(filters.gstin)
      );
    }

    // City filter
    if (filters.city) {
      data = data.filter(item => 
        item.sellerCity && item.sellerCity.toLowerCase().includes(filters.city.toLowerCase())
      );
    }

    // Product Part No filter
    if (filters.productPartNo) {
      data = data.filter(item => 
        item.productPartNo && item.productPartNo.includes(filters.productPartNo)
      );
    }

    // Product Category filter
    if (filters.productCategory) {
      data = data.filter(item => 
        masters.product.some(p => 
          p.productPartNo === item.productPartNo && 
          p.productCategory === filters.productCategory
        )
      );
    }

    setFilteredData(data);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleTransactionTypeChange = (type) => {
    setTransactionType(type);
    setFilteredData([]);
  };

  const getSummaryStats = () => {
    if (!filteredData.length) return null;

    const totalQty = filteredData.reduce((sum, item) => sum + (item.qty || 0), 0);
    const totalAmount = filteredData.reduce((sum, item) => sum + (item.qty || 0) * (item.unitRate || 0), 0);
    const uniqueGstin = new Set(filteredData.map(item => item.sellerGstin)).size;
    const uniqueProducts = new Set(filteredData.map(item => item.productPartNo)).size;

    return {
      totalQty,
      totalAmount,
      uniqueGstin,
      uniqueProducts,
      totalTransactions: filteredData.length
    };
  };

  const stats = getSummaryStats();

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Analytics Dashboard</h2>
        <div className="transaction-type-toggle">
          <button 
            className={transactionType === 'sale' ? 'active' : ''}
            onClick={() => handleTransactionTypeChange('sale')}
          >
            Sale Transactions
          </button>
          <button 
            className={transactionType === 'purchase' ? 'active' : ''}
            onClick={() => handleTransactionTypeChange('purchase')}
          >
            Purchase Transactions
          </button>
        </div>
      </div>

      <QueryBuilder 
        filters={filters}
        onFilterChange={handleFilterChange}
        masters={masters}
        transactionType={transactionType}
      />

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <h4>Total Transactions</h4>
            <p className="stat-value">{stats.totalTransactions}</p>
          </div>
          <div className="stat-card">
            <h4>Total Quantity</h4>
            <p className="stat-value">{stats.totalQty.toLocaleString()}</p>
          </div>
          <div className="stat-card">
            <h4>Total Amount</h4>
            <p className="stat-value">₹{stats.totalAmount.toLocaleString()}</p>
          </div>
          <div className="stat-card">
            <h4>Unique GSTIN</h4>
            <p className="stat-value">{stats.uniqueGstin}</p>
          </div>
          <div className="stat-card">
            <h4>Unique Products</h4>
            <p className="stat-value">{stats.uniqueProducts}</p>
          </div>
        </div>
      )}

      {filteredData.length > 0 && (
        <>
          <Charts data={filteredData} masters={masters} transactionType={transactionType} />
          
          <div className="data-table-container">
            <h3>Transaction Details</h3>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Invoice No</th>
                    <th>Seller GSTIN</th>
                    <th>City</th>
                    <th>Product Part No</th>
                    <th>Qty</th>
                    <th>Unit Rate</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredData.slice(0, 100).map((item, index) => (
                    <tr key={index}>
                      <td>{item.date}</td>
                      <td>{item.invoiceNo}</td>
                      <td>{item.sellerGstin}</td>
                      <td>{item.sellerCity}</td>
                      <td>{item.productPartNo}</td>
                      <td>{item.qty}</td>
                      <td>₹{item.unitRate}</td>
                      <td>₹{(item.qty * item.unitRate).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredData.length > 100 && (
              <p className="table-note">Showing first 100 records of {filteredData.length}</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;