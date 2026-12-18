const SIGN_TRAITS = {
  Aries: 'Bold, energetic, and action-oriented.',
  Taurus: 'Grounded, patient, and reliable.',
  Gemini: 'Curious, communicative, and adaptable.',
  Cancer: 'Intuitive, caring, and emotionally aware.',
  Leo: 'Confident, warm-hearted, and expressive.',
  Virgo: 'Practical, thoughtful, and detail-focused.',
  Libra: 'Balanced, diplomatic, and harmony-seeking.',
  Scorpio: 'Focused, resilient, and deeply perceptive.',
  Sagittarius: 'Optimistic, curious, and freedom-loving.',
  Capricorn: 'Disciplined, ambitious, and steady.',
  Aquarius: 'Independent, inventive, and forward-thinking.',
  Pisces: 'Imaginative, compassionate, and creative.',
};

export default function ReportDisplay({ report }) {
  if (!report) {
    return null;
  }

  const { fullName, dateOfBirth, timeOfBirth, placeOfBirth, locationDetails, summary, planets, isDemo } =
    report;

  return (
    <div className="card">
      <div className="report-header">
        <div>
          <h2 className="card-title">Astrology Report — {fullName}</h2>
          <p className="helper-text">
            Born on <strong>{dateOfBirth}</strong> at <strong>{timeOfBirth}</strong> in{' '}
            <strong>{locationDetails?.resolvedPlace || placeOfBirth}</strong>
          </p>
        </div>

        <span className={`badge ${isDemo ? 'badge-sample' : 'badge-live'}`}>
          {isDemo ? 'Sample Preview' : 'Live API Report'}
        </span>
      </div>

      {isDemo && (
        <div className="alert alert-warning">
          Showing sample preview data. Add <code>FREE_ASTROLOGY_API_KEY</code> in{' '}
          <code>backend/.env</code> for live FreeAstrologyAPI results.
        </div>
      )}

      {/* Key Highlights */}
      <div className="summary-grid">
        <div className="summary-box">
          <div className="summary-label">Ascendant</div>
          <div className="summary-value">{summary?.ascendant || 'Unknown'}</div>
        </div>
        <div className="summary-box">
          <div className="summary-label">Sun Sign</div>
          <div className="summary-value">{summary?.sunSign || 'Unknown'}</div>
        </div>
        <div className="summary-box">
          <div className="summary-label">Moon Sign</div>
          <div className="summary-value">{summary?.moonSign || 'Unknown'}</div>
        </div>
        <div className="summary-box">
          <div className="summary-label">Nakshatra</div>
          <div className="summary-value">{summary?.moonNakshatra || 'Unknown'}</div>
        </div>
      </div>

      {/* Simple Summary */}
      <div className="insights-box">
        <div>
          <strong>Ascendant ({summary?.ascendant}):</strong>{' '}
          {SIGN_TRAITS[summary?.ascendant] || 'Reflects your outward approach and personality.'}
        </div>
        <div>
          <strong>Sun Sign ({summary?.sunSign}):</strong>{' '}
          {SIGN_TRAITS[summary?.sunSign] || 'Reflects your core energy and life direction.'}
        </div>
        <div>
          <strong>Moon Sign ({summary?.moonSign}):</strong>{' '}
          {SIGN_TRAITS[summary?.moonSign] || 'Reflects your emotional nature and mindset.'}
        </div>
      </div>

      {/* Planetary Positions Table */}
      <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Planetary Positions</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Body</th>
              <th>Sign</th>
              <th>Degree</th>
              <th>Nakshatra</th>
              <th>House</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {planets?.map((planet) => (
              <tr key={planet.name}>
                <td>
                  <strong>{planet.name}</strong>
                </td>
                <td>{planet.sign}</td>
                <td>{planet.normDegree !== null ? `${planet.normDegree}°` : '-'}</td>
                <td>{planet.nakshatra !== '-' ? planet.nakshatra : '-'}</td>
                <td>{planet.house ?? '-'}</td>
                <td>
                  <span className={`badge ${planet.isRetro ? 'badge-retro' : 'badge-direct'}`}>
                    {planet.isRetro ? 'Retrograde' : 'Direct'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
