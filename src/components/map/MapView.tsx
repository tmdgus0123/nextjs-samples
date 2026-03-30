'use client';

import React from 'react';
import { ImageOverlay, MapContainer, Polygon, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { PolygonData } from './types';

export type { PolygonData };

const IMAGE_URL = '/images/sample-drawing-image.png';

const STATUS_COLORS: Record<string, string> = {
  ing: '#1E90FF', // blue
  delay: '#F97316', // orange
  none: '#E5E7EB', // gray-200
  done: '#10B981', // green-500
};

/**
 * Parses numeric values from number/string input with fallback.
 * @param v Source value.
 * @param fallback Fallback value when parsing fails.
 * @returns Parsed numeric value.
 */
const parseNum = (v: number | string | undefined, fallback = 0): number => {
  if (v == null) return fallback;
  if (typeof v === 'number') return isNaN(v) ? fallback : v;
  const n = Number(String(v).replace(/,/g, '').trim());
  return Number.isFinite(n) ? n : fallback;
};

// ── Sub-components: must be rendered inside MapContainer ─────────────────────

/**
 * Adds a reset-view control button to Leaflet zoom controls.
 * @param props Reset control props.
 * @param props.bounds Image bounds used to fit the map.
 * @returns Null because the control is attached imperatively.
 */
const ResetControl = ({ bounds }: { bounds: [[number, number], [number, number]] }) => {
  const map = useMap();

  React.useEffect(() => {
    const zoomContainer = map.zoomControl?.getContainer();
    if (!zoomContainer) return;

    zoomContainer.style.display = 'flex';
    zoomContainer.style.flexDirection = 'column';
    zoomContainer.style.alignItems = 'stretch';

    const zoomInBtn = zoomContainer.querySelector('a.leaflet-control-zoom-in');
    const zoomInRect = zoomInBtn?.getBoundingClientRect();
    const btnWidth = zoomInRect?.width ? `${Math.round(zoomInRect.width)}px` : '30px';
    const btnHeight = zoomInRect?.height ? `${Math.round(zoomInRect.height)}px` : '30px';

    const resetBtn = L.DomUtil.create(
      'a',
      'leaflet-control-zoom-in leaflet-control-reset-button',
    ) as HTMLAnchorElement;
    resetBtn.href = '#';
    resetBtn.title = 'Reset view';
    resetBtn.setAttribute('aria-label', 'Reset view');
    resetBtn.style.width = btnWidth;
    resetBtn.style.height = btnHeight;
    resetBtn.style.padding = '0';
    resetBtn.style.display = 'flex';
    resetBtn.style.alignItems = 'center';
    resetBtn.style.justifyContent = 'center';
    resetBtn.style.overflow = 'visible';
    resetBtn.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rotate-ccw-icon lucide-rotate-ccw"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>';

    L.DomEvent.disableClickPropagation(resetBtn);
    L.DomEvent.on(resetBtn, 'click', (ev) => {
      L.DomEvent.stop(ev);
      map.fitBounds(bounds);
    });

    zoomContainer.appendChild(resetBtn);

    return () => {
      try {
        L.DomEvent.off(resetBtn);
        resetBtn.remove();
      } catch {}
    };
  }, [map, bounds]);

  return null;
};

// ── Props ─────────────────────────────────────────────────────────────────────

export interface MapChartProps {
  width: number | string;
  height: number | string;
  polygonData?: PolygonData[];
  minZoom?: number;
  maxZoom?: number;
  zoomDelta?: number;
  wheelPxPerZoom?: number;
  showPopupOnClick?: boolean;
  renderPopup?: (poly: PolygonData, openDetail: () => void) => React.ReactNode;
  onOpenDetail?: (poly: PolygonData) => void;
  selectedDetail?: PolygonData | null;
  onCloseDetail?: () => void;
}

// ── Main component ────────────────────────────────────────────────────────────

/**
 * Renders an image-overlay map with interactive polygon regions.
 * @param props Map chart props.
 * @param props.width Map width.
 * @param props.height Map height.
 * @param props.polygonData Polygon data list.
 * @param props.minZoom Minimum zoom level.
 * @param props.maxZoom Maximum zoom level.
 * @param props.zoomDelta Zoom step value.
 * @param props.wheelPxPerZoom Wheel sensitivity per zoom level.
 * @param props.showPopupOnClick Whether polygon popup is enabled.
 * @param props.renderPopup Optional custom popup renderer.
 * @param props.onOpenDetail Optional external detail open handler.
 * @param props.selectedDetail Optional externally controlled selected polygon.
 * @param props.onCloseDetail Optional external detail close handler.
 * @returns Leaflet map with polygon overlays and detail modal.
 */
const MapChart: React.FC<MapChartProps> = ({
  width,
  height,
  polygonData = [],
  minZoom = -2,
  maxZoom = 2,
  zoomDelta = 1,
  wheelPxPerZoom,
  showPopupOnClick = true,
  renderPopup,
  onOpenDetail,
  selectedDetail,
  onCloseDetail,
}) => {
  const [imageBounds, setImageBounds] = React.useState<[[number, number], [number, number]]>([
    [0, 0],
    [0, 0],
  ]);
  const [isImageLoaded, setIsImageLoaded] = React.useState(false);
  const [detailModalPoly, setDetailModalPoly] = React.useState<PolygonData | null>(null);

  /**
   * Opens detail view for a polygon.
   * @param poly Polygon to display.
   */
  const openDetail = (poly: PolygonData) => {
    if (onOpenDetail) return onOpenDetail(poly);
    setDetailModalPoly(poly);
  };

  /**
   * Closes the active detail view.
   */
  const closeDetail = () => {
    if (onCloseDetail) return onCloseDetail();
    setDetailModalPoly(null);
  };

  const effectiveDetail = selectedDetail !== undefined ? selectedDetail : detailModalPoly;

  React.useEffect(() => {
    const img = new window.Image();
    img.onload = () => {
      setImageBounds([
        [0, 0],
        [img.height, img.width],
      ]);
      setIsImageLoaded(true);
    };
    img.src = IMAGE_URL;
  }, []);

  if (!isImageLoaded) {
    return (
      <div
        className="flex items-center justify-center bg-slate-100 text-slate-400"
        style={{ width, height }}
      >
        Loading map...
      </div>
    );
  }

  return (
    <>
      <MapContainer
        crs={L.CRS.Simple}
        bounds={imageBounds}
        minZoom={minZoom}
        maxZoom={maxZoom}
        zoomDelta={zoomDelta}
        scrollWheelZoom={true}
        wheelPxPerZoomLevel={wheelPxPerZoom}
        zoomSnap={0.1}
        attributionControl={false}
        style={{ height, width, backgroundColor: 'white', border: '1px solid #cbd5e1' }}
      >
        <ResetControl bounds={imageBounds} />

        <ImageOverlay bounds={imageBounds} url={IMAGE_URL} opacity={1} />

        {polygonData.map((poly, idx) => {
          const xmin = parseNum(poly.XMin);
          const xmax = parseNum(poly.XMax);
          const ymin = parseNum(poly.YMin);
          const ymax = parseNum(poly.YMax);

          const positions: L.LatLngTuple[] = [
            [ymin, xmin],
            [ymin, xmax],
            [ymax, xmax],
            [ymax, xmin],
          ];

          const color =
            typeof poly.color === 'string' && poly.color.trim().startsWith('#')
              ? poly.color.trim()
              : (poly.color && STATUS_COLORS[poly.color]) || STATUS_COLORS.delay;

          return (
            <Polygon
              key={idx}
              positions={positions}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.6,
                opacity: 1,
                ...(poly.dashed ? { dashArray: '6,4' } : {}),
              }}
              eventHandlers={{
                click: (e) => {
                  try {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    (e as any).originalEvent?.stopPropagation?.();
                  } catch {}
                },
              }}
            >
              {showPopupOnClick && (
                <Popup>
                  {renderPopup ? (
                    renderPopup(poly, () => openDetail(poly))
                  ) : (
                    <div style={{ width: 220 }}>
                      <h3 style={{ margin: '0 0 8px 0', fontSize: 14 }}>{poly.name}</h3>
                      {poly.description && (
                        <p style={{ margin: '0 0 8px 0', fontSize: 12, color: '#6b7280' }}>
                          {poly.description}
                        </p>
                      )}
                      <div
                        style={{
                          width: '100%',
                          height: 80,
                          overflow: 'hidden',
                          marginBottom: 8,
                          borderRadius: 4,
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={IMAGE_URL}
                          alt={poly.name}
                          style={{ width: '100%', height: 'auto', objectFit: 'cover' }}
                        />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => openDetail(poly)}
                          style={{
                            padding: '6px 10px',
                            fontSize: 13,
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
                  )}
                </Popup>
              )}
            </Polygon>
          );
        })}

        {/* Legend — positioned bottom-right inside the map container */}
        <div
          style={{
            position: 'absolute',
            right: 12,
            bottom: 12,
            background: 'rgba(255,255,255,0.95)',
            padding: '8px 12px',
            borderRadius: 8,
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            zIndex: 1000,
            fontSize: 12,
            pointerEvents: 'auto',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 6 }}>Legend</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {Object.entries(STATUS_COLORS).map(([key, c]) => (
              <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    width: 18,
                    height: 12,
                    background: c,
                    display: 'inline-block',
                    borderRadius: 2,
                    border: '1px solid rgba(0,0,0,0.08)',
                  }}
                />
                <span style={{ textTransform: 'capitalize' }}>{key}</span>
              </div>
            ))}
          </div>
        </div>
      </MapContainer>

      {/* External detail modal */}
      {effectiveDetail && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={closeDetail}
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
              <h3 style={{ margin: 0 }}>{effectiveDetail.name}</h3>
              <button
                onClick={closeDetail}
                style={{
                  border: 'none',
                  background: 'transparent',
                  fontSize: 20,
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={IMAGE_URL}
              alt={effectiveDetail.name}
              style={{ width: '100%', height: 'auto', borderRadius: 6 }}
            />
            {effectiveDetail.description && (
              <p style={{ marginTop: 10, color: '#374151' }}>{effectiveDetail.description}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default MapChart;
