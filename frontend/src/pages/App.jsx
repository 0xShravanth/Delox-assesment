import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Items from './Items';
import ItemDetail from './ItemDetail';
import { DataProvider } from '../state/DataContext';

function App() {
  return (
    <DataProvider>
      <nav style={{ padding: 16, borderBottom: '1px solid #ddd', background: '#0077cc', }}>
        <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontWeight: 600, fontSize: 16, }}>Items</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Items />} />
        <Route path="/items/:id" element={<ItemDetail />} />
      </Routes>
    </DataProvider>
  );
}

export default App;