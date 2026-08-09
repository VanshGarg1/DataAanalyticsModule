export const processTransactionData = (data) => {
  return data.map(item => ({
    date: item.date || item.Date || '',
    invoiceNo: item.invoiceNo || item['Invoice No'] || item.InvoiceNo || '',
    sellerGstin: item.sellerGstin || item['Seller GSTIN'] || item.SellerGstin || '',
    sellerCity: item.sellerCity || item['Seller City'] || item.SellerCity || '',
    productPartNo: item.productPartNo || item['Product Part No'] || item.ProductPartNo || '',
    qty: parseFloat(item.qty || item.Qty || 0),
    unitRate: parseFloat(item.unitRate || item['Unit Rate'] || item.UnitRate || 0)
  }));
};

export const aggregateByField = (data, field, aggregation = 'sum') => {
  const result = {};
  
  data.forEach(item => {
    const key = item[field] || 'Unknown';
    const value = parseFloat(item.qty || 0) * parseFloat(item.unitRate || 0);
    
    if (!result[key]) {
      result[key] = 0;
    }
    result[key] += value;
  });
  
  return result;
};

export const getUniqueValues = (data, field) => {
  const values = new Set();
  data.forEach(item => {
    if (item[field]) {
      values.add(item[field]);
    }
  });
  return Array.from(values);
};

export const filterData = (data, filters) => {
  return data.filter(item => {
    let isValid = true;
    
    if (filters.dateRange?.start && filters.dateRange?.end) {
      const date = new Date(item.date);
      const start = new Date(filters.dateRange.start);
      const end = new Date(filters.dateRange.end);
      if (date < start || date > end) isValid = false;
    }
    
    if (filters.gstin && !item.sellerGstin?.includes(filters.gstin)) {
      isValid = false;
    }
    
    if (filters.city && !item.sellerCity?.toLowerCase().includes(filters.city.toLowerCase())) {
      isValid = false;
    }
    
    if (filters.productPartNo && !item.productPartNo?.includes(filters.productPartNo)) {
      isValid = false;
    }
    
    return isValid;
  });
};