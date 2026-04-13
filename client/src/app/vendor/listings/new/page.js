'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../../../components/Navbar';
import { api } from '../../../../lib/api';

export default function NewListing() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.target);

    try {
      await api.createListing({
        title: formData.get('title'),
        description: formData.get('description'),
        originalPrice: parseFloat(formData.get('originalPrice')),
        discountedPrice: parseFloat(formData.get('discountedPrice')),
        quantity: parseInt(formData.get('quantity')),
        cuisineType: formData.get('cuisineType') || null,
        pickupStart: formData.get('pickupStart'),
        pickupEnd: formData.get('pickupEnd'),
        // for prototype we use a fixed location (hyderabad)
        // in production this would come from the vendors registered address
        latitude: 17.385,
        longitude: 78.4867,
      });

      router.push('/vendor/listings');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container" style={{ maxWidth: '500px' }}>
        <h1 className="page-title">post a new listing</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '14px' }}>
          list your surplus food so nearby customers can discover and reserve it
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>what are you selling?</label>
            <input name="title" required placeholder="e.g. fresh paneer biryani" />
          </div>

          <div className="form-group">
            <label>description (optional)</label>
            <textarea name="description" rows={3} placeholder="any details about the food..." />
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>original price (Rs)</label>
              <input name="originalPrice" type="number" step="0.01" required placeholder="200" />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>discounted price (Rs)</label>
              <input name="discountedPrice" type="number" step="0.01" required placeholder="120" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>quantity available</label>
              <input name="quantity" type="number" required placeholder="10" min="1" />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>cuisine type</label>
              <select name="cuisineType">
                <option value="">select</option>
                <option value="indian">indian</option>
                <option value="chinese">chinese</option>
                <option value="bakery">bakery</option>
                <option value="south-indian">south indian</option>
                <option value="street-food">street food</option>
                <option value="other">other</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>pickup starts</label>
              <input name="pickupStart" type="datetime-local" required />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label>pickup ends</label>
              <input name="pickupEnd" type="datetime-local" required />
            </div>
          </div>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '8px' }}>
            {loading ? 'posting...' : 'post listing'}
          </button>
        </form>
      </div>
    </>
  );
}
