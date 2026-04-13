import { useState, useEffect } from 'react';
import api from '../services/api';

/**
 * Custom hook for data fetching with loading and error states.
 * @param {String} url - API endpoint to fetch
 * @param {Object} options - { params, immediate }
 * @returns {Object} { data, loading, error, refetch }
 */
export const useFetch = (url, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { params = {}, immediate = true } = options;

  const fetchData = async (overrideParams = {}) => {
    try {
      setLoading(true);
      setError(null);
      const { data: responseData } = await api.get(url, {
        params: { ...params, ...overrideParams },
      });
      setData(responseData);
      return responseData;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (immediate && url) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [url]);

  return { data, loading, error, refetch: fetchData };
};

export default useFetch;
