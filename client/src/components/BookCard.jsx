
import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";

export default function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();

  const isInReadingList = books.some(
    (item) => item.id === book.id
  );

  function handleReadingListToggle() {
    if (isInReadingList) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  }

  return (
    <article className="book-card">
      <div className="book-card-content">
        <h2>{book.title}</h2>

        <p className="book-author">
          By {book.author}
        </p>

        {book.genre && (
          <p className="book-genre">
            Genre: {book.genre.name}
          </p>
        )}

        <p className="book-availability">
          {book.available
            ? "Available"
            : "Currently unavailable"}
        </p>
      </div>

      <div className="book-card-actions">
        <Link
          to={`/books/${book.id}`}
          className="button"
        >
          View Details
        </Link>

        <button
          type="button"
          className="button button-secondary"
          onClick={handleReadingListToggle}
        >
          {isInReadingList
            ? "Remove from Reading List"
            : "Add to Reading List"}
        </button>
      </div>
    </article>
  );
}
