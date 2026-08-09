import React, { useState } from 'react';
import Select from 'react-select';
import './QueryBuilder.css';

const QueryBuilder = ({ filters, onFilterChange, masters, transactionType }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleInputChange = (key, value) => {
    onFilterChange(key, value);
  };

  const handleDateChange = (key, value) => {
    onFilterChange('dateRange', {
      ...filters.dateRange,
      [key]: value
    });
  };

  const clearFilters = () => {
    onFilterChange('dateRange', { start: '', end: '' });
    onFilterChange('gstin', '');
    onFilterChange('city', '');
    onFilterChange('state', '');
    onFilterChange('zone', '');
    onFilterChange('productPartNo', '');
    onFilterChange('productCategory', '');
    onFilterChange('salesRep', '');
  };

  // Prepare options for dropdowns
  const cityOptions = masters.city.map(city => ({
    value: city.city,
    label: `${city.city} (${city.state})`
  }));

  const stateOptions = [...new Set(masters.city.map(c => c.state))].map(state => ({
    value: state,
    label: state
  }));

  const zoneOptions = [...new Set(masters.city.map(c => c.zone))].map(zone => ({
    value: zone,
    label: zone
  }));

  const productCategoryOptions = [...new Set(masters.product.map(p => p.productCategory))].map(cat => ({
    value: cat,
    label: cat
  }));

  const salesRepOptions = masters.salesRep.map(rep => ({
    value: rep.code,
    label: `${rep.code} - ${rep.name}`
  }));

  return (
    <div className="query-builder">
      <div className="query-header" onClick={() => setIsExpanded(!isExpanded)}>
        <h3>🔍 Query Filters</h3>
        <button 
          className="toggle-btn"
          onClick={(e) => {
            e.stopPropagation();
            setIsExpanded(!isExpanded);
          }}
        >
          {isExpanded ? 'Collapse' : 'Expand'}
        </button>
      </div>

      {isExpanded && (
        <div className="query-filters">
          <div className="filter-section">
            <h4>Date Range</h4>
            <div className="filter-row">
              <div className="filter-group">
                <label>From</label>
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => handleDateChange('start', e.target.value)}
                />
              </div>
              <div className="filter-group">
                <label>To</label>
                <input
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) => handleDateChange('end', e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="filter-section">
            <h4>GSTIN</h4>
            <div className="filter-row">
              <div className="filter-group">
                <input
                  type="text"
                  placeholder="Search by GSTIN..."
                  value={filters.gstin}
                  onChange={(e) => handleInputChange('gstin', e.target.value)}
                  className="text-input"
                />
              </div>
            </div>
          </div>

          <div className="filter-section">
            <h4>Location</h4>
            <div className="filter-row">
              <div className="filter-group">
                <label>City</label>
                <Select
                  options={cityOptions}
                  value={cityOptions.find(opt => opt.value === filters.city)}
                  onChange={(opt) => handleInputChange('city', opt ? opt.value : '')}
                  isClearable
                  placeholder="Select city..."
                />
              </div>
              <div className="filter-group">
                <label>State</label>
                <Select
                  options={stateOptions}
                  value={stateOptions.find(opt => opt.value === filters.state)}
                  onChange={(opt) => handleInputChange('state', opt ? opt.value : '')}
                  isClearable
                  placeholder="Select state..."
                />
              </div>
              <div className="filter-group">
                <label>Zone</label>
                <Select
                  options={zoneOptions}
                  value={zoneOptions.find(opt => opt.value === filters.zone)}
                  onChange={(opt) => handleInputChange('zone', opt ? opt.value : '')}
                  isClearable
                  placeholder="Select zone..."
                />
              </div>
            </div>
          </div>

          <div className="filter-section">
            <h4>Product</h4>
            <div className="filter-row">
              <div className="filter-group">
                <label>Part No</label>
                <input
                  type="text"
                  placeholder="Search by part no..."
                  value={filters.productPartNo}
                  onChange={(e) => handleInputChange('productPartNo', e.target.value)}
                  className="text-input"
                />
              </div>
              <div className="filter-group">
                <label>Category</label>
                <Select
                  options={productCategoryOptions}
                  value={productCategoryOptions.find(opt => opt.value === filters.productCategory)}
                  onChange={(opt) => handleInputChange('productCategory', opt ? opt.value : '')}
                  isClearable
                  placeholder="Select category..."
                />
              </div>
            </div>
          </div>

          <div className="filter-section">
            <h4>Sales Representative</h4>
            <div className="filter-row">
              <div className="filter-group">
                <Select
                  options={salesRepOptions}
                  value={salesRepOptions.find(opt => opt.value === filters.salesRep)}
                  onChange={(opt) => handleInputChange('salesRep', opt ? opt.value : '')}
                  isClearable
                  placeholder="Select sales rep..."
                />
              </div>
            </div>
          </div>

          <div className="filter-actions">
            <button className="clear-btn" onClick={clearFilters}>
              Clear All Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default QueryBuilder;