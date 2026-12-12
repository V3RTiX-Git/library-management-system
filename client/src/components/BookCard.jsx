import { Link } from "react-router-dom";
import { useReadingList } from "../context/useReadingList";

export default function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();

  const isInReadingList = books.some((item) => item.id === book.id);
  const available = Number(book.availableCopies ?? 0) > 0;

  function toggleReadingList() {
    isInReadingList ? removeBook(book.id) : addBook(book);
  }

  return (
    <article className="book-card">
      <div className="book-cover">
        <span aria-hidden="true">✦</span>
        <small>{book.genre?.name || "Library collection"}</small>
      </div>

      <div className="book-card-content">
        <p className="book-genre">{book.genre?.name || "General"}</p>
        <h3>{book.title}</h3>
        <p className="book-author">By {book.author}</p>

        <p className={available ? "availability" : "availability unavailable"}>
          <span className="availability-dot" />
          {available
            ? `${book.availableCopies} ${Number(book.availableCopies) === 1 ? "copy" : "copies"} available`
            : "Currently unavailable"}
        </p>

        <div className="book-card-actions">
          <Link to={`/books/${book.id}`} className="button">
            Explore book
          </Link>

          <button
            type="button"
            className="button button-secondary"
            onClick={toggleReadingList}
          >
            {isInReadingList ? "Saved ✓" : "＋ Save"}
          </button>
        </div>
      </div>
    </article>
  );
}