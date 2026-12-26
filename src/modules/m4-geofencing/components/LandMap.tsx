'use client';

import 'leaflet/dist/leaflet.css';
import type * as Leaflet from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import { openRing } from '../geometry';
import type { LatLng } from '../types';

/** A saved land boundary to show on the map. */
export interface MapShape {
  id: string;
  label: string;
  boundary: LatLng[];
}

interface Props {
  /** Read-only boundaries, e.g. the company's projects. */
  shapes?: MapShape[];
  /** The highlighted shape; the map zooms to it. */
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** Drawing mode: each click on the map adds a corner. */
  drawing?: { points: LatLng[]; onChange: (points: LatLng[]) => void };
  /** Extra markers, e.g. a checked location. */
  pins?: LatLng[];
  /** Describes the map for screen readers. */
  label: string;
  className?: string;
}

const SRI_LANKA: Leaflet.LatLngTuple = [7.87, 80.77];
const BRAND = '#176b43';
const MUTED = '#617569';

const round6 = (n: number) => Math.round(n * 1e6) / 1e6;
const tuple = (p: LatLng): Leaflet.LatLngTuple => [p.lat, p.lng];

/**
 * OpenStreetMap map with land boundaries (Leaflet). Leaflet needs `window`, so it is loaded in the
 * browser after the page mounts.
 */
export function LandMap({
  shapes = [],
  selectedId = null,
  onSelect,
  drawing,
  pins = [],
  label,
  className = '',
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<{ L: typeof Leaflet; map: Leaflet.Map; layers: Leaflet.LayerGroup }>(null);
  const [ready, setReady] = useState(false);

  // The latest callbacks and points, for the map's own click handler.
  const drawingRef = useRef(drawing);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    drawingRef.current = drawing;
    onSelectRef.current = onSelect;
  });

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    let created: Leaflet.Map | null = null;

    import('leaflet').then((mod) => {
      const L = (mod as { default?: typeof Leaflet }).default ?? mod;
      if (cancelled || !containerRef.current) return;
      const map = L.map(containerRef.current, {
        scrollWheelZoom: false,
        // While drawing, a double click would add two corners in one place as well as zooming.
        doubleClickZoom: !drawingRef.current,
      }).setView(SRI_LANKA, 7);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        // OpenStreetMap has tiles up to zoom 19. Beyond that they are enlarged, so small land can
        // still be marked precisely.
        maxNativeZoom: 19,
        maxZoom: 23,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      map.on('click', (e: Leaflet.LeafletMouseEvent) => {
        const d = drawingRef.current;
        if (!d) return;
        d.onChange([...d.points, { lat: round6(e.latlng.lat), lng: round6(e.latlng.lng) }]);
      });
      created = map;
      mapRef.current = { L, map, layers: L.layerGroup().addTo(map) };
      setReady(true);
    });

    return () => {
      cancelled = true;
      created?.remove();
      mapRef.current = null;
    };
  }, []);

  const drawnPoints = drawing?.points;

  // Redraw the boundaries, the drawing and the pins whenever they change.
  useEffect(() => {
    const m = mapRef.current;
    if (!ready || !m) return;
    const { L, layers } = m;
    layers.clearLayers();

    for (const shape of shapes) {
      const selected = shape.id === selectedId;
      const polygon = L.polygon(openRing(shape.boundary).map(tuple), {
        color: selected ? BRAND : MUTED,
        weight: selected ? 3 : 2,
        fillColor: BRAND,
        fillOpacity: selected ? 0.3 : 0.12,
      })
        .bindTooltip(shape.label)
        .addTo(layers);
      polygon.on('click', () => onSelectRef.current?.(shape.id));
    }

    if (drawnPoints) {
      const pts = drawnPoints.map(tuple);
      if (pts.length >= 3) {
        L.polygon(pts, { color: BRAND, weight: 2, fillOpacity: 0.2, interactive: false }).addTo(
          layers,
        );
      } else if (pts.length === 2) {
        L.polyline(pts, { color: BRAND, weight: 2, interactive: false }).addTo(layers);
      }
      pts.forEach((p, i) =>
        L.circleMarker(p, {
          radius: 6,
          color: '#ffffff',
          weight: 2,
          fillColor: BRAND,
          fillOpacity: 1,
          interactive: false,
        })
          .bindTooltip(String(i + 1), { permanent: true, direction: 'top', offset: [0, -6] })
          .addTo(layers),
      );
    }

    for (const pin of pins) {
      L.circleMarker(tuple(pin), {
        radius: 7,
        color: '#ffffff',
        weight: 2,
        fillColor: '#b45309',
        fillOpacity: 1,
        interactive: false,
      }).addTo(layers);
    }
  }, [ready, shapes, selectedId, drawnPoints, pins]);

  // Zoom to the selected land, or to all of it.
  useEffect(() => {
    const m = mapRef.current;
    if (!ready || !m) return;
    const focus = shapes.filter((s) => selectedId === null || s.id === selectedId);
    const all = focus.flatMap((s) => s.boundary).map(tuple);
    if (all.length > 0) m.map.fitBounds(m.L.latLngBounds(all), { padding: [24, 24], maxZoom: 16 });
  }, [ready, shapes, selectedId]);

  // In drawing mode, show already-drawn land once when the map opens (e.g. coming back to step 2).
  const hasDrawing = Boolean(drawing);
  useEffect(() => {
    const m = mapRef.current;
    const pts = drawingRef.current?.points ?? [];
    if (!ready || !m || !hasDrawing || pts.length === 0) return;
    m.map.fitBounds(m.L.latLngBounds(pts.map(tuple)), { padding: [24, 24], maxZoom: 17 });
  }, [ready, hasDrawing]);

  return (
    <div
      className={`relative isolate overflow-hidden rounded-[16px] border border-border bg-tint ${className}`}
    >
      <div
        ref={containerRef}
        role="region"
        aria-label={label}
        className={`h-full w-full ${drawing ? 'cursor-crosshair' : ''}`}
      />
      {!ready && (
        <p role="status" className="absolute inset-0 grid place-items-center text-muted">
          Loading map…
        </p>
      )}
    </div>
  );
}
