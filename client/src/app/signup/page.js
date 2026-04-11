'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/api';

export default function Signup() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState('consumer');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.target);
    const body = {
      name: formData.get('name'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      password: formData.get('password'),
      role,
      businessName: formData.get('businessName') || undefined,
    };

    try {
      const data = await api.signup(body);
      login(data.token, data.user);
      router.push(role === 'vendor' ? '/vendor/dashboard' : '/browse');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="container" style={{ maxWidth: '420px' }}>
        <h1 className="page-title">create your account</h1>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          <button
            className={role === 'consumer' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setRole('consumer')}
            style={{ flex: 1 }}
          >
            i want to buy food
          </button>
          <button
            className={role === 'vendor' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setRole('vendor')}
            style={{ flex: 1 }}
          >
            i sell food
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>full name</label>
            <input name="name" required placeholder="your name" />
          </div>

          <div className="form-group">
            <label>email</label>
            <input name="email" type="email" required placeholder="you@example.com" />
          </div>

          <div className="form-group">
            <label>phone number</label>
            <input name="phone" required placeholder="+91 9876543210" />
          </div>

          <div className="form-group">
            <label>password</label>
            <input name="password" type="password" required placeholder="at least 6 characters" minLength={6} />
          </div>

          {role === 'vendor' && (
            <div className="form-group">
              <label>business name</label>
              <input name="businessName" required placeholder="your restaurant or bakery name" />
            </div>
          )}

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '8px' }}>
            {loading ? 'creating account...' : 'sign up'}
          </button>
        </form>
      </div>
    </>
  );
}
