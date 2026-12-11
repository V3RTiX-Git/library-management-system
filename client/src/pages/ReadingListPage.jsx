
import { useState } from "react";
import { Link } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

export default function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();
  const [requestStates, setRequestStates] = useState({});

  async function handleBorrowRequest(bookId) {
    const token =
      localStorage.getItem("access_token") ||
      localStorage.getItem("token");

    if (!token) {
      setRequestStates((previous) => ({
        ...previous,
        [bookId]: {
          status: "error",
          message: "Please log in before requesting a book.",
        },
      }));
      return;
    }

    setRequestStates((previous) => ({
      ...previous,
      [bookId]: { status: "submitting", message: "" },
    }));

    try {
      const response = await fetch(`${API_URL}/borrow-requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ bookId: Number(bookId) }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message || "Could not submit borrowing request.";

        throw new Error(message);
      }

      setRequestStates((previous) => ({
        ...previous,
        [bookId]: {
          status: "success",
          message: "Request submitted. Awaiting librarian approval.",
        },
      }));
    } catch (error) {
      setRequestStates((previous) => ({
        ...previous,
        [bookId]: {
          status: "error",
          message: error.message,
        },
      }));
    }
  }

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
          {books.map((book) => {
            const request = requestStates[book.id];
            const submitting = request?.status === "submitting";
            const submitted = request?.status === "success";
            const available = Number(book.availableCopies ?? 0) > 0;

            return (
              <article className="book-card" key={book.id}>
                <h2>{book.title}</h2>
                <p>By {book.author}</p>

                {book.genre?.name && (
                  <p>Genre: {book.genre.name}</p>
                )}

                <p>
                  {available
                    ? `${book.availableCopies} ${Number(book.availableCopies) === 1 ? "copy" : "copies"} available`
                    : "Currently unavailable"}
                </p>

                <div className="book-card-actions">
                  <Link to={`/books/${book.id}`}>
                    View Details
                  </Link>

                  <button
                    type="button"
                    className="button"
                    disabled={submitting || submitted || !available}
                    onClick={() => handleBorrowRequest(book.id)}
                  >
                    {submitting
                      ? "Submitting..."
                      : submitted
                        ? "Request Submitted"
                        : available
                          ? "Request Borrowing"
                          : "Unavailable"}
                  </button>

                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => removeBook(book.id)}
                  >
                    Remove
                  </button>
                </div>

                {request?.message && (
                  <p
                    className={
                      request.status === "error"
                        ? "form-error"
                        : "form-success"
                    }
                  >
                    {request.message}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
