import { useState, useCallback, useMemo } from 'react';

export const useFilters = (initialFilters = {}) => {
  const [filters, setFilters] = useState(initialFilters);

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(initialFilters);
  }, [initialFilters]);

  const clearFilter = useCallback((key) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[key];
      return newFilters;
    });
  }, []);

  const applyFilters = useCallback((data, filterFunctions) => {
    let filteredData = data;
    
    Object.keys(filters).forEach(key => {
      if (filters[key] && filterFunctions[key]) {
        filteredData = filterFunctions[key](filteredData, filters[key]);
      }
    });
    
    return filteredData;
  }, [filters]);

  return {
    filters,
    updateFilter,
    resetFilters,
    clearFilter,
    applyFilters
  };
};