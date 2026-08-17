export interface ZipContext {
  zone: string | null;
  city: string | null;
  state: string | null;
}

async function fetchJsonWithTimeout(url: string, ms = 3000): Promise<unknown | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Resolves a ZIP code to a USDA hardiness zone and city/state using free,
// keyless public lookups. Never throws — callers get nulls on any failure
// (blank ZIP, unrecognized ZIP, network error) and should fall back to a
// generic climate assumption.
export async function resolveZipContext(zip: string): Promise<ZipContext> {
  const cleanZip = (zip || '').trim().match(/^\d{5}/)?.[0];
  if (!cleanZip) return { zone: null, city: null, state: null };

  const [zoneData, placeData] = await Promise.all([
    fetchJsonWithTimeout(`https://phzmapi.org/${cleanZip}.json`) as Promise<{ zone?: string } | null>,
    fetchJsonWithTimeout(`https://api.zippopotam.us/us/${cleanZip}`) as Promise<
      { places?: Array<{ 'place name'?: string; 'state abbreviation'?: string }> } | null
    >,
  ]);

  const place = placeData?.places?.[0];

  return {
    zone: zoneData?.zone ?? null,
    city: place?.['place name'] ?? null,
    state: place?.['state abbreviation'] ?? null,
  };
}
