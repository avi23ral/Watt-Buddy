import type { Province } from "@workspace/api-client-react";

export type LocationMatch = {
  suburb: string;
  province: Province;
};

type Centroid = LocationMatch & { lat: number; lng: number };

/**
 * A small set of metro centroids used to reverse-geocode a device lat/lng to
 * the nearest South African city. Coverage spans the major metros so the
 * "Use my location" path resolves to a sensible suburb + province without an
 * external geocoding dependency.
 */
const CITY_CENTROIDS: Centroid[] = [
  { suburb: "Johannesburg", province: "Gauteng", lat: -26.2041, lng: 28.0473 },
  { suburb: "Sandton", province: "Gauteng", lat: -26.1076, lng: 28.0567 },
  { suburb: "Pretoria", province: "Gauteng", lat: -25.7479, lng: 28.2293 },
  { suburb: "Centurion", province: "Gauteng", lat: -25.8603, lng: 28.1894 },
  { suburb: "Cape Town", province: "Western Cape", lat: -33.9249, lng: 18.4241 },
  { suburb: "Bellville", province: "Western Cape", lat: -33.9006, lng: 18.6292 },
  { suburb: "Durban", province: "KwaZulu-Natal", lat: -29.8587, lng: 31.0218 },
  { suburb: "Pietermaritzburg", province: "KwaZulu-Natal", lat: -29.6006, lng: 30.3794 },
  { suburb: "Gqeberha", province: "Eastern Cape", lat: -33.9608, lng: 25.6022 },
  { suburb: "East London", province: "Eastern Cape", lat: -33.0153, lng: 27.9116 },
  { suburb: "Bloemfontein", province: "Free State", lat: -29.0852, lng: 26.1596 },
  { suburb: "Polokwane", province: "Limpopo", lat: -23.9045, lng: 29.4689 },
  { suburb: "Mbombela", province: "Mpumalanga", lat: -25.4753, lng: 30.9694 },
  { suburb: "Kimberley", province: "Northern Cape", lat: -28.7282, lng: 24.7499 },
  { suburb: "Rustenburg", province: "North West", lat: -25.6672, lng: 27.2424 },
];

/**
 * Top SA postal codes mapped to a suburb + province. Covers Johannesburg,
 * Pretoria, Cape Town, Durban, Gqeberha (Port Elizabeth), Bloemfontein and a
 * few other metro hubs — enough that most users can type a code instead of
 * picking a province.
 */
const POSTAL_CODES: Record<string, LocationMatch> = {
  // Johannesburg & surrounds (Gauteng)
  "2000": { suburb: "Johannesburg", province: "Gauteng" },
  "2001": { suburb: "Johannesburg", province: "Gauteng" },
  "2192": { suburb: "Greenside", province: "Gauteng" },
  "2196": { suburb: "Sandton", province: "Gauteng" },
  "2191": { suburb: "Parktown North", province: "Gauteng" },
  "2194": { suburb: "Randburg", province: "Gauteng" },
  "1724": { suburb: "Roodepoort", province: "Gauteng" },
  "1804": { suburb: "Soweto", province: "Gauteng" },
  "1685": { suburb: "Midrand", province: "Gauteng" },
  "1609": { suburb: "Edenvale", province: "Gauteng" },
  "1501": { suburb: "Benoni", province: "Gauteng" },
  // Pretoria (Gauteng)
  "0002": { suburb: "Pretoria", province: "Gauteng" },
  "0081": { suburb: "Arcadia", province: "Gauteng" },
  "0083": { suburb: "Sunnyside", province: "Gauteng" },
  "0181": { suburb: "Brooklyn", province: "Gauteng" },
  "0157": { suburb: "Centurion", province: "Gauteng" },
  "0182": { suburb: "Waterkloof", province: "Gauteng" },
  // Cape Town (Western Cape)
  "8001": { suburb: "Cape Town", province: "Western Cape" },
  "8005": { suburb: "Green Point", province: "Western Cape" },
  "7700": { suburb: "Rondebosch", province: "Western Cape" },
  "7708": { suburb: "Newlands", province: "Western Cape" },
  "7405": { suburb: "Milnerton", province: "Western Cape" },
  "7800": { suburb: "Wynberg", province: "Western Cape" },
  "7441": { suburb: "Table View", province: "Western Cape" },
  "7530": { suburb: "Bellville", province: "Western Cape" },
  "7945": { suburb: "Muizenberg", province: "Western Cape" },
  "7600": { suburb: "Stellenbosch", province: "Western Cape" },
  // Durban (KwaZulu-Natal)
  "4001": { suburb: "Durban", province: "KwaZulu-Natal" },
  "4051": { suburb: "Durban North", province: "KwaZulu-Natal" },
  "3629": { suburb: "Westville", province: "KwaZulu-Natal" },
  "4319": { suburb: "Amanzimtoti", province: "KwaZulu-Natal" },
  "4091": { suburb: "Pinetown", province: "KwaZulu-Natal" },
  "3201": { suburb: "Pietermaritzburg", province: "KwaZulu-Natal" },
  "4319-umhlanga": { suburb: "Umhlanga", province: "KwaZulu-Natal" },
  "4320": { suburb: "Umhlanga", province: "KwaZulu-Natal" },
  // Gqeberha / Port Elizabeth (Eastern Cape)
  "6001": { suburb: "Gqeberha", province: "Eastern Cape" },
  "6070": { suburb: "Walmer", province: "Eastern Cape" },
  "6025": { suburb: "Newton Park", province: "Eastern Cape" },
  "5201": { suburb: "East London", province: "Eastern Cape" },
  "5241": { suburb: "Beacon Bay", province: "Eastern Cape" },
  // Bloemfontein (Free State)
  "9301": { suburb: "Bloemfontein", province: "Free State" },
  "9300": { suburb: "Bloemfontein", province: "Free State" },
  "9322": { suburb: "Langenhoven Park", province: "Free State" },
  // Polokwane (Limpopo)
  "0699": { suburb: "Polokwane", province: "Limpopo" },
  "0700": { suburb: "Polokwane", province: "Limpopo" },
  // Mbombela / Nelspruit (Mpumalanga)
  "1200": { suburb: "Mbombela", province: "Mpumalanga" },
  "1201": { suburb: "Mbombela", province: "Mpumalanga" },
  // Kimberley (Northern Cape)
  "8301": { suburb: "Kimberley", province: "Northern Cape" },
  "8300": { suburb: "Kimberley", province: "Northern Cape" },
  // Rustenburg (North West)
  "0299": { suburb: "Rustenburg", province: "North West" },
  "0300": { suburb: "Rustenburg", province: "North West" },
};

function haversine(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Nearest metro centroid to a device coordinate. */
export function nearestCity(lat: number, lng: number): LocationMatch {
  let best = CITY_CENTROIDS[0]!;
  let bestDist = Infinity;
  for (const c of CITY_CENTROIDS) {
    const d = haversine(lat, lng, c.lat, c.lng);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return { suburb: best.suburb, province: best.province };
}

/** Look up a 4-digit SA postal code; returns null when unknown. */
export function lookupPostalCode(code: string): LocationMatch | null {
  return POSTAL_CODES[code.trim()] ?? null;
}
