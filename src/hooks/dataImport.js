import { useState, useCallback } from 'react';
import { parseExcelFile } from '../utils/excelParser';

export const useDataImport = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const importFile = useCallback(async (file, validateFn) => {
    setLoading(true);
    setError(null);
    
    try {
      const parsedData = await parseExcelFile(file);
      
      if (validateFn) {
        const validation = validateFn(parsedData);
        if (!validation.isValid) {
          setError(validation.errors.join(', '));
          setLoading(false);
          return null;
        }
      }
      
      setData(parsedData);
      setLoading(false);
      return parsedData;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return null;
    }
  }, []);

  const clearData = useCallback(() => {
    setData(null);
    setError(null);
  }, []);

  return {
    loading,
    error,
    data,
    importFile,
    clearData
  };
};