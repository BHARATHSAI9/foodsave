'use client';

import Link from 'next/link';
import Navbar from '../components/Navbar';
import { useAuth } from '../contexts/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <>
      <Navbar />
      <div className="container" style={{ textAlign: 'center', paddingTop: '80px' }}>
        <h1 style={{ fontSize: '40px', fontWeight: '700', marginBottom: '16px', color: 'var(--primary-dark)' }}>
          save food, save money
        </h1>
        <p style={{ fontSize: '18px', color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto 40px' }}>
          discover surplus food from nearby restaurants and bakeries at discounted prices.
          reduce waste, enjoy great meals.
        </p>

        {!user ? (
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link href="/signup">
              <button className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
                get started
              </button>
            </Link>
            <Link href="/login">
              <button className="btn-secondary" style={{ padding: '14px 32px', fontSize: '16px' }}>
                login
              </button>
            </Link>
          </div>
        ) : user.role === 'vendor' ? (
          <Link href="/vendor/dashboard">
            <button className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
              go to dashboard
            </button>
          </Link>
        ) : (
          <Link href="/browse">
            <button className="btn-primary" style={{ padding: '14px 32px', fontSize: '16px' }}>
              browse food deals
            </button>
          </Link>
        )}
      </div>
    </>
  );
}
