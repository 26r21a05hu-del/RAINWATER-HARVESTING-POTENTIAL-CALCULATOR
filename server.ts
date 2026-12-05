import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  elevation?: number;
}

interface ArchiveDailyResponse {
  daily?: {
    time?: string[];
    precipitation_sum?: Array<number | null>;
  };
  elevation?: number;
  timezone?: string;
}

function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'rainwater-harvesting-calculator' });
  });

  // Real historical rainfall lookup via Open-Meteo Geocoding + Historical Weather Archive API
  app.get('/api/rainfall/historical', async (req, res) => {
    try {
      const rawCity = typeof req.query.city === 'string' ? req.query.city.trim() : '';
      if (!rawCity || rawCity.length < 2 || rawCity.length > 80) {
        res.status(400).json({
          error: 'Please enter a valid city name (2 to 80 characters).',
        });
        return;
      }

      if (!/^[a-zA-Z0-9\s,.-]+$/.test(rawCity)) {
        res.status(400).json({
          error: 'City name contains unsupported characters. Use letters, spaces, hyphens, or commas.',
        });
        return;
      }

      const currentYear = new Date().getUTCFullYear();
      const maxCompletedYear = currentYear - 1;
      const requestedYear = typeof req.query.year === 'string' ? Number.parseInt(req.query.year, 10) : maxCompletedYear;
      const year = Number.isFinite(requestedYear) && requestedYear >= 1980 && requestedYear <= maxCompletedYear
        ? requestedYear
        : maxCompletedYear;

      const geoUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
      geoUrl.searchParams.set('name', rawCity);
      geoUrl.searchParams.set('count', '5');
      geoUrl.searchParams.set('language', 'en');
      geoUrl.searchParams.set('format', 'json');

      const geoResponse = await fetch(geoUrl.toString(), {
        signal: AbortSignal.timeout(10000),
      });

      if (!geoResponse.ok) {
        res.status(502).json({
          error: `Geocoding service returned HTTP ${geoResponse.status}. Please try again or enter rainfall manually.`,
        });
        return;
      }

      const geoData = (await geoResponse.json()) as { results?: GeocodingResult[] };
      const results = geoData.results ?? [];

      if (results.length === 0) {
        res.status(404).json({
          error: `No location matched "${rawCity}". Check the spelling or enter rainfall manually.`,
        });
        return;
      }

      // Prefer Indian cities when multiple matches share the same name unless user explicitly typed another country
      const indianMatch = results.find((item) => item.country_code === 'IN');
      const selected = rawCity.includes(',') ? results[0] : (indianMatch ?? results[0]);

      const archiveUrl = new URL('https://archive-api.open-meteo.com/v1/archive');
      archiveUrl.searchParams.set('latitude', String(selected.latitude));
      archiveUrl.searchParams.set('longitude', String(selected.longitude));
      archiveUrl.searchParams.set('start_date', `${year}-01-01`);
      archiveUrl.searchParams.set('end_date', `${year}-12-31`);
      archiveUrl.searchParams.set('daily', 'precipitation_sum');
      archiveUrl.searchParams.set('timezone', 'auto');

      const archiveResponse = await fetch(archiveUrl.toString(), {
        signal: AbortSignal.timeout(12000),
      });

      if (!archiveResponse.ok) {
        res.status(502).json({
          error: `Historical weather archive service returned HTTP ${archiveResponse.status}. You can still enter rainfall manually.`,
        });
        return;
      }

      const archiveData = (await archiveResponse.json()) as ArchiveDailyResponse;
      const times = archiveData.daily?.time ?? [];
      const precip = archiveData.daily?.precipitation_sum ?? [];

      if (times.length === 0 || precip.length === 0) {
        res.status(502).json({
          error: 'Historical precipitation records were unavailable for this location and year.',
        });
        return;
      }

      const monthlySums = new Array<number>(12).fill(0);
      const monthlyRainyDays = new Array<number>(12).fill(0);
      let annualTotalMm = 0;
      let peakDailyMm = 0;
      let peakDailyDate = times[0];
      let totalRainyDays = 0;
      let validDaysCount = 0;

      for (let i = 0; i < times.length; i += 1) {
        const value = precip[i];
        if (typeof value !== 'number' || !Number.isFinite(value)) {
          continue;
        }
        validDaysCount += 1;
        annualTotalMm += value;

        const monthPart = Number.parseInt(times[i].slice(5, 7), 10) - 1;
        if (monthPart >= 0 && monthPart < 12) {
          monthlySums[monthPart] += value;
          if (value >= 2.5) {
            monthlyRainyDays[monthPart] += 1;
          }
        }

        if (value >= 2.5) {
          totalRainyDays += 1;
        }

        if (value > peakDailyMm) {
          peakDailyMm = value;
          peakDailyDate = times[i];
        }
      }

      const monthlyBreakdown = MONTH_NAMES.map((month, idx) => ({
        month,
        rainfallMm: roundTo(monthlySums[idx], 1),
        rainyDays: monthlyRainyDays[idx],
      }));

      res.json({
        city: selected.name,
        admin1: selected.admin1 ?? '',
        country: selected.country ?? '',
        countryCode: selected.country_code ?? '',
        latitude: roundTo(selected.latitude, 4),
        longitude: roundTo(selected.longitude, 4),
        elevationM: archiveData.elevation ?? selected.elevation ?? null,
        year,
        reportingPeriod: `${year}-01-01 to ${year}-12-31`,
        annualTotalMm: roundTo(annualTotalMm, 1),
        peakDailyMm: roundTo(peakDailyMm, 1),
        peakDailyDate,
        totalRainyDays,
        validDaysCount,
        totalDaysInPeriod: times.length,
        monthlyBreakdown,
        dataSource: 'Open-Meteo Historical Weather API (ERA5-Land / IFS Reanalysis)',
        alternatives: results.slice(0, 4).map((item) => ({
          name: item.name,
          admin1: item.admin1 ?? '',
          country: item.country ?? '',
        })),
      });
    } catch (error) {
      const message = error instanceof Error && error.name === 'TimeoutError'
        ? 'The rainfall lookup service timed out. Please try again or enter rainfall manually.'
        : 'Unable to reach the historical rainfall data service. Please check connectivity or enter rainfall manually.';
      res.status(502).json({ error: message });
    }
  });

  // Server-side verification endpoint for rainwater harvesting formula V = A * R * C
  app.post('/api/calculate', (req, res) => {
    const body = req.body as Record<string, unknown>;
    const length = Number(body.length);
    const width = Number(body.width);
    const dimensionUnit = body.dimensionUnit === 'feet' ? 'feet' : 'metres';
    const rainfall = Number(body.rainfall);
    const rainfallUnit = body.rainfallUnit === 'centimetres' ? 'centimetres' : 'millimetres';
    const coefficient = Number(body.runoffCoefficient);

    if (!Number.isFinite(length) || length <= 0 || !Number.isFinite(width) || width <= 0) {
      res.status(400).json({ error: 'Roof length and width must be positive numbers.' });
      return;
    }
    if (!Number.isFinite(rainfall) || rainfall <= 0) {
      res.status(400).json({ error: 'Rainfall amount must be greater than zero.' });
      return;
    }
    if (!Number.isFinite(coefficient) || coefficient <= 0 || coefficient > 1) {
      res.status(400).json({ error: 'Runoff coefficient must be between 0.01 and 1.00.' });
      return;
    }

    const lengthM = dimensionUnit === 'feet' ? length * 0.3048 : length;
    const widthM = dimensionUnit === 'feet' ? width * 0.3048 : width;
    const areaSqM = lengthM * widthM;
    const rainfallMm = rainfallUnit === 'centimetres' ? rainfall * 10 : rainfall;
    const volumeLitres = areaSqM * rainfallMm * coefficient;

    res.json({
      lengthMetres: roundTo(lengthM, 4),
      widthMetres: roundTo(widthM, 4),
      roofAreaSqM: roundTo(areaSqM, 2),
      rainfallMm: roundTo(rainfallMm, 2),
      runoffCoefficient: roundTo(coefficient, 3),
      volumeLitres: roundTo(volumeLitres, 2),
      volumeKilolitres: roundTo(volumeLitres / 1000, 3),
      volumeCubicMetres: roundTo(volumeLitres / 1000, 3),
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
