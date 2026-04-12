'use client';

import { useAuth } from '../../../contexts/AuthContext';
import Navbar from '../../../components/Navbar';
import { QRCodeSVG } from 'qrcode.react';

export default function MyQR() {
  const { user } = useAuth();

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="container">
          <p>please login to see your qr code</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="container" style={{ textAlign: 'center' }}>
        <h1 className="page-title">my qr code</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          show this to the vendor at pickup. they will scan it to confirm your order.
        </p>

        <div className="card" style={{ display: 'inline-block', padding: '32px' }}>
          <QRCodeSVG
            value={user.qrCodeToken}
            size={200}
            bgColor="transparent"
            fgColor="#1A1A1A"
          />
          <p style={{ marginTop: '16px', fontSize: '14px', fontWeight: '600' }}>
            {user.name}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            this qr is tied to your account. its the same every time.
          </p>
        </div>
      </div>
    </>
  );
}
