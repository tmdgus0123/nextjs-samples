'use client';

import React from 'react';
import type { PolygonData } from './types';

/**
 * Renders popup content for a polygon with progress and action button.
 * @param poly Polygon data shown in the popup.
 * @param openDetail Callback to open the external detail modal.
 * @returns Popup JSX content.
 */
export const renderCustomPopup = (poly: PolygonData, openDetail: () => void) => {
  const progress = typeof poly.progress === 'number' ? poly.progress : Number(poly.progress || 0);

  return (
    <div style={{ width: 260 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 8,
        }}
      >
        <strong>{poly.name}</strong>
        <span style={{ fontSize: 12, color: '#6b7280' }}>{progress}%</span>
      </div>

      <div
        style={{
          height: 8,
          background: '#e5e7eb',
          borderRadius: 8,
          overflow: 'hidden',
          marginBottom: 8,
        }}
      >
        <div
          style={{
            width: `${Math.max(0, Math.min(100, progress))}%`,
            height: '100%',
            background: '#1E90FF',
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button
          onClick={openDetail}
          style={{
            padding: '6px 10px',
            cursor: 'pointer',
            borderRadius: 6,
            border: '1px solid #d1d5db',
            background: '#fff',
          }}
        >
          더보기
        </button>
      </div>
    </div>
  );
};

export default renderCustomPopup;
