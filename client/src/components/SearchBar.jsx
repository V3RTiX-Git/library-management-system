import { useEffect, useState } from 'react';

function SearchBar({ onSearch }) {
  const [value, setValue] = useState('');

  useEffect(() => {
    const timeout = setTimeout(() => {
      onSearch(value.trim());
    }, 400);

    return () => clearTimeout(timeout);
  }, [value, onSearch]);

  return (
    <input
      className="search-input"
      type="search"
      placeholder="Search by book title or author..."
      value={value}
      onChange={(event) => setValue(event.target.value)}
      aria-label="Search books by title or author"
    />
  );
}

export default SearchBar;