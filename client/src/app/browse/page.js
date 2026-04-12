'use client';

import { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import { api } from '../../lib/api';

export default function Browse() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [reserving, setReserving] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadListings();
  }, []);

  const loadListings = async () => {
    try {
      setLoading(true);
      const data = await api.getAllListings(1);
      setListings(data.listings);
    } catch (err) {
      console.error('failed to load listings:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      loadListings();
      return;
    }
    try {
      setLoading(true);
      const data = await api.search(searchQuery);
      setListings(data.listings);
    } catch (err) {
      console.error('search failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReserve = async (listing) => {
    try {
      setReserving(listing.id);
      setMessage('');
      await api.reserve({ listingId: listing.id, quantity: 1 });
      setMessage(`reserved ${listing.title} successfully! check your orders page for details.`);
      loadListings();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setReserving(null);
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
        <h1 className="page-title">browse food deals</h1>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="search by food, cuisine, or restaurant..."
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn-primary">search</button>
          {searchQuery && (
            <button type="button" className="btn-secondary" onClick={() => { setSearchQuery(''); loadListings(); }}>
              clear
            </button>
          )}
        </form>

        {message && (
          <p className={message.includes('successfully') ? 'success-text' : 'error-text'} style={{ marginBottom: '16px' }}>
            {message}
          </p>
        )}

        {loading ? (
          <p style={{ color: 'var(--text-muted)' }}>loading deals...</p>
        ) : listings.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>no food deals available right now. check back soon!</p>
        ) : (
          <div className="listing-grid">
            {listings.map((listing) => (
              <div key={listing.id} className="listing-card">
                {listing.photo_url && (
                  <img
                    src={listing.photo_url}
                    alt={listing.title}
                    style={{ width: '100%', height: '160px', objectFit: 'cover' }}
                  />
                )}
                <div className="listing-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <h3 className="listing-card-title">{listing.title}</h3>
                      <p className="listing-card-vendor">{listing.vendor_name}</p>
                    </div>
                    <span className={`badge ${listing.remaining_quantity > 0 ? 'badge-active' : 'badge-sold'}`}>
                      {listing.remaining_quantity > 0 ? `${listing.remaining_quantity} left` : 'sold out'}
                    </span>
                  </div>

                  {listing.description && (
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                      {listing.description}
                    </p>
                  )}

                  <div className="listing-card-price">
                    <span className="price-original">Rs {listing.original_price}</span>
                    <span className="price-discounted">Rs {listing.discounted_price}</span>
                  </div>

                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                    pickup: {formatTime(listing.pickup_start)} - {formatTime(listing.pickup_end)}
                  </p>

                  {listing.remaining_quantity > 0 && (
                    <button
                      className="btn-primary"
                      style={{ width: '100%', marginTop: '12px' }}
                      onClick={() => handleReserve(listing)}
                      disabled={reserving === listing.id}
                    >
                      {reserving === listing.id ? 'reserving...' : 'reserve now'}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
