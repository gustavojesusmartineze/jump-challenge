import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface ConversionRecord {
  id: string;
  amountUsd: number;
  targetCurrency: string;
  result: number;
  rate: number;
  createdAt: string;
}

export default function CurrencyApp() {
  const [amount, setAmount] = useState<number>(0);
  const [currency, setCurrency] = useState('EUR');
  const [history, setHistory] = useState<ConversionRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = async () => {
    const res = await axios.get('http://localhost:3001/api/history');
    setHistory(res.data);
  };

  useEffect(() => { fetchHistory(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('http://localhost:3001/api/convert', { amount, targetCurrency: currency });
      await fetchHistory();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '600px', margin: 'auto' }}>
      <h2>USD Currency Converter</h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
        <input 
          type="number" 
          placeholder="Amount in USD" 
          onChange={(e) => setAmount(Number(e.target.value))} 
          required 
        />
        <select value={currency} onChange={(e) => setCurrency(e.target.value)}>
          <option value="EUR">EUR</option>
          <option value="GBP">GBP</option>
          <option value="JPY">JPY</option>
          <option value="MXN">MXN</option>
          <option value="BBD">BBD</option>
          <option value="BMD">BMD</option>
          <option value="CAD">CAD</option>
        </select>
        <button type="submit" disabled={loading}>
          {loading ? 'Converting...' : 'Convert & Save'}
        </button>
      </form>

      <h3>Conversion History</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {history.map(item => (
          <li key={item.id} style={{ padding: '10px', borderBottom: '1px solid #eee' }}>
            <strong>${item.amountUsd} USD</strong> ⮕ 
            <strong> {Number(item.result).toFixed(2)} {item.targetCurrency}</strong>
            <div style={{ fontSize: '0.8rem', color: '#666' }}>
              Rate: {item.rate} | {new Date(item.createdAt).toLocaleString()}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}