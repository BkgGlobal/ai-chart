import { useState } from 'react';

function TestContentDisplay() {
  const [items, setItems] = useState<string[]>(['Item 1', 'Item 2', 'Item 3']);

  const handleAddItem = () => {
    setItems(prev => [...prev, `Item ${prev.length + 1}`]);
  };

  return (
    <div style={{ padding: '20px', borderTop: '1px solid #eee', marginTop: '20px' }}>
      <h3 style={{ marginBottom: '12px' }}>Test Content Display</h3>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {items.map((item, index) => (
          <li
            key={index}
            style={{
              padding: '8px 12px',
              marginBottom: '8px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              backgroundColor: '#fafafa',
            }}
          >
            {item}
          </li>
        ))}
      </ul>
      <button
        onClick={handleAddItem}
        style={{
          marginTop: '12px',
          padding: '8px 16px',
          cursor: 'pointer',
          border: '1px solid #007bff',
          borderRadius: '4px',
          backgroundColor: '#007bff',
          color: '#fff',
        }}
      >
        Add Item
      </button>
    </div>
  );
}

export default TestContentDisplay;
