import { useEffect, useRef } from "react";
import styles from "./FilterPanel.module.css";
import { formatINR } from "../utils/helpers";

// Child component: filter state lives in parent (state lifting)
const FilterPanel = ({ filters, onChange, onReset, types }) => {
  const searchRef = useRef();

  // useRef: focus the search box when the page opens
  useEffect(() => {
    searchRef.current.focus();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    onChange(name, type === "checkbox" ? checked : value);
  };

  return (
    <section className={styles.bar} aria-label="Filter stays">
      <div className={styles.fields}>
        <div className={`${styles.field} ${styles.search}`}>
          <label htmlFor="search" className="field-label">Search</label>
          <input
            id="search"
            ref={searchRef}
            name="search"
            autoComplete="off"
            className={`field-input ${styles.round}`}
            placeholder="Stay name or area, e.g. Chinnakanal"
            value={filters.search}
            onChange={handleChange}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="type" className="field-label">Type</label>
          <select id="type" name="type" className={`field-input ${styles.round}`} value={filters.type} onChange={handleChange}>
            <option value="All">All</option>
            {types.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className={`${styles.field} ${styles.guests}`}>
          <label htmlFor="guests" className="field-label">Guests</label>
          <input
            id="guests"
            type="number"
            min="1"
            max="10"
            name="guests"
            className={`field-input ${styles.round}`}
            value={filters.guests}
            onChange={handleChange}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="sort" className="field-label">Sort by</label>
          <select id="sort" name="sort" className={`field-input ${styles.round}`} value={filters.sort} onChange={handleChange}>
            <option value="">Default</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="priceHigh">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        <div className={`${styles.field} ${styles.price}`}>
          <label htmlFor="maxPrice" className="field-label">Max price: {formatINR(filters.maxPrice)}</label>
          <input
            id="maxPrice"
            type="range"
            name="maxPrice"
            className={styles.range}
            min="1000"
            max="15000"
            step="500"
            value={filters.maxPrice}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className={styles.footer}>
        <div className="check-row">
          <input
            id="wishlistOnly"
            type="checkbox"
            name="wishlistOnly"
            className="check-input"
            checked={filters.wishlistOnly}
            onChange={handleChange}
          />
          <label htmlFor="wishlistOnly" className="check-label">Show saved stays only</label>
        </div>
        <button type="button" className="text-btn" onClick={onReset}>Reset filters</button>
      </div>
    </section>
  );
};

export default FilterPanel;
