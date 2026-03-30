'use client';

import dynamic from 'next/dynamic';
import { useMemo, useState } from 'react';
import type { PolygonData } from '@/components/map/types';
import ExternalDetailModal from '@/components/map/ExternalDetailModal';
import renderCustomPopup from '@/components/map/CustomPopup';
import { Checkbox } from '@/components/ui/checkbox';

/**
 * Client-only map component loaded dynamically to avoid SSR issues.
 * @returns Lazy-loaded map component.
 */
const MapChart = dynamic(() => import('@/components/map/MapView'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-slate-100 text-slate-400">
      Loading map...
    </div>
  ),
});

type SamplePolygon = PolygonData & { id: string };

/**
 * Creates deterministic sample polygons for the map and table demo.
 * @returns Polygon array used by the Leaflet showcase.
 */
const makeSamplePolygons = (): SamplePolygon[] => {
  const items: SamplePolygon[] = [];
  const boxW = 120;
  const boxH = 80;
  let x = 40;
  let y = 40;
  for (let i = 0; i < 10; i++) {
    const xmin = x;
    const ymin = y;
    const xmax = x + boxW;
    const ymax = y + boxH;
    items.push({
      id: `poly-${i}`,
      name: `Poly ${i + 1}`,
      description: `Sample polygon ${i + 1}`,
      XMin: xmin,
      XMax: xmax,
      YMin: ymin,
      YMax: ymax,
      XCenter: (xmin + xmax) / 2,
      YCenter: (ymin + ymax) / 2,
      progress: Math.round(((i + 1) / 10) * 100),
      dashed: i % 4 === 3,
      color: '#1E90FF',
    });
    x += boxW + 20;
    if ((i + 1) % 5 === 0) {
      x = 40;
      y += boxH + 60;
    }
  }
  return items;
};

/**
 * Renders the Leaflet showcase page with map/table synchronization.
 * @returns Leaflet map demo with polygon table and detail modal.
 */
const LeafletShowcase = () => {
  const [isMapVisible, setIsMapVisible] = useState(true);
  const sample = useMemo(() => makeSamplePolygons(), []);

  const [colorMap, setColorMap] = useState<Record<string, string>>(() => {
    const m: Record<string, string> = {};
    sample.forEach((p) => (m[p.id] = '#1E90FF'));
    return m;
  });

  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [detailPoly, setDetailPoly] = useState<PolygonData | null>(null);

  /**
   * Toggles a polygon row selection and syncs its color on the map.
   * @param id Polygon id.
   */
  const toggleCheck = (id: string) => {
    setChecked((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      setColorMap((cm) => ({
        ...cm,
        [id]: next[id] ? '#EF4444' : '#1E90FF',
      }));
      return next;
    });
  };

  /**
   * Resets polygon highlight colors and table selection state.
   */
  const resetColors = () => {
    const reset: Record<string, string> = {};
    sample.forEach((p) => (reset[p.id] = '#1E90FF'));
    setColorMap(reset);
    setChecked({});
  };

  const polygonData: PolygonData[] = sample.map((p) => ({
    name: p.name,
    description: p.description,
    XMin: p.XMin,
    XMax: p.XMax,
    YMin: p.YMin,
    YMax: p.YMax,
    XCenter: p.XCenter,
    YCenter: p.YCenter,
    dashed: p.dashed,
    progress: p.progress,
    color: colorMap[p.id],
  }));

  return (
    <div className="flex h-full w-full flex-col">
      {/* Header bar */}
      <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <h2 className="text-sm font-semibold text-slate-700">Leaflet Map Demo</h2>
        <span className="text-xs text-slate-400">
          CRS.Simple · ImageOverlay · Interactive Polygons
        </span>
        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setIsMapVisible((v) => !v)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            {isMapVisible ? 'Hide Map' : 'Show Map'}
          </button>
          <button
            onClick={resetColors}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Reset Colors
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex min-h-0 flex-1">
        {/* Map panel */}
        {isMapVisible && (
          <div className="relative min-h-0 flex-1">
            <MapChart
              width="100%"
              height="100%"
              polygonData={polygonData}
              minZoom={-2}
              maxZoom={3}
              zoomDelta={0.25}
              wheelPxPerZoom={120}
              showPopupOnClick={true}
              renderPopup={(poly, open) => renderCustomPopup(poly, open)}
              onOpenDetail={(poly) => setDetailPoly(poly)}
              selectedDetail={detailPoly}
              onCloseDetail={() => setDetailPoly(null)}
            />
          </div>
        )}

        {/* Table Panel */}
        <aside className="w-80 shrink-0 overflow-y-auto border-l border-slate-200 bg-white">
          <div className="px-4 py-3">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Polygon Table
            </p>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="w-8 pb-2 text-left font-medium text-slate-500"></th>
                  <th className="pb-2 text-left font-medium text-slate-500">Name</th>
                  <th className="pb-2 text-left font-medium text-slate-500">Color</th>
                  <th className="pb-2 text-right font-medium text-slate-500">Progress</th>
                </tr>
              </thead>
              <tbody>
                {sample.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-2">
                      <Checkbox
                        checked={!!checked[p.id]}
                        onCheckedChange={() => toggleCheck(p.id)}
                        aria-label={`Select ${p.name}`}
                      />
                    </td>
                    <td className="py-2 font-medium text-slate-700">{p.name}</td>
                    <td className="py-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-3.5 w-5 rounded-sm border border-black/10"
                          style={{ background: colorMap[p.id] }}
                        />
                        <code className="text-xs text-slate-500">{colorMap[p.id]}</code>
                      </div>
                    </td>
                    <td className="py-2 text-right text-xs text-slate-500">{p.progress}%</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="mt-4 text-xs text-slate-400">
              Check a row to highlight the polygon in red.
            </p>
          </div>
        </aside>
      </div>

      {/* External detail modal */}
      <ExternalDetailModal poly={detailPoly} onClose={() => setDetailPoly(null)} />
    </div>
  );
};

export default LeafletShowcase;
