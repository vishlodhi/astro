import Report from '../models/Report.js';
import {
  AstrologyApiError,
  buildPlanetsPayload,
  buildSamplePlanets,
  extractSummary,
  fetchPlanetsReport,
  resolveLocation,
} from '../utils/astrologyService.js';

function validateBirthDetails({ fullName, dateOfBirth, timeOfBirth, placeOfBirth }) {
  if (!fullName || !dateOfBirth || !timeOfBirth || !placeOfBirth) {
    return 'Full Name, Date of Birth, Time of Birth, and Place of Birth are required.';
  }
  if (fullName.trim().length < 2) {
    return 'Full Name must be at least 2 characters.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) || Number.isNaN(new Date(dateOfBirth).getTime())) {
    return 'Please provide a valid Date of Birth.';
  }
  if (new Date(dateOfBirth) > new Date()) {
    return 'Date of Birth cannot be in the future.';
  }
  if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(timeOfBirth)) {
    return 'Time of Birth must be in 24-hour HH:MM format.';
  }
  if (placeOfBirth.trim().length < 2) {
    return 'Please enter a valid Place of Birth.';
  }
  return null;
}

// POST /api/reports/generate
export async function generateReport(req, res, next) {
  try {
    const { fullName, dateOfBirth, timeOfBirth, placeOfBirth, useSample = false } = req.body;

    const validationError = validateBirthDetails({ fullName, dateOfBirth, timeOfBirth, placeOfBirth });
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const apiKey = (process.env.FREE_ASTROLOGY_API_KEY || '').trim();
    const locationDetails = await resolveLocation(placeOfBirth, apiKey);

    const apiPayload = buildPlanetsPayload({
      dateOfBirth,
      timeOfBirth,
      latitude: locationDetails.latitude,
      longitude: locationDetails.longitude,
      timezone: locationDetails.timezone,
    });

    const planets = useSample
      ? buildSamplePlanets(apiPayload)
      : await fetchPlanetsReport(apiPayload, apiKey);

    const report = await Report.create({
      user: req.user._id,
      fullName: fullName.trim(),
      dateOfBirth,
      timeOfBirth,
      placeOfBirth: placeOfBirth.trim(),
      locationDetails,
      summary: extractSummary(planets),
      planets,
      isDemo: Boolean(useSample),
    });

    res.status(201).json({ message: 'Report generated successfully.', report });
  } catch (error) {
    if (error instanceof AstrologyApiError) {
      return res.status(error.statusCode).json({
        message: error.message,
        errorCode: error.errorCode,
        apiRequestDemonstrated: error.apiRequestDemonstrated,
      });
    }
    next(error);
  }
}

// GET /api/reports
export async function getMyReports(req, res, next) {
  try {
    const reports = await Report.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ reports });
  } catch (error) {
    next(error);
  }
}

// GET /api/reports/:id
export async function getReportById(req, res, next) {
  try {
    const report = await Report.findOne({ _id: req.params.id, user: req.user._id });
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }
    res.json({ report });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }
    next(error);
  }
}

// DELETE /api/reports/:id
export async function deleteReport(req, res, next) {
  try {
    const deleted = await Report.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Report not found.' });
    }
    res.json({ message: 'Report deleted successfully.' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid report ID.' });
    }
    next(error);
  }
}
