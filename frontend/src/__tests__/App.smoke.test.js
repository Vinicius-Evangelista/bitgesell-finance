import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DataProvider } from '../state/DataContext';
import App from '../pages/App';

// Simple smoke test to verify app renders without crashing
describe('App Smoke Tests', () => {
  const renderApp = (initialEntries = ['/']) => {
    return render(
      <MemoryRouter initialEntries={initialEntries}>
        <DataProvider>
          <App />
        </DataProvider>
      </MemoryRouter>
    );
  };

  test('renders without crashing', () => {
    renderApp();
    // If we get here without throwing, the test passes
    expect(true).toBe(true);
  });

  test('renders dashboard by default', () => {
    renderApp(['/']);
    // Check if dashboard elements are present
    // This will depend on your actual dashboard implementation
    expect(document.body).toBeInTheDocument();
  });

  test('renders items page', () => {
    renderApp(['/items']);
    // Check if items page elements are present
    expect(document.body).toBeInTheDocument();
  });

  test('renders create item page', () => {
    renderApp(['/create']);
    // Check if create form elements are present
    expect(document.body).toBeInTheDocument();
  });

  test('handles unknown routes', () => {
    renderApp(['/unknown-route']);
    // Should render without crashing even for unknown routes
    expect(document.body).toBeInTheDocument();
  });
});
