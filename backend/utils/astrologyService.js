import axios from 'axios';

const API_BASE = 'https://json.freeastrologyapi.com';

const ZODIAC_SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

const COMMON_CITIES = {
  mumbai: { resolvedPlace: 'Mumbai, India', latitude: 19.076, longitude: 72.8777, timezone: 5.5 },
  delhi: { resolvedPlace: 'New Delhi, India', latitude: 28.6139, longitude: 77.209, timezone: 5.5 },
  bengaluru: { resolvedPlace: 'Bengaluru, India', latitude: 12.9716, longitude: 77.5946, timezone: 5.5 },
  chennai: { resolvedPlace: 'Chennai, India', latitude: 13.0827, longitude: 80.2707, timezone: 5.5 },
  kolkata: { resolvedPlace: 'Kolkata, India', latitude: 22.5726, longitude: 88.3639, timezone: 5.5 },
  hyderabad: { resolvedPlace: 'Hyderabad, India', latitude: 17.385, longitude: 78.4867, timezone: 5.5 },
  pune: { resolvedPlace: 'Pune, India', latitude: 18.5204, longitude: 73.8567, timezone: 5.5 },
  london: { resolvedPlace: 'London, UK', latitude: 51.5072, longitude: -0.1276, timezone: 0 },
  'new york': { resolvedPlace: 'New York, USA', latitude: 40.7128, longitude: -74.006, timezone: -5 },
};

export class AstrologyApiError extends Error {
  constructor(message, { statusCode = 502, errorCode = 'API_ERROR', apiRequestDemonstrated = null } = {}) {
    super(message);
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.apiRequestDemonstrated = apiRequestDemonstrated;
  }
}

// Step 1: Convert Place of Birth (city name) into latitude, longitude, and timezone
export async function resolveLocation(placeOfBirth, apiKey) {
  const query = placeOfBirth.trim();

  // Try FreeAstrologyAPI /geo-details first if API key is available
  if (apiKey) {
    try {
      const res = await axios.post(
        `${API_BASE}/geo-details`,
        { location: query },
        { headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey }, timeout: 8000 }
      );
      if (Array.isArray(res.data) && res.data.length > 0) {
        const place = res.data[0];
        return {
          resolvedPlace: place.complete_name || place.location_name || query,
          latitude: Number(place.latitude),
          longitude: Number(place.longitude),
          timezone: Number(place.timezone_offset ?? 5.5),
        };
      }
    } catch {
      // Fallback below if /geo-details fails
    }
  }

  // Fallback: OpenStreetMap Nominatim lookup
  try {
    const res = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: { q: query, format: 'json', limit: 1 },
      headers: { 'User-Agent': 'MiniAstrologyApp/1.0' },
      timeout: 7000,
    });
    if (Array.isArray(res.data) && res.data.length > 0) {
      const item = res.data[0];
      const lat = Number(parseFloat(item.lat).toFixed(4));
      const lon = Number(parseFloat(item.lon).toFixed(4));
      const isIndia = (item.display_name || '').toLowerCase().includes('india');
      return {
        resolvedPlace: item.display_name || query,
        latitude: lat,
        longitude: lon,
        timezone: isIndia ? 5.5 : Math.round((lon / 15) * 2) / 2,
      };
    }
  } catch {
    // Fallback below if offline
  }

  // Offline fallback for common cities
  const cityKey = query.toLowerCase().split(',')[0].trim();
  if (COMMON_CITIES[cityKey]) {
    return COMMON_CITIES[cityKey];
  }

  throw new AstrologyApiError(`Could not find coordinates for "${query}". Try a city like "Mumbai, India".`, {
    statusCode: 400,
    errorCode: 'LOCATION_NOT_FOUND',
  });
}

// Step 2: Prepare JSON payload in the exact format required by FreeAstrologyAPI /planets
export function buildPlanetsPayload({ dateOfBirth, timeOfBirth, latitude, longitude, timezone }) {
  const [year, month, date] = dateOfBirth.split('-').map(Number);
  const [hours, minutes] = timeOfBirth.split(':').map(Number);

  return {
    year,
    month,
    date,
    hours,
    minutes,
    seconds: 0,
    latitude: Number(latitude),
    longitude: Number(longitude),
    timezone: Number(timezone),
  };
}

// Step 3: Clean and normalize the API response into a simple array of planets
function normalizePlanetsResponse(data) {
  const root = data?.output ?? data;
  const rawList = [];

  if (Array.isArray(root)) {
    for (const item of root) {
      if (item?.name) rawList.push(item);
      else if (item && typeof item === 'object') rawList.push(...Object.values(item));
    }
  } else if (root && typeof root === 'object') {
    rawList.push(...Object.values(root));
  }

  const seen = new Set();
  const planets = [];

  for (const p of rawList) {
    if (!p || typeof p !== 'object' || !(p.name || p.planet_name)) continue;

    const name = String(p.name || p.planet_name).trim();
    if (seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());

    const fullDeg = p.fullDegree !== undefined ? Number(p.fullDegree) : null;
    const normDeg = p.normDegree !== undefined ? Number(p.normDegree) : fullDeg !== null ? fullDeg % 30 : null;
    const sign =
      p.sign ||
      p.zodiac_sign_name ||
      (p.current_sign ? ZODIAC_SIGNS[Number(p.current_sign) - 1] : null) ||
      (fullDeg !== null ? ZODIAC_SIGNS[Math.floor((((fullDeg % 360) + 360) % 360) / 30)] : 'Unknown');

    const nakshatra =
      p.nakshatra ||
      (fullDeg !== null && !Number.isNaN(fullDeg)
        ? NAKSHATRAS[Math.floor((((fullDeg % 360) + 360) % 360) / (360 / 27))]
        : '-');

    const houseRaw = p.house ?? p.house_number;
    const house = houseRaw !== undefined && houseRaw !== null ? Number(houseRaw) : name === 'Ascendant' ? 1 : null;

    planets.push({
      name,
      sign,
      normDegree: normDeg !== null && !Number.isNaN(normDeg) ? Number(normDeg.toFixed(2)) : null,
      nakshatra,
      house,
      isRetro: p.isRetro === true || p.isRetro === 'true',
    });
  }

  if (planets.length === 0) {
    throw new AstrologyApiError('API returned an unexpected or empty response.', {
      statusCode: 502,
      errorCode: 'INVALID_API_RESPONSE',
    });
  }

  return planets;
}

// Step 4: Call FreeAstrologyAPI POST /planets and handle errors cleanly
export async function fetchPlanetsReport(payload, apiKey) {
  const endpoint = `${API_BASE}/planets`;
  const apiRequestDemonstrated = {
    method: 'POST',
    url: endpoint,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey ? '***CONFIGURED***' : 'YOUR_FREE_ASTROLOGY_API_KEY',
    },
    body: payload,
  };

  if (!apiKey) {
    throw new AstrologyApiError(
      'FREE_ASTROLOGY_API_KEY is missing in backend/.env. Add your key or click "Preview Sample Report".',
      { statusCode: 400, errorCode: 'API_KEY_MISSING', apiRequestDemonstrated }
    );
  }

  try {
    const response = await axios.post(endpoint, payload, {
      headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey },
      timeout: 12000,
    });
    return normalizePlanetsResponse(response.data);
  } catch (error) {
    if (error instanceof AstrologyApiError) {
      error.apiRequestDemonstrated = apiRequestDemonstrated;
      throw error;
    }

    const status = error.response?.status;
    const msg =
      status === 401 || status === 403
        ? 'Invalid FreeAstrologyAPI key. Please check FREE_ASTROLOGY_API_KEY in backend/.env.'
        : status === 429
          ? 'API rate limit reached. Please wait a moment and try again.'
          : `Astrology API request failed: ${error.response?.data?.message || error.message}`;

    throw new AstrologyApiError(msg, {
      statusCode: 502,
      errorCode: status ? `UPSTREAM_${status}` : 'API_NETWORK_ERROR',
      apiRequestDemonstrated,
    });
  }
}

// Extract key signs for the top summary cards
export function extractSummary(planets) {
  const find = (name) => planets.find((p) => p.name.toLowerCase().includes(name));
  const asc = find('ascendant') || find('lagna');
  const sun = find('sun');
  const moon = find('moon');

  return {
    ascendant: asc?.sign || 'Unknown',
    sunSign: sun?.sign || 'Unknown',
    moonSign: moon?.sign || 'Unknown',
    moonNakshatra: moon?.nakshatra && moon.nakshatra !== '-' ? moon.nakshatra : 'Unknown',
  };
}

// Sample data used only when the user clicks "Preview Sample Report"
export function buildSamplePlanets(payload) {
  const seed = payload.year + payload.month * 7 + payload.date * 3 + payload.hours;
  const sampleNames = [
    { name: 'Ascendant', offset: 0, house: 1, retro: false, nakshatra: 'Ashwini' },
    { name: 'Sun', offset: 3, house: 4, retro: false, nakshatra: 'Rohini' },
    { name: 'Moon', offset: 7, house: 8, retro: false, nakshatra: 'Swati' },
    { name: 'Mars', offset: 5, house: 5, retro: false, nakshatra: 'Magha' },
    { name: 'Mercury', offset: 4, house: 4, retro: false, nakshatra: 'Ardra' },
    { name: 'Jupiter', offset: 1, house: 2, retro: false, nakshatra: 'Krittika' },
    { name: 'Venus', offset: 2, house: 3, retro: false, nakshatra: 'Mrigashira' },
    { name: 'Saturn', offset: 10, house: 11, retro: true, nakshatra: 'Dhanishta' },
  ];

  return sampleNames.map((item, index) => ({
    name: item.name,
    sign: ZODIAC_SIGNS[(seed + item.offset) % 12],
    normDegree: Number((((seed + index * 7) % 29) + 0.45).toFixed(2)),
    nakshatra: item.nakshatra,
    house: item.house,
    isRetro: item.retro,
  }));
}
