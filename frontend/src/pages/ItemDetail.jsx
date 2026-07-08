import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function ItemDetail() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/items/' + id)
      .then(res => res.ok ? res.json() : Promise.reject(res))
      .then(setItem)
      .catch(() => navigate('/'));
  }, [id, navigate]);

  if (!item) return <p>Loading...</p>;

  return (
    <div
      style={{
        padding: 24,
        fontFamily: 'Arial, sans-serif',
        background: '#f9f9f9',
        borderRadius: 8,
        maxWidth: 500,
        margin: '20px auto',
        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'transparent',
            border: 'none',
            fontSize: 22,
            fontWeight: 'bold',
            cursor: 'pointer',
            color: '#888',
            lineHeight: 1,
          }}
          aria-label="Close"
        >
          ×
        </button>
      </div>
      <h2 style={{ marginBottom: 12, color: '#333' }}>{item.name}</h2>
      <p style={{ marginBottom: 8 }}>
        <strong>Category:</strong> {item.category}
      </p>
      <p style={{ marginBottom: 8 }}>
        <strong>Price:</strong> ${item.price}
      </p>
    </div>
  );
}

export default ItemDetail;