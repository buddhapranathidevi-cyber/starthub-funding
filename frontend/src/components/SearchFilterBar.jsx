import React from 'react';

const SearchFilterBar = ({ query, onQueryChange, onSubmit, placeholder, filters }) => (
  <form onSubmit={onSubmit} className="flex flex-col md:flex-row gap-3">
    <input
      value={query}
      onChange={(e) => onQueryChange(e.target.value)}
      placeholder={placeholder}
      className="flex-1 bg-surface card-hairline rounded-card px-4 py-3 text-paper placeholder:text-muted focus:border-gold outline-none"
    />
    {filters}
    <button
      type="submit"
      className="px-6 py-3 rounded-card bg-gold text-ink font-medium hover:bg-gold2 transition-colors"
    >
      Search
    </button>
  </form>
);

export default SearchFilterBar;
