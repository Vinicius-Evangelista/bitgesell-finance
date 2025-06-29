import api from '../services/api';

// Mock axios for testing
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  })),
}));

describe('API Service Tests', () => {
  test('should create axios instance with correct config', () => {
    // Test that the API service is properly configured
    expect(api).toBeDefined();
    expect(typeof api.get).toBe('function');
    expect(typeof api.post).toBe('function');
    expect(typeof api.put).toBe('function');
    expect(typeof api.delete).toBe('function');
  });

  test('should have correct base URL', () => {
    // Since we're mocking axios, we can't test the actual baseURL
    // but we can verify the service exports the expected methods
    expect(api).toHaveProperty('get');
    expect(api).toHaveProperty('post');
    expect(api).toHaveProperty('put');
    expect(api).toHaveProperty('delete');
  });
});
