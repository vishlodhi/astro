import { useState } from 'react';
import { reportApi } from '../services/api';

export default function BirthDetailsForm({ onReportGenerated }) {
  const [form, setForm] = useState({
    fullName: '',
    dateOfBirth: '',
    timeOfBirth: '',
    placeOfBirth: '',
  });

  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [showRequestDemo, setShowRequestDemo] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
    setApiError(null);
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter a full name (at least 2 characters).';
    }

    if (!form.dateOfBirth) {
      nextErrors.dateOfBirth = 'Date of Birth is required.';
    } else if (new Date(form.dateOfBirth) > new Date()) {
      nextErrors.dateOfBirth = 'Date of Birth cannot be in the future.';
    }

    if (!form.timeOfBirth) {
      nextErrors.timeOfBirth = 'Time of Birth is required.';
    }

    if (!form.placeOfBirth.trim() || form.placeOfBirth.trim().length < 2) {
      nextErrors.placeOfBirth = 'Place of Birth is required (e.g., Mumbai, India).';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitReportRequest = async (useSample = false) => {
    if (!validate()) return;

    setSubmitting(true);
    setApiError(null);

    try {
      const payload = {
        fullName: form.fullName.trim(),
        dateOfBirth: form.dateOfBirth,
        timeOfBirth: form.timeOfBirth,
        placeOfBirth: form.placeOfBirth.trim(),
        useSample,
      };

      const res = await reportApi.generate(payload);
      onReportGenerated(res.data.report);
    } catch (error) {
      const data = error.response?.data;
      setApiError({
        message: data?.message || 'Unable to generate astrology report. Please try again.',
        errorCode: data?.errorCode || 'REQUEST_FAILED',
        apiRequestDemonstrated: data?.apiRequestDemonstrated || null,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitReportRequest(false);
  };

  return (
    <div className="card">
      <h2 className="card-title">Generate Astrology Report</h2>
      <p className="card-subtitle">Enter your birth details below to get your astrology report.</p>

      {apiError && (
        <div className="alert alert-error">
          <div>
            <strong>Error:</strong> {apiError.message}
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={submitting}
              onClick={() => submitReportRequest(true)}
            >
              Preview Sample Report
            </button>

            {apiError.apiRequestDemonstrated && (
              <button
                type="button"
                className="toggle-btn"
                onClick={() => setShowRequestDemo((prev) => !prev)}
              >
                {showRequestDemo ? 'Hide API Request' : 'View API Request'}
              </button>
            )}
          </div>

          {showRequestDemo && apiError.apiRequestDemonstrated && (
            <pre className="code-block">
              {JSON.stringify(apiError.apiRequestDemonstrated, null, 2)}
            </pre>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-grid" noValidate>
        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="e.g., Aarav Sharma"
              value={form.fullName}
              onChange={handleChange}
            />
            {errors.fullName && <span className="field-error">{errors.fullName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="placeOfBirth">Place of Birth</label>
            <input
              id="placeOfBirth"
              name="placeOfBirth"
              type="text"
              placeholder="e.g., Mumbai, India"
              value={form.placeOfBirth}
              onChange={handleChange}
            />
            {errors.placeOfBirth && <span className="field-error">{errors.placeOfBirth}</span>}
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="dateOfBirth">Date of Birth</label>
            <input
              id="dateOfBirth"
              name="dateOfBirth"
              type="date"
              value={form.dateOfBirth}
              onChange={handleChange}
            />
            {errors.dateOfBirth && <span className="field-error">{errors.dateOfBirth}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="timeOfBirth">Time of Birth</label>
            <input
              id="timeOfBirth"
              name="timeOfBirth"
              type="time"
              value={form.timeOfBirth}
              onChange={handleChange}
            />
            {errors.timeOfBirth && <span className="field-error">{errors.timeOfBirth}</span>}
          </div>
        </div>

        <div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Generating Report...' : 'Generate Report'}
          </button>
        </div>
      </form>
    </div>
  );
}
