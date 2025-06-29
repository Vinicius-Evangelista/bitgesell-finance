import  { useEffect, useState, useCallback } from 'react';
import { FixedSizeList as List } from 'react-window';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';

// Search component
const SearchBar = ({ onSearch, loading }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-3">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search items by name or category..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold rounded-lg transition-colors duration-200 min-w-[120px] flex items-center justify-center"
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              'Search'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

// Pagination component
const Pagination = ({ pagination, onPageChange, loading }) => {
  if (pagination.totalPages <= 1) return null;

  const { page, totalPages, hasNext, hasPrev, total } = pagination;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={!hasPrev || loading}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </button>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={!hasNext || loading}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        
        <div className="text-sm text-gray-600 font-medium">
          Page <span className="font-semibold text-gray-900">{page}</span> of <span className="font-semibold text-gray-900">{totalPages}</span> • {total.toLocaleString()} total items
        </div>
      </div>
    </div>
  );
};

const ItemRow = ({ index, style, data }) => {
  const item = data[index];
  
  return (
    <div style={style} className="px-6">
      <div className="flex items-center justify-between py-4 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors duration-150">
        <div className="flex-1">
          <Link 
            to={`/items/${item.id}`}
            className="text-blue-600 hover:text-blue-800 font-semibold text-lg transition-colors group"
          >
            <span className="group-hover:underline">{item.name}</span>
          </Link>
          <div className="flex items-center gap-4 mt-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
              {item.category}
            </span>
            <span className="text-sm text-gray-500 font-mono">#{item.id}</span>
          </div>
        </div>
        <div className="text-right flex flex-col items-end">
          <div className="text-xl font-bold text-green-600 mb-1">
            ${item.price.toLocaleString()}
          </div>
          <Link
            to={`/items/${item.id}`}
            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 transition-colors font-medium"
          >
            View details
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
};

function Items() {
  const { items, pagination, loading, fetchItems, searchItems, goToPage } = useData();

  useEffect(() => {
    const abortController = new AbortController();

    const fetchData = async () => {
      try {
        await fetchItems(1, 20, ''); 
      } catch (error) {
        if (!abortController.signal.aborted) {
          console.error(error);
        }
      }
    };

    fetchData();

    return () => {
      abortController.abort();
    };
  }, [fetchItems]);

  const handleSearch = useCallback((query) => {
    searchItems(query);
  }, [searchItems]);

  const handlePageChange = useCallback((page) => {
    goToPage(page);
  }, [goToPage]);

  if (loading && !items.length) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="px-4 py-4">
      {/* Page Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Items</h1>
        </div>
        <Link to="/create" className="btn-primary">
          + Add New Item
        </Link>
      </div>

      <SearchBar onSearch={handleSearch} loading={loading} />
      
      {items.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 text-center py-12 px-6">
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-6.5M4 13l6.5 0M10.5 13h3" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No items found</h3>
          <p className="text-gray-600 mb-4 max-w-sm mx-auto">Get started by creating your first item or try adjusting your search criteria.</p>
          <Link to="/create" className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Create First Item
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="border-b border-gray-200 px-6 py-4 bg-gradient-to-r from-gray-50 to-gray-100">
              <div className="text-sm font-semibold text-gray-700">
                Showing {items.length} items {pagination.total > 0 && `of ${pagination.total.toLocaleString()} total`}
              </div>
            </div>
            <List
              height={Math.min(400, items.length * 80)}
              itemCount={items.length}
              itemSize={80}
              itemData={items}
              overscanCount={5}
            >
              {ItemRow}
            </List>
          </div>
          
          <Pagination 
            pagination={pagination} 
            onPageChange={handlePageChange}
            loading={loading}
          />
        </>
      )}
    </div>
  );
}

export default Items;