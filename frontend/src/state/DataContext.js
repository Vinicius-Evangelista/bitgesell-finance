import { createContext, useCallback, useContext, useState } from 'react';
import api from '../services/api';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState(null);

  const fetchItems = useCallback(async (page = 1, limit = 20, q = '') => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(q && { q })
      });
      
      const response = await api.get(`/items?${params}`);
      const data = response.data;

      if (data.items && data.pagination) {
        setItems(data.items);
        setPagination(data.pagination);
      } else {
        // Fallback for old format
        setItems(data);
      }
      
      setSearchQuery(q);
    } catch (error) {
      console.error('Error fetching items:', error);
      setError('Failed to fetch items');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const searchItems = useCallback((query) => {
    fetchItems(1, pagination.limit, query);
  }, [fetchItems, pagination.limit]);

  const goToPage = useCallback((page) => {
    fetchItems(page, pagination.limit, searchQuery);
  }, [fetchItems, pagination.limit, searchQuery]);

  const createItem = useCallback(async (item) => {
    try {
      const response = await api.post('/items', item);

      
      await fetchItems(pagination.page, pagination.limit, searchQuery);
      return response.data;
    } catch (error) {
      throw error;
    }
  }, [fetchItems, pagination.page, pagination.limit, searchQuery]);

  const fetchStats = useCallback(async () => {
    try {
      const response = await api.get('/stats');
      setStats(response.data);
      setError(null);
      return response.data;
    } catch (error) {
      setError('Failed to fetch stats');
      throw error;
    }
  }, []);

  return (
    <DataContext.Provider value={{ 
      items, 
      pagination,
      loading,
      error,
      searchQuery,
      stats,
      fetchItems,
      searchItems,
      goToPage,
      createItem,
      fetchStats
    }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);