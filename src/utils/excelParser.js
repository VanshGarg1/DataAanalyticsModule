import * as XLSX from 'xlsx';

export const parseExcelFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);
        resolve(jsonData);
      } catch (error) {
        reject(new Error(`Failed to parse file: ${error.message}`));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsArrayBuffer(file);
  });
};

export const validateTransactionData = (data, type) => {
  const errors = [];
  const requiredFields = ['date', 'invoiceNo', 'sellerGstin', 'sellerCity', 'productPartNo', 'qty', 'unitRate'];
  
  if (!data || data.length === 0) {
    errors.push('No data found in file');
    return { isValid: false, errors };
  }

  // Check required fields
  const firstRow = data[0];
  const missingFields = requiredFields.filter(field => !(field in firstRow));
  if (missingFields.length > 0) {
    errors.push(`Missing required fields: ${missingFields.join(', ')}`);
  }

  // Check data types
  data.forEach((row, index) => {
    if (row.qty && isNaN(parseFloat(row.qty))) {
      errors.push(`Row ${index + 2}: Quantity must be a number`);
    }
    if (row.unitRate && isNaN(parseFloat(row.unitRate))) {
      errors.push(`Row ${index + 2}: Unit Rate must be a number`);
    }
    if (row.date && isNaN(new Date(row.date).getTime())) {
      errors.push(`Row ${index + 2}: Invalid date format`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
};

export const validateMasterData = (data) => {
  const errors = [];
  
  if (!data || data.length === 0) {
    errors.push('No master data found');
    return { isValid: false, errors };
  }

  // Check for required fields based on content
  const firstRow = data[0];
  const hasGstin = 'gstin' in firstRow || 'GSTIN' in firstRow;
  const hasCity = 'city' in firstRow || 'City' in firstRow;
  const hasProduct = 'productPartNo' in firstRow || 'Product Part No' in firstRow;
  const hasSalesRep = 'code' in firstRow || 'Code' in firstRow;

  if (!hasGstin && !hasCity && !hasProduct && !hasSalesRep) {
    errors.push('Master data must contain at least one of: GSTIN, City, Product, Sales Representative');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};