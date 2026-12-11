
import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";

export default function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();

  return (
    <main className="page-container">
      <div className="page-heading">
        <div>
          <h1>My Reading List</h1>
          <p>{books.length} saved book(s)</p>
        </div>

        {books.length > 0 && (
          <button
            type="button"
            className="button button-secondary"
            onClick={clearList}
          >
            Clear List
          </button>
        )}
      </div>

      {books.length === 0 ? (
        <div className="empty-state">
          <h2>Your reading list is empty</h2>
          <p>Browse the catalog and add books you want to read.</p>
          <Link to="/" className="button">
            Browse Books
          </Link>
        </div>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <article className="book-card" key={book.id}>
              <h2>{book.title}</h2>
              <p>By {book.author}</p>

              {book.genre?.name && (
                <p>Genre: {book.genre.name}</p>
              )}

              <div className="book-card-actions">
                <Link to={`/books/${book.id}`}>
                  View Details
                </Link>

                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => removeBook(book.id)}
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
