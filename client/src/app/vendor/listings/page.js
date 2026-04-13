'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import { api } from '../../../lib/api';

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadListings();
  }, []);

  const loadListings = async () => {
    try {
      const data = await api.getMyListings();
      setListings(data);
    } catch (err) {
      console.error('failed to load listings:', err);
    } finally {
      setLoading(false);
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
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1 className="page-title" style={{ marginBottom: 0 }}>my listings</h1>
          <Link href="/vendor/listings/new">
            <button className="btn-primary">+ new listing</button>
          </Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>loading...</p>
        ) : listings.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
              you dont have any active listings. post your first one!
            </p>
            <Link href="/vendor/listings/new">
              <button className="btn-primary">post listing</button>
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {listings.map((listing) => (
              <div key={listing.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: '600' }}>{listing.title}</h3>
                    {listing.cuisine_type && (
                      <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{listing.cuisine_type}</p>
                    )}
                  </div>
                  <span className={`badge ${listing.remaining_quantity > 0 ? 'badge-active' : 'badge-sold'}`}>
                    {listing.remaining_quantity}/{listing.quantity} left
                  </span>
                </div>

                <div style={{ marginTop: '12px', display: 'flex', gap: '24px', fontSize: '14px' }}>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>price: </span>
                    <span style={{ textDecoration: 'line-through', color: 'var(--text-muted)' }}>Rs {listing.original_price}</span>
                    {' '}
                    <span style={{ fontWeight: '600', color: 'var(--primary)' }}>Rs {listing.discounted_price}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>pickup: </span>
                    {formatTime(listing.pickup_start)} - {formatTime(listing.pickup_end)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
