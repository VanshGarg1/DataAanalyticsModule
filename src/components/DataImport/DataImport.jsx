import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { parseExcelFile, validateTransactionData } from '../../utils/excelParser';
import './DataImport.css';

const DataImport = ({ onImportComplete }) => {
  const { saveSaleData, savePurchaseData, saveMasterData, masters } = useData();
  const [importType, setImportType] = useState('sale');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [previewData, setPreviewData] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError(null);
      setSuccess(false);
      setPreviewData(null);
    }
  };

  const handleImport = async () => {
    if (!file) {
      setError('Please select a file to import');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const data = await parseExcelFile(file);
      
      // Validate data structure
      const validation = validateTransactionData(data, importType);
      if (!validation.isValid) {
        setError(validation.errors.join(', '));
        setLoading(false);
        return;
      }

      // Store data
      if (importType === 'sale') {
        saveSaleData(data);
      } else {
        savePurchaseData(data);
      }

      setPreviewData(data.slice(0, 5)); // Show first 5 records as preview
      setSuccess(true);
      
      // Notify parent
      setTimeout(() => {
        onImportComplete();
      }, 1000);
    } catch (err) {
      setError(`Import failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleMasterImport = async (e) => {
    const masterFile = e.target.files[0];
    if (!masterFile) return;

    setLoading(true);
    setError(null);

    try {
      const data = await parseExcelFile(masterFile);
      
      // Process master data based on sheet name or structure
      // For simplicity, we'll assume a specific structure
      const masterData = {
        gstin: data.map(row => ({
          gstin: row.gstin || row.GSTIN,
          name: row.name || row.Name
        })).filter(item => item.gstin),
        city: data.map(row => ({
          city: row.city || row.City,
          state: row.state || row.State,
          zone: row.zone || row.Zone
        })).filter(item => item.city),
        product: data.map(row => ({
          productPartNo: row.productPartNo || row['Product Part No'],
          productCategory: row.productCategory || row['Product Category']
        })).filter(item => item.productPartNo),
        salesRep: data.map(row => ({
          code: row.code || row.Code,
          name: row.name || row.Name
        })).filter(item => item.code)
      };

      saveMasterData(masterData);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(`Master import failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTemplate = () => {
    // Create template for transaction data
    const template = [
      ['Date', 'Invoice No', 'Seller GSTIN', 'Seller City', 'Product Part No', 'Qty', 'Unit Rate']
    ];
    
    const csvContent = template.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${importType}_transactions_template.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="data-import">
      <div className="import-container">
        <h2>Import Data</h2>
        
        <div className="import-section">
          <h3>Transaction Data</h3>
          
          <div className="import-type-selector">
            <button 
              className={importType === 'sale' ? 'active' : ''}
              onClick={() => setImportType('sale')}
            >
              Sale Transactions
            </button>
            <button 
              className={importType === 'purchase' ? 'active' : ''}
              onClick={() => setImportType('purchase')}
            >
              Purchase Transactions
            </button>
          </div>

          <div className="file-upload-area">
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
              id="file-upload"
            />
            <label htmlFor="file-upload" className="upload-label">
              {file ? file.name : 'Choose Excel/CSV file'}
            </label>
          </div>

          <div className="import-actions">
            <button 
              className="import-btn"
              onClick={handleImport}
              disabled={!file || loading}
            >
              {loading ? 'Importing...' : 'Import Data'}
            </button>
            <button 
              className="template-btn"
              onClick={handleDownloadTemplate}
            >
              Download Template
            </button>
          </div>
        </div>

        <div className="import-section">
          <h3>Master Data</h3>
          <div className="file-upload-area">
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleMasterImport}
              id="master-upload"
            />
            <label htmlFor="master-upload" className="upload-label">
              Upload Master Data (GSTIN, City, Product, Sales Rep)
            </label>
          </div>
        </div>

        {error && (
          <div className="error-message">
            <strong>Error:</strong> {error}
          </div>
        )}

        {success && (
          <div className="success-message">
            ✅ Data imported successfully!
          </div>
        )}

        {previewData && (
          <div className="preview-section">
            <h4>Preview (First 5 records)</h4>
            <div className="table-wrapper">
              <table className="preview-table">
                <thead>
                  <tr>
                    {Object.keys(previewData[0] || {}).map(key => (
                      <th key={key}>{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewData.map((row, index) => (
                    <tr key={index}>
                      {Object.values(row).map((value, idx) => (
                        <td key={idx}>{String(value)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataImport;