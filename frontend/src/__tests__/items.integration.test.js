import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DataProvider } from '../state/DataContext';
import App from '../pages/App';

// Mock the API service
jest.mock('../services/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}));

import api from '../services/api';

// Mock data
const mockItems = [
  {
    id: 1,
    name: 'Test Laptop',
    category: 'Electronics',
    price: 999
  },
  {
    id: 2,
    name: 'Test Chair',
    category: 'Furniture',
    price: 299
  }
];

const mockStats = {
  totalItems: 50,
  avgPrice: 425.5,
  categoryCounts: {
    Electronics: 15,
    Furniture: 20,
    Sports: 15
  }
};

// Helper function to render with providers
const renderWithProviders = (ui, { initialEntries = ['/'] } = {}) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <DataProvider>
        {ui}
      </DataProvider>
    </MemoryRouter>
  );
};

describe('Items Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock successful stats response for dashboard
    api.get.mockImplementation((url) => {
      if (url === '/api/stats') {
        return Promise.resolve({ data: mockStats });
      }
      if (url === '/api/items' || url.startsWith('/api/items')) {
        return Promise.resolve({
          data: {
            items: mockItems,
            pagination: {
              currentPage: 1,
              totalPages: 3,
              totalItems: 50,
              hasNext: true,
              hasPrev: false
            }
          }
        });
      }
      return Promise.reject(new Error('Not found'));
    });
  });

  describe('Happy Path Tests', () => {
    test('should fetch and display items on items page', async () => {
      renderWithProviders(<App />, { initialEntries: ['/items'] });

      // Check loading state
      expect(screen.getByText('Loading...')).toBeInTheDocument();

      // Wait for items to load
      await waitFor(() => {
        expect(screen.getByText('Test Laptop')).toBeInTheDocument();
        expect(screen.getByText('Test Chair')).toBeInTheDocument();
      });

      // Check item details
      expect(screen.getByText('$999')).toBeInTheDocument();
      expect(screen.getByText('$299')).toBeInTheDocument();
      expect(screen.getByText('Electronics')).toBeInTheDocument();
      expect(screen.getByText('Furniture')).toBeInTheDocument();
    });

    test('should create new item successfully', async () => {
      const newItem = {
        id: 3,
        name: 'New Item',
        category: 'Electronics',
        price: 199
      };

      // Mock create item response
      api.post.mockResolvedValueOnce({ data: newItem });

      renderWithProviders(<App />, { initialEntries: ['/create'] });

      // Fill out the form
      fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'New Item' } });
      fireEvent.change(screen.getByLabelText(/category/i), { target: { value: 'Electronics' } });
      fireEvent.change(screen.getByLabelText(/price/i), { target: { value: '199' } });

      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /create item/i }));

      // Wait for success message
      await waitFor(() => {
        expect(screen.getByText(/item created successfully/i)).toBeInTheDocument();
      });
    });

    test('should view item details successfully', async () => {
      const itemId = 1;

      // Mock item detail fetch
      api.get.mockImplementation((url) => {
        if (url === `/api/items/${itemId}`) {
          return Promise.resolve({ data: mockItems[0] });
        }
        return Promise.reject(new Error('Not found'));
      });

      renderWithProviders(<App />, { initialEntries: [`/items/${itemId}`] });

      // Wait for item details to load
      await waitFor(() => {
        expect(screen.getByText('Test Laptop')).toBeInTheDocument();
        expect(screen.getByText('Electronics')).toBeInTheDocument();
        expect(screen.getByText('$999')).toBeInTheDocument();
      });
    });
  });

  describe('Error Cases Tests', () => {
    test('should handle items fetch error', async () => {
      // Mock API error
      api.get.mockRejectedValueOnce(new Error('Server error'));

      renderWithProviders(<App />, { initialEntries: ['/items'] });

      // Wait for error message
      await waitFor(() => {
        expect(screen.getByText(/error loading items/i)).toBeInTheDocument();
      });
    });

    test('should handle create item validation error', async () => {
      // Mock validation error
      api.post.mockRejectedValueOnce({
        response: {
          status: 400,
          data: { 
            message: 'Validation error',
            errors: ['Name is required', 'Price must be positive']
          }
        }
      });

      renderWithProviders(<App />, { initialEntries: ['/create'] });

      // Submit empty form
      fireEvent.click(screen.getByRole('button', { name: /create item/i }));

      // Wait for error message
      await waitFor(() => {
        expect(screen.getByText(/validation error/i)).toBeInTheDocument();
      });
    });

    test('should handle item not found error', async () => {
      const itemId = 999;

      // Mock 404 error
      api.get.mockRejectedValueOnce({
        response: {
          status: 404,
          data: { message: 'Item not found' }
        }
      });

      renderWithProviders(<App />, { initialEntries: [`/items/${itemId}`] });

      // Wait for error message
      await waitFor(() => {
        expect(screen.getByText(/item not found/i)).toBeInTheDocument();
      });
    });

    test('should handle network error gracefully', async () => {
      // Mock network error
      api.get.mockRejectedValueOnce(new Error('Network Error'));

      renderWithProviders(<App />, { initialEntries: ['/items'] });

      // Wait for error message
      await waitFor(() => {
        expect(screen.getByText(/network error/i)).toBeInTheDocument();
      });
    });
  });

  describe('Dashboard Integration Tests', () => {
    test('should display dashboard statistics correctly', async () => {
      renderWithProviders(<App />, { initialEntries: ['/'] });

      // Wait for stats to load
      await waitFor(() => {
        expect(screen.getByText('50')).toBeInTheDocument(); // Total items
        expect(screen.getByText('$425.50')).toBeInTheDocument(); // Average price
      });

      // Check category breakdown
      expect(screen.getByText('Electronics: 15')).toBeInTheDocument();
      expect(screen.getByText('Furniture: 20')).toBeInTheDocument();
      expect(screen.getByText('Sports: 15')).toBeInTheDocument();
    });

    test('should handle dashboard stats error', async () => {
      // Mock stats error
      api.get.mockRejectedValueOnce(new Error('Stats service unavailable'));

      renderWithProviders(<App />, { initialEntries: ['/'] });

      // Wait for error message
      await waitFor(() => {
        expect(screen.getByText(/error loading statistics/i)).toBeInTheDocument();
      });
    });
  });
});
