'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../../components/Navbar';
import { api } from '../../../lib/api';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await api.getMyReservations();
      setOrders(data);
    } catch (err) {
      console.error('failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('are you sure you want to cancel this reservation?')) return;
    try {
      await api.cancelReservation(id);
      loadOrders();
    } catch (err) {
      alert(err.message);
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

  const statusBadge = (status) => {
    const classes = {
      confirmed: 'badge-confirmed',
      fulfilled: 'badge-fulfilled',
      cancelled: 'badge-sold',
      expired: 'badge-sold',
    };
    return classes[status] || '';
  };

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="page-title">my orders</h1>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>loading orders...</p>
        ) : orders.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>you havent reserved any food yet. go browse some deals!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {orders.map((order) => (
              <div key={order.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: '600' }}>{order.listing_title}</h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{order.vendor_name}</p>
                  </div>
                  <span className={`badge ${statusBadge(order.status)}`}>{order.status}</span>
                </div>

                <div style={{ marginTop: '12px', fontSize: '14px' }}>
                  <p>quantity: {order.quantity}</p>
                  <p>total: Rs {order.total_amount}</p>
                  <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                    pickup: {formatTime(order.pickup_start)} - {formatTime(order.pickup_end)}
                  </p>
                </div>

                {order.status === 'confirmed' && (
                  <button
                    className="btn-danger"
                    style={{ marginTop: '12px', padding: '8px 16px', fontSize: '13px' }}
                    onClick={() => handleCancel(order.id)}
                  >
                    cancel reservation
                  </button>
                )}

                {order.status === 'fulfilled' && order.fulfilled_at && (
                  <p style={{ marginTop: '8px', fontSize: '13px', color: 'var(--success)' }}>
                    picked up at {formatTime(order.fulfilled_at)}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
