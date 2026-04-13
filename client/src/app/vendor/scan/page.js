'use client';

import { useState } from 'react';
import Navbar from '../../../components/Navbar';
import { api } from '../../../lib/api';

// for the prototype we use a text input for the qr token
// in production this would use the device camera to scan the qr code
// libraries like html5-qrcode or react-qr-reader can handle that

export default function ScanQR() {
  const [qrToken, setQrToken] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fulfilling, setFulfilling] = useState(null);

  const handleScan = async () => {
    if (!qrToken.trim()) return;
    setError('');
    setResult(null);
    setLoading(true);

    try {
      const data = await api.scanQr(qrToken.trim());
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFulfill = async (reservationId) => {
    try {
      setFulfilling(reservationId);
      await api.fulfillOrder(reservationId);
      // refresh the scan result
      const data = await api.scanQr(qrToken.trim());
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setFulfilling(null);
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short',
    });
  };

  return (
    <>
      <Navbar />
      <div className="container" style={{ maxWidth: '500px' }}>
        <h1 className="page-title">scan customer qr</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '14px' }}>
          scan or paste the customer's qr code to see their active orders with you
        </p>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          <input
            value={qrToken}
            onChange={(e) => setQrToken(e.target.value)}
            placeholder="paste customer qr token here"
            style={{ flex: 1 }}
          />
          <button className="btn-primary" onClick={handleScan} disabled={loading}>
            {loading ? 'checking...' : 'look up'}
          </button>
        </div>

        {error && <p className="error-text" style={{ marginBottom: '16px' }}>{error}</p>}

        {result && (
          <div>
            <div className="card" style={{ marginBottom: '16px', background: 'var(--bg)' }}>
              <p style={{ fontSize: '14px' }}>
                customer: <strong>{result.consumer.name}</strong>
              </p>
            </div>

            {result.reservations.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>no active orders from this customer</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {result.reservations.map((res) => (
                  <div key={res.id} className="card">
                    <h3 style={{ fontSize: '16px', fontWeight: '600' }}>{res.listing_title}</h3>
                    <div style={{ marginTop: '8px', fontSize: '14px' }}>
                      <p>quantity: {res.quantity}</p>
                      <p>amount paid: Rs {res.total_amount}</p>
                      <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                        pickup window: {formatTime(res.pickup_start)} - {formatTime(res.pickup_end)}
                      </p>
                    </div>
                    <button
                      className="btn-primary"
                      style={{ marginTop: '12px', width: '100%' }}
                      onClick={() => handleFulfill(res.id)}
                      disabled={fulfilling === res.id}
                    >
                      {fulfilling === res.id ? 'confirming...' : 'confirm pickup'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
