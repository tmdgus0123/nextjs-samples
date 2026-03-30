'use client';

import React, { useState, useEffect } from 'react';
import type { PolygonData } from './types';

/**
 * Renders an external modal showing polygon details.
 * @param props Modal props.
 * @param props.poly Selected polygon data. When null, modal is hidden.
 * @param props.onClose Callback that closes the modal.
 * @returns Modal element or null.
 */
const ExternalDetailModal: React.FC<{ poly: PolygonData | null; onClose: () => void }> = ({
  poly,
  onClose,
}) => {
  const [openCount, setOpenCount] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (poly) setOpenCount((c) => c + 1);
  }, [poly]);

  if (!poly) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 3000,
        background: 'rgba(0,0,0,0.45)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(720px, 92vw)',
          background: '#fff',
          borderRadius: 8,
          padding: 20,
          boxShadow: '0 10px 40px rgba(0,0,0,0.25)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 12,
          }}
        >
          <h3 style={{ margin: 0 }}>{poly.name}</h3>
          <button
            onClick={onClose}
            style={{ border: 'none', background: 'transparent', fontSize: 20, cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/bonobono.jpeg"
          alt={poly.name}
          style={{ width: '100%', height: 'auto', borderRadius: 6 }}
        />

        {poly.description && <p style={{ marginTop: 10, color: '#374151' }}>{poly.description}</p>}

        <div
          style={{
            marginTop: 12,
            padding: '8px 12px',
            background: '#f8fafc',
            borderRadius: 6,
            fontSize: 13,
          }}
        >
          <strong>Opened count:</strong>{' '}
          <span style={{ color: '#1E90FF', fontWeight: 600 }}>{openCount}</span>
        </div>
      </div>
    </div>
  );
};

export default ExternalDetailModal;
