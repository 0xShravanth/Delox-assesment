import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';

const PAGE_SIZE = 10;
const ROW_HEIGHT = 35; // added: for virtualization

// Added: lightweight virtualized list (replaces react-window for Vite CJS compat)
// Renders only the rows visible in the scroll container — same concept as react-window FixedSizeList
function VirtualList({ items, height, rowHeight }) {
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);

  const handleScroll = () => {
    setScrollTop(containerRef.current.scrollTop);
  };

  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - 2);
  const visibleCount = Math.ceil(height / rowHeight) + 4;
  const endIndex = Math.min(items.length, startIndex + visibleCount);
  const totalHeight = items.length * rowHeight;
  const offsetY = startIndex * rowHeight;
  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{
        height,
        overflowY: 'auto',
        position: 'relative',
        border: '1px solid #ddd',
        borderRadius: 6,
        background: '#fafafa',
      }}
    >
      <div style={{ height: totalHeight, position: 'relative' }}>
        <ul style={{ margin: 0, padding: 0, position: 'absolute', top: offsetY, width: '100%' }}>
          {items.slice(startIndex, endIndex).map((item) => (
            <li
              key={item.id}
              style={{
                height: rowHeight,
                listStyle: 'none',
                display: 'flex',
                alignItems: 'center',
                padding: '0 12px',
                borderBottom: '1px solid #eee',
              }}
            >
              <Link
                to={'/items/' + item.id}
                style={{
                  textDecoration: 'none',
                  color: '#0077cc',
                  fontWeight: 500,
                }}
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Items() {
  const { items, total, fetchItems } = useData();
  const [page, setPage] = useState(1);       // added pagination state
  const [search, setSearch] = useState('');  // added: server-side search state
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    // Intentional bug: setState called after component unmount if request is slow
    fetchItems({ page, limit: PAGE_SIZE, q: search }, controller.signal)
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err);
      });

    // Clean‑up to avoid memory leak (candidate should implement)
    // Fix - abort in-flight fetch on unmount/dep change
    return () => {
      controller.abort();
    };
  }, [fetchItems, page, search]);

  // added -submit handler resets to page 1 and triggers server-side search
  const handleSearch = useCallback((e) => {
    e.preventDefault();
    setPage(1);
    setSearch(inputValue);
  }, [inputValue]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  if (!items.length) return <p>Loading...</p>;

  return (
    <div style={{ padding: 20, fontFamily: 'Arial, sans-serif' }}>
      {/* added: search form */}
      <form onSubmit={handleSearch} style={{ marginBottom: 16, display: 'flex' }}>
        <input
          type="text"
          placeholder="Search items..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px',
            border: '1px solid #ccc',
            borderRadius: 4,
          }}
        />
        <button
          type="submit"
          style={{
            marginLeft: 8,
            padding: '8px 16px',
            background: '#0077cc',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
          }}
        >
          Search
        </button>
        <button
          type="button"
          onClick={() => {
            setInputValue('');
            setSearch('');
            setPage(1);
          }}
          disabled={!inputValue}
          style={{
            marginLeft: 8,
            padding: '8px 16px',
            background: !inputValue ? '#ccc' : '#0077cc',
            color: !inputValue ? '#999' : '#fff',
            border: 'none',
            borderRadius: 4,
            cursor: !inputValue ? 'not-allowed' : 'pointer',
          }}
        >
          Reset
        </button>
      </form>

      {/* added: virtualized list so only renders visible rows*/}
      <VirtualList items={items} height={400} rowHeight={ROW_HEIGHT} />

      {/* added: pagination controls */}
      <div style={{ marginTop: 16, textAlign: 'center' }}>
        <button
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page === 1}
          style={{
            padding: '6px 12px',
            marginRight: 8,
            background: page === 1 ? '#ccc' : '#0077cc',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            cursor: page === 1 ? 'not-allowed' : 'pointer',
          }}
        >
          Prev
        </button>
        <span style={{ margin: '0 12px', fontWeight: 500 }}>
          Page {page} of {totalPages || 1}
        </span>
        <button
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages}
          style={{
            padding: '6px 12px',
            marginLeft: 8,
            background: page >= totalPages ? '#ccc' : '#0077cc',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            cursor: page >= totalPages ? 'not-allowed' : 'pointer',
          }}
        >
          Next
        </button>
      </div>
    </div>
  );

}

export default Items;