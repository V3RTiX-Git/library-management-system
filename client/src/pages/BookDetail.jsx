import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

function BookDetail() {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('Book not found.');
          }

          throw new Error('Unable to load book details.');
        }

        const data = await response.json();
        setBook(data);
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

    fetchBook();

    return () => controller.abort();
  }, [id]);

  if (loading) return <p className="status-message">Loading book...</p>;
  if (error) return <p className="error-message">{error}</p>;
  if (!book) return null;

  return (
    <article className="book-detail">
      <Link to="/" className="back-link">
        ← Back to catalog
      </Link>

      <div className="detail-layout">
        <div className="detail-cover">📚</div>

        <div className="detail-info">
          <p className="eyebrow">LIBRARY CATALOG</p>
          <h1>{book.title}</h1>
          <h2>By {book.author}</h2>

          <div className="detail-meta">
            <p>
              <strong>Genre:</strong> {book.genre?.name || 'Uncategorized'}
            </p>

            <p>
              <strong>ISBN:</strong> {book.isbn}
            </p>

            <p>
              <strong>Published:</strong> {book.publishedYear || 'Not specified'}
            </p>

            <p>
              <strong>Total copies:</strong> {book.totalCopies}
            </p>

            <p>
              <strong>Available copies:</strong> {book.availableCopies}
            </p>
          </div>

          <p className="availability">
            {book.availableCopies > 0
              ? 'Available in the library'
              : 'Currently unavailable'}
          </p>
        </div>
      </div>
    </article>
  );
}

export default BookDetail;