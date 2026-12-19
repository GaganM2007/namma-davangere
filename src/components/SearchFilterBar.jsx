import { Search } from 'lucide-react';
import { CATEGORIES, DAVANGERE_AREAS } from '../lib/translations';
import { getCategoryAccent } from '../lib/helpers';

export default function SearchFilterBar({
  t,
  search,
  onSearchChange,
  category,
  onCategoryChange,
  area,
  onAreaChange,
  feeFilter,
  onFeeFilterChange,
  timeFilter,
  onTimeFilterChange,
  categoryCounts,
}) {
  return (
    <section className="controls-panel" aria-label="Search and Filter Events">
      <div className="search-row">
        <div className="search-input-wrap">
          <Search size={18} />
          <input
            type="search"
            className="search-input"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
          />
        </div>

        <select
          className="filter-select"
          value={area}
          onChange={(e) => onAreaChange(e.target.value)}
          aria-label={t.filterArea}
        >
          {DAVANGERE_AREAS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={feeFilter}
          onChange={(e) => onFeeFilterChange(e.target.value)}
          aria-label={t.filterFee}
        >
          <option value="all">{t.feeAll}</option>
          <option value="free">{t.feeFree}</option>
          <option value="paid">{t.feePaid}</option>
        </select>

        <select
          className="filter-select"
          value={timeFilter}
          onChange={(e) => onTimeFilterChange(e.target.value)}
          aria-label={t.filterTime}
        >
          <option value="all">{t.timeAll}</option>
          <option value="today">{t.timeToday}</option>
          <option value="week">{t.timeWeek}</option>
          <option value="upcoming">{t.timeUpcoming}</option>
        </select>
      </div>

      <div className="category-tabs" role="tablist" aria-label="Categories">
        {CATEGORIES.map((cat) => {
          const isActive = category === cat;
          const label = cat === 'All' ? t.allCategories : t[cat] || cat;
          const emoji = cat === 'All' ? '✨' : getCategoryAccent(cat).emoji;
          const count = categoryCounts[cat] ?? 0;

          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`cat-tab ${isActive ? 'active' : ''}`}
              onClick={() => onCategoryChange(cat)}
            >
              <span>{emoji}</span>
              <span>{label}</span>
              <span
                style={{
                  opacity: isActive ? 0.9 : 0.65,
                  fontSize: '0.78rem',
                }}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
