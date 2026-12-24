// Land boundary helpers for the map screens. The same rules as planttrust-backend
// src/modules/m4-geofencing/m4.geometry.ts, so problems show before the form is sent.
// The points the user draws are an open ring; closeRing() adds the closing point for the API.

import type { LatLng } from './types';

/** Land size the backend accepts. Larger than WARN_AREA_HECTARES is allowed, with a warning. */
export const MIN_AREA_HECTARES = 0.5;
export const WARN_AREA_HECTARES = 1000;
export const MAX_AREA_HECTARES = 5000;

const EARTH_RADIUS_M = 6_371_008.8;
const SQ_M_PER_HECTARE = 10_000;
/** Points closer than this (in degrees, about 1 cm) count as the same point. */
const EPSILON = 1e-7;

const samePoint = (a: LatLng, b: LatLng) =>
  Math.abs(a.lat - b.lat) < EPSILON && Math.abs(a.lng - b.lng) < EPSILON;

/** The ring without its closing point. */
export function openRing(ring: LatLng[]): LatLng[] {
  return ring.length > 1 && samePoint(ring[0], ring[ring.length - 1]) ? ring.slice(0, -1) : ring;
}

/** The drawn points with the first point repeated at the end, as the backend expects. */
export function closeRing(points: LatLng[]): LatLng[] {
  const open = openRing(points);
  return open.length === 0 ? [] : [...open, open[0]];
}

function cross(a: LatLng, b: LatLng, c: LatLng): number {
  return (b.lng - a.lng) * (c.lat - a.lat) - (b.lat - a.lat) * (c.lng - a.lng);
}

function onSegment(p: LatLng, a: LatLng, b: LatLng): boolean {
  if (Math.abs(cross(a, b, p)) > EPSILON * EPSILON * 1e4) return false;
  return (
    p.lng >= Math.min(a.lng, b.lng) - EPSILON &&
    p.lng <= Math.max(a.lng, b.lng) + EPSILON &&
    p.lat >= Math.min(a.lat, b.lat) - EPSILON &&
    p.lat <= Math.max(a.lat, b.lat) + EPSILON
  );
}

function segmentsIntersect(p1: LatLng, p2: LatLng, p3: LatLng, p4: LatLng): boolean {
  const d1 = cross(p3, p4, p1);
  const d2 = cross(p3, p4, p2);
  const d3 = cross(p1, p2, p3);
  const d4 = cross(p1, p2, p4);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) {
    return true;
  }
  return (
    onSegment(p1, p3, p4) || onSegment(p2, p3, p4) || onSegment(p3, p1, p2) || onSegment(p4, p1, p2)
  );
}

/** Area enclosed by the points, in hectares (flat projection around the mean latitude). */
export function areaHectares(ring: LatLng[]): number {
  const points = openRing(ring);
  if (points.length < 3) return 0;
  const meanLat = points.reduce((sum, p) => sum + p.lat, 0) / points.length;
  const k = (Math.PI / 180) * EARTH_RADIUS_M;
  const cosLat = Math.cos((meanLat * Math.PI) / 180);
  const pts = points.map((p) => ({ x: p.lng * k * cosLat, y: p.lat * k }));
  let twiceArea = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    twiceArea += a.x * b.y - b.x * a.y;
  }
  return Math.abs(twiceArea) / 2 / SQ_M_PER_HECTARE;
}

/** What is wrong with the shape of the drawn boundary. Empty when the shape is fine. */
export function shapeProblems(drawn: LatLng[]): string[] {
  const points = openRing(drawn);
  const distinct = points.filter((p, i) => points.findIndex((q) => samePoint(p, q)) === i);
  if (distinct.length < 3) return ['Mark at least 3 corners of the land on the map.'];
  if (distinct.length !== points.length) return ['Two corners are in the same place.'];

  const n = points.length;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const neighbours = j === i + 1 || (i === 0 && j === n - 1);
      if (neighbours) continue;
      if (segmentsIntersect(points[i], points[(i + 1) % n], points[j], points[(j + 1) % n])) {
        return ['The boundary lines cross each other. Mark the corners in order around the land.'];
      }
    }
  }
  if (areaHectares(points) <= 0) return ['The corners are all in a line, so the land has no area.'];
  return [];
}

/** What is wrong with the drawn boundary, in plain words. Empty when it can be saved. */
export function boundaryProblems(drawn: LatLng[]): string[] {
  const problems = shapeProblems(drawn);
  if (problems.length > 0) return problems;
  const hectares = areaHectares(drawn);
  if (hectares < MIN_AREA_HECTARES) {
    return [`The land must be at least ${MIN_AREA_HECTARES} hectares. Check the corners.`];
  }
  if (hectares > MAX_AREA_HECTARES) {
    return [
      `The land must be at most ${MAX_AREA_HECTARES.toLocaleString('en-US')} hectares. Zoom in and mark the corners again.`,
    ];
  }
  return [];
}

/** A warning for unusually large land that is still accepted, or null. */
export function areaWarning(drawn: LatLng[]): string | null {
  if (boundaryProblems(drawn).length > 0 || areaHectares(drawn) <= WARN_AREA_HECTARES) return null;
  return `This is more than ${WARN_AREA_HECTARES.toLocaleString('en-US')} hectares. Check the corners before you continue.`;
}
