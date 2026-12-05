import type { LatLng } from './location';

/**
 * Parse PostGIS geography point in WKT format: "SRID=4326;POINT(lng lat)"
 * Returns lat/lng coordinates or null if parsing fails.
 */
export function parseGeographyPoint(wkt: string | null | undefined): LatLng | null {
  if (!wkt || typeof wkt !== 'string') return null;
  // Extract coordinates from WKT: "SRID=4326;POINT(lng lat)"
  const match = wkt.match(/POINT\(([^\s]+)\s+([^\)]+)\)/);
  if (!match || !match[1] || !match[2]) return null;
  const lng = parseFloat(match[1]);
  const lat = parseFloat(match[2]);
  if (Number.isNaN(lng) || Number.isNaN(lat)) return null;
  return { latitude: lat, longitude: lng };
}

/**
 * Check if two optional coordinates are both available.
 */
export function areCoordinatesValid(coord1: LatLng | null, coord2: LatLng | null): boolean {
  return coord1 !== null && coord2 !== null;
}
