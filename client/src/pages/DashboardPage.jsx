import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { applicationsApi } from '../api/applications.js';
import StatsCards from '../components/StatsCards.jsx';
import ApplicationFilters from '../components/ApplicationFilters.jsx';
import ApplicationList from '../components/ApplicationList.jsx';
import Spinner from '../components/Spinner.jsx';
import Alert from '../components/Alert.jsx';
import { getErrorMessage } from '../utils/getErrorMessage.js';

const EMPTY_STATS = { total: 0, byStatus: { Applied: 0, Interview: 0, Offer: 0, Rejected: 0 } };

export default function DashboardPage() {
  const [filters, setFilters] = useState({ search: '', status: '', sort: '-appliedDate' });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  // Wait until the user stops typing for 300ms before searching,
  // instead of calling the API on every key press.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search.trim()), 300);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const loadData = useCallback(async () => {
    setError('');
    try {
      const params = { sort: filters.sort };
      if (filters.status) params.status = filters.status;
      if (debouncedSearch) params.search = debouncedSearch;
      const [list, statsData] = await Promise.all([applicationsApi.list(params), applicationsApi.stats()]);
      setApplications(list);
      setStats(statsData);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters.status, filters.sort, debouncedSearch]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateFilters = (changes) => setFilters((prev) => ({ ...prev, ...changes }));

  async function handleDelete(app) {
    if (!window.confirm(`Delete your application to ${app.company}?`)) return;
    setDeletingId(app._id);
    try {
      await applicationsApi.remove(app._id);
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Your applications</h1>
          <p className="muted">Track every job you've applied to and where it stands.</p>
        </div>
        <Link to="/applications/new" className="btn btn-primary">
          + Add application
        </Link>
      </div>

      <StatsCards stats={stats} activeStatus={filters.status} onSelect={(status) => updateFilters({ status })} />
      <ApplicationFilters {...filters} onChange={updateFilters} />
      <Alert message={error} />

      {loading ? (
        <Spinner label="Loading applications…" />
      ) : (
        <ApplicationList applications={applications} onDelete={handleDelete} deletingId={deletingId} />
      )}
    </main>
  );
}
