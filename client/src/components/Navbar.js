'use client';

import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="nav">
      <Link href="/" className="nav-brand">
        FoodSave
      </Link>
      <div className="nav-links">
        {!user ? (
          <>
            <Link href="/login">login</Link>
            <Link href="/signup">sign up</Link>
          </>
        ) : user.role === 'vendor' ? (
          <>
            <Link href="/vendor/dashboard">dashboard</Link>
            <Link href="/vendor/listings">my listings</Link>
            <Link href="/vendor/scan">scan qr</Link>
            <button className="btn-secondary" onClick={logout} style={{ padding: '6px 14px' }}>
              logout
            </button>
          </>
        ) : (
          <>
            <Link href="/browse">browse</Link>
            <Link href="/consumer/orders">my orders</Link>
            <Link href="/consumer/qr">my qr</Link>
            <button className="btn-secondary" onClick={logout} style={{ padding: '6px 14px' }}>
              logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
