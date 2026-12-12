import { STATUSES } from '../constants.js';

/** Total + one card per status. Clicking a card filters the list by that status. */
export default function StatsCards({ stats, activeStatus, onSelect }) {
  const cards = [{ key: '', label: 'Total', count: stats.total }].concat(
    STATUSES.map((s) => ({ key: s, label: s, count: stats.byStatus[s] }))
  );

  return (
    <div className="stats">
      {cards.map((card) => (
        <button
          key={card.label}
          type="button"
          className={`stat-card stat-${card.label.toLowerCase()} ${activeStatus === card.key ? 'active' : ''}`}
          onClick={() => onSelect(card.key)}
          aria-pressed={activeStatus === card.key}
        >
          <span className="stat-count">{card.count}</span>
          <span className="stat-label">{card.label}</span>
        </button>
      ))}
    </div>
  );
}
