import { STATUSES } from '../constants.js';

export default function ApplicationFilters({ search, status, sort, onChange }) {
  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search company or role…"
        value={search}
        onChange={(e) => onChange({ search: e.target.value })}
        aria-label="Search company or role"
      />
      <select value={status} onChange={(e) => onChange({ status: e.target.value })} aria-label="Filter by status">
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <select value={sort} onChange={(e) => onChange({ sort: e.target.value })} aria-label="Sort by">
        <option value="-appliedDate">Newest first</option>
        <option value="appliedDate">Oldest first</option>
        <option value="company">Company A–Z</option>
        <option value="-company">Company Z–A</option>
      </select>
    </div>
  );
}
