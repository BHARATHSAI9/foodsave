'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../lib/api';

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData(e.target);

    try {
      const data = await api.login({
        email: formData.get('email'),
        password: formData.get('password'),
      });
      login(data.token, data.user);
      router.push(data.user.role === 'vendor' ? '/vendor/dashboard' : '/browse');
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
        <h1 className="page-title">login</h1>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>email</label>
            <input name="email" type="email" required placeholder="you@example.com" />
          </div>

          <div className="form-group">
            <label>password</label>
            <input name="password" type="password" required placeholder="your password" />
          </div>

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '8px' }}>
            {loading ? 'logging in...' : 'login'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>
          dont have an account? <Link href="/signup">sign up</Link>
        </p>
      </div>
    </>
  );
}
