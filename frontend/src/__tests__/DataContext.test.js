import React from 'react';
import { render, act, waitFor } from '@testing-library/react';
import { DataProvider, useData } from '../state/DataContext';

// Mock the API service
jest.mock('../services/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}));

import api from '../services/api';

// Test component to access context
const TestComponent = ({ onData }) => {
  const dataContext = useData();
  
  React.useEffect(() => {
    onData(dataContext);
  }, [dataContext, onData]);

  return <div>Test Component</div>;
};

describe('DataContext Tests', () => {
  let dataContext;

  const renderWithDataProvider = (onData) => {
    return render(
      <DataProvider>
        <TestComponent onData={onData} />
      </DataProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    dataContext = null;
  });

  describe('Initial State', () => {
    test('should have correct initial state', () => {
      renderWithDataProvider((context) => {
        dataContext = context;
      });

      expect(dataContext.items).toEqual([]);
      expect(dataContext.loading).toBe(false);
      expect(dataContext.error).toBe(null);
      expect(dataContext.pagination).toEqual({
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 0,
        hasNext: false,
        hasPrev: false
      });
      expect(dataContext.searchQuery).toBe('');
      expect(dataContext.stats).toBe(null);
    });
  });

  describe('Fetch Items', () => {
    test('should fetch items successfully', async () => {
      const mockItems = [
        { id: 1, name: 'Test Item 1', category: 'Electronics', price: 100 },
        { id: 2, name: 'Test Item 2', category: 'Furniture', price: 200 }
      ];

      const mockResponse = {
        data: {
          items: mockItems,
          pagination: {
            currentPage: 1,
            totalPages: 1,
            totalItems: 2,
            hasNext: false,
            hasPrev: false
          }
        }
      };

      api.get.mockResolvedValueOnce(mockResponse);

      renderWithDataProvider((context) => {
        dataContext = context;
      });

      await act(async () => {
        await dataContext.fetchItems();
      });

      await waitFor(() => {
        expect(dataContext.items).toEqual(mockItems);
        expect(dataContext.loading).toBe(false);
        expect(dataContext.error).toBe(null);
        expect(dataContext.pagination).toEqual(mockResponse.data.pagination);
      });
    });

    test('should handle fetch items error', async () => {
      api.get.mockRejectedValueOnce(new Error('Network error'));

      renderWithDataProvider((context) => {
        dataContext = context;
      });

      await act(async () => {
        await dataContext.fetchItems();
      });

      await waitFor(() => {
        expect(dataContext.items).toEqual([]);
        expect(dataContext.loading).toBe(false);
        expect(dataContext.error).toBe('Failed to fetch items');
      });
    });
  });

  describe('Create Item', () => {
    test('should create item successfully', async () => {
      const newItem = { name: 'New Item', category: 'Electronics', price: 199 };
      const createdItem = { id: 3, ...newItem };

      api.post.mockResolvedValueOnce({ data: createdItem });

      renderWithDataProvider((context) => {
        dataContext = context;
      });

      let result;
      await act(async () => {
        result = await dataContext.createItem(newItem);
      });

      expect(result).toEqual(createdItem);
      expect(api.post).toHaveBeenCalledWith('/items', newItem);
    });

    test('should handle create item error', async () => {
      const newItem = { name: '', category: 'Electronics', price: -10 };
      const error = {
        response: {
          status: 400,
          data: { 
            message: 'Validation error',
            errors: ['Name is required', 'Price must be positive']
          }
        }
      };
      
      api.post.mockRejectedValueOnce(error);

      renderWithDataProvider((context) => {
        dataContext = context;
      });

      await act(async () => {
        try {
          await dataContext.createItem(newItem);
        } catch (err) {
          expect(err.response.status).toBe(400);
          expect(err.response.data.errors).toHaveLength(2);
        }
      });
    });
  });

  describe('Fetch Stats', () => {
    test('should fetch stats successfully', async () => {
      const mockStats = {
        totalItems: 50,
        avgPrice: 425.5,
        categoryCounts: {
          Electronics: 15,
          Furniture: 20,
          Sports: 15
        }
      };

      api.get.mockResolvedValueOnce({ data: mockStats });

      renderWithDataProvider((context) => {
        dataContext = context;
      });

      await act(async () => {
        await dataContext.fetchStats();
      });

      await waitFor(() => {
        expect(dataContext.stats).toEqual(mockStats);
        expect(dataContext.error).toBe(null);
      });
    });

    test('should handle fetch stats error', async () => {
      api.get.mockRejectedValueOnce(new Error('Stats service unavailable'));

      renderWithDataProvider((context) => {
        dataContext = context;
      });

      await act(async () => {
        try {
          await dataContext.fetchStats();
        } catch (error) {
        }
      });

      await waitFor(() => {
        expect(dataContext.stats).toBe(null);
        expect(dataContext.error).toBe('Failed to fetch stats');
      });
    });
  });
});
