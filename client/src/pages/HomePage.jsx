import { useCallback, useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid';
import SearchBar from '../components/SearchBar';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function HomePage() {
  const [genres, setGenres] = useState([]);
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  useEffect(() => {
    async function fetchGenres() {
      try {
        const response = await fetch(`${API_URL}/genres`);

        if (!response.ok) {
          throw new Error('Failed to load genres');
        }

        const data = await response.json();
        setGenres(Array.isArray(data) ? data : data.data ?? []);
      } catch (error) {
        console.error(error);
      }
    }

    fetchGenres();
  }, []);

  return (
    <div className="catalog-page">
      <section className="catalog-hero">
        <p className="eyebrow">YOUR NEXT READ AWAITS</p>
        <h1>Explore the Library</h1>
        <p>Discover books, explore genres, and find your next favourite.</p>

        <SearchBar onSearch={handleSearch} />
      </section>

      <section className="catalog-controls">
        <div>
          <h2>Book Catalog</h2>
          <p>Browse our collection.</p>
        </div>

        <select
          value={genreId}
          onChange={(event) => setGenreId(event.target.value)}
          aria-label="Filter books by genre"
        >
          <option value="">All Genres</option>

          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </section>

      <BookGrid genreId={genreId} search={search} />
    </div>
  );
}

export default HomePage;