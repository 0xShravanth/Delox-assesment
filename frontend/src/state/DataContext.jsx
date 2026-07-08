import React, { createContext, useCallback, useContext, useState } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0); // added: expose total for pagination

  // Fixed: accepts page/limit/q params and AbortSignal; uses relative URL (proxied)
  const fetchItems = useCallback(async ({ page = 1, limit = 10, q = '' } = {}, signal) => {
    const params = new URLSearchParams({ page, limit });
    if (q) params.set('q', q);

    const res = await fetch(`/api/items?${params}`, { signal }); // Intentional bug: backend ignores limit
    if (!res.ok) throw new Error('Failed to fetch items');
    const json = await res.json();
    setItems(json.items);
    setTotal(json.total); // added: store total count
  }, []);

  return (
    <DataContext.Provider value={{ items, total, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);