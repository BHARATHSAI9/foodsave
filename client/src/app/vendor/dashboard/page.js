'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import { api } from '../../../lib/api';

export default function VendorDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="container">
          <p style={{ color: 'var(--text-muted)' }}>loading dashboard...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container">
        <h1 className="page-title">vendor dashboard</h1>

        {stats && (
          <>
            <div className="stat-grid">
              <div className="stat-card">
                <div className="stat-value">{stats.listings.active_listings}</div>
                <div className="stat-label">active listings</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.orders.pending_pickups}</div>
                <div className="stat-label">pending pickups</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.orders.completed_orders}</div>
                <div className="stat-label">completed orders</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">Rs {parseFloat(stats.earnings.total_earned).toFixed(0)}</div>
                <div className="stat-label">total earned</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.impact.itemsSaved}</div>
                <div className="stat-label">food items saved</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">Rs {parseFloat(stats.earnings.pending_settlement).toFixed(0)}</div>
                <div className="stat-label">pending settlement</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <Link href="/vendor/listings/new">
                <button className="btn-primary">post new listing</button>
              </Link>
              <Link href="/vendor/scan">
                <button className="btn-secondary">scan customer qr</button>
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  );
}
