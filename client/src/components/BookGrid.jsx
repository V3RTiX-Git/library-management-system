import { useEffect, useState } from 'react';
import BookCard from './BookCard';

const API_URL = import.meta.env.VITE_API_URL;

function BookGrid({ genreId, search }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams();

        if (genreId) params.set('genreId', genreId);
        if (search) params.set('search', search);

        const response = await fetch(
          `${API_URL}/books?${params.toString()}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Unable to load books. Please try again.');
        }

        const result = await response.json();

        // Supports the Week 2 paginated response and a plain array.
        setBooks(Array.isArray(result) ? result : result.data ?? []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();

    return () => controller.abort();
  }, [genreId, search]);

  if (loading) {
    return <p className="status-message">Loading books...</p>;
  }

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (books.length === 0) {
    return (
      <p className="status-message">
        No books found. Try another search or genre.
      </p>
    );
  }

  return (
    <section className="book-grid">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </section>
  );
}

export default BookGrid;