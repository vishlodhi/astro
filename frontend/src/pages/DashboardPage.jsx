import { useEffect, useState } from 'react';
import BirthDetailsForm from '../components/BirthDetailsForm';
import ReportDisplay from '../components/ReportDisplay';
import { reportApi } from '../services/api';

export default function DashboardPage() {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState('');

  useEffect(() => {
    async function loadReports() {
      try {
        const res = await reportApi.getAll();
        const list = res.data.reports || [];
        setReports(list);
        if (list.length > 0) {
          const fullRes = await reportApi.getById(list[0]._id);
          setSelectedReport(fullRes.data.report);
        }
      } catch {
        setHistoryError('Could not load your saved reports.');
      } finally {
        setLoadingHistory(false);
      }
    }

    loadReports();
  }, []);

  const handleReportGenerated = (newReport) => {
    setSelectedReport(newReport);
    setReports((prev) => [newReport, ...prev.filter((r) => r._id !== newReport._id)]);
  };

  const handleSelectReport = async (reportId) => {
    try {
      const res = await reportApi.getById(reportId);
      setSelectedReport(res.data.report);
    } catch {
      setHistoryError('Failed to load report details.');
    }
  };

  const handleDeleteReport = async (e, reportId) => {
    e.stopPropagation();
    try {
      await reportApi.remove(reportId);
      setReports((prev) => prev.filter((item) => item._id !== reportId));
      if (selectedReport?._id === reportId) {
        setSelectedReport(null);
      }
    } catch {
      setHistoryError('Failed to delete report.');
    }
  };

  return (
    <main className="container">
      <div className="home-stack">
        <BirthDetailsForm onReportGenerated={handleReportGenerated} />

        <ReportDisplay report={selectedReport} />

        <div className="card">
          <h3 className="card-title">Saved Reports ({reports.length})</h3>
          <p className="card-subtitle">Click any saved report below to view it.</p>

          {historyError && <div className="alert alert-error">{historyError}</div>}

          {loadingHistory ? (
            <p className="helper-text">Loading saved reports...</p>
          ) : reports.length === 0 ? (
            <p className="helper-text">No reports saved yet. Fill the form above to generate one.</p>
          ) : (
            <div className="history-list">
              {reports.map((item) => (
                <div
                  key={item._id}
                  className={`history-item ${selectedReport?._id === item._id ? 'active' : ''}`}
                  onClick={() => handleSelectReport(item._id)}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.fullName}</div>
                    <div className="history-meta">
                      {item.dateOfBirth} at {item.timeOfBirth} • {item.placeOfBirth} • Asc:{' '}
                      {item.summary?.ascendant}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-danger-ghost"
                    onClick={(e) => handleDeleteReport(e, item._id)}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
