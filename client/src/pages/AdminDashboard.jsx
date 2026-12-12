
import { useCallback, useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

function money(value) {
  return `K${Number(value || 0).toFixed(2)}`;
}

function date(value) {
  return value ? new Date(value).toLocaleDateString() : "—";
}

function Status({ value }) {
  return (
    <span className={`status-pill ${String(value).toLowerCase()}`}>
      {value}
    </span>
  );
}

export default function AdminDashboard() {
  const [books, setBooks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  const token = localStorage.getItem("access_token");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [bookResponse, borrowResponse, bookingResponse] =
        await Promise.all([
          fetch(`${API_URL}/books?limit=100`, { headers }),
          fetch(`${API_URL}/borrow-requests`, { headers }),
          fetch(`${API_URL}/bookings`, { headers }),
        ]);

      const [bookResult, borrowResult, bookingResult] =
        await Promise.all([
          bookResponse.json(),
          borrowResponse.json(),
          bookingResponse.json(),
        ]);

      if (!bookResponse.ok) {
        throw new Error(bookResult.message || "Unable to load catalogue.");
      }
      if (!borrowResponse.ok) {
        throw new Error(borrowResult.message || "Unable to load borrowing requests. Ensure your account is a librarian.");
      }
      if (!bookingResponse.ok) {
        throw new Error(bookingResult.message || "Unable to load bookings.");
      }

      setBooks(Array.isArray(bookResult) ? bookResult : bookResult.data || []);
      setRequests(Array.isArray(borrowResult) ? borrowResult : []);
      setBookings(Array.isArray(bookingResult) ? bookingResult : []);
    } catch (err) {
      setError(err.message || "Could not load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
  let cancelled = false;

  async function initialLoad() {
    await Promise.resolve();

    if (!cancelled) {
      await load();
    }
  }

  initialLoad();

  return () => {
    cancelled = true;
  };
}, [load]);

  async function changeBorrowStatus(id, status) {
    const key = `borrow-${id}`;
    setBusy(key);
    setNotice("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/borrow-requests/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Status update failed.");

      setNotice(`Borrowing request #${id} updated to ${status}.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function changeBookingStatus(id, status) {
    const key = `booking-${id}`;
    setBusy(key);
    setNotice("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/bookings/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Booking update failed.");

      setNotice(`Booking #${id} updated to ${status}.`);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  const totalCopies = books.reduce((sum, book) => sum + Number(book.totalCopies || 0), 0);
  const availableCopies = books.reduce((sum, book) => sum + Number(book.availableCopies || 0), 0);
  const pendingRequests = requests.filter((r) => r.status === "PENDING").length;
  const activeLoans = requests.filter((r) => ["APPROVED", "BORROWED"].includes(r.status)).length;
  const overdueLoans = requests.filter((r) => r.status === "BORROWED" && r.dueDate && new Date(r.dueDate) < new Date()).length;
  const fines = requests.reduce((sum, r) => sum + Number(r.fineAmount || 0), 0);
  const pendingBookings = bookings.filter((b) => b.status === "PENDING").length;

  if (loading) {
    return <main className="page-container"><p className="status-message">Preparing your operations overview…</p></main>;
  }

  return (
    <main className="page-container dashboard">
      <div className="dashboard-title">
        <div>
          <p className="eyebrow">ATRIUMLIB / ADMINISTRATION</p>
          <h1>Operations overview</h1>
          <p>Manage circulation, inventory and study spaces.</p>
        </div>
        <button className="button button-secondary" onClick={load}>↻ Refresh data</button>
      </div>

      {error && <div className="form-error">{error}</div>}
      {notice && <div className="form-success">{notice}</div>}

      <section className="stat-grid">
        <article className="stat-card"><small>Catalogue titles</small><strong>{books.length}</strong></article>
        <article className="stat-card"><small>Copies available</small><strong>{availableCopies}<small> / {totalCopies}</small></strong></article>
        <article className="stat-card"><small>Pending requests</small><strong>{pendingRequests}</strong></article>
        <article className="stat-card"><small>Active loans</small><strong>{activeLoans}</strong></article>
        <article className="stat-card"><small>Overdue loans</small><strong>{overdueLoans}</strong></article>
        <article className="stat-card"><small>Recorded fines</small><strong>{money(fines)}</strong></article>
        <article className="stat-card"><small>Pending bookings</small><strong>{pendingBookings}</strong></article>
        <article className="stat-card"><small>Total bookings</small><strong>{bookings.length}</strong></article>
      </section>

      <section className="dashboard-section">
        <h2>Circulation queue</h2>
        <p>Review requests and process the borrowing lifecycle.</p>
        {requests.length === 0 ? <p>No borrowing requests yet.</p> : (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Patron</th><th>Book</th><th>Requested</th><th>Due</th><th>Status</th><th>Fine</th><th>Actions</th></tr></thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td>{r.user?.name || r.user?.email || `User ${r.userId}`}</td>
                    <td>{r.book?.title || `Book ${r.bookId}`}</td>
                    <td>{date(r.requestedAt)}</td>
                    <td>{date(r.dueDate)}</td>
                    <td><Status value={r.status}/></td>
                    <td>{money(r.fineAmount)}</td>
                    <td>
                      {r.status === "PENDING" && <>
                        <button className="button" disabled={!!busy} onClick={() => changeBorrowStatus(r.id, "APPROVED")}>Approve</button>
                        <button className="button button-danger" disabled={!!busy} onClick={() => changeBorrowStatus(r.id, "REJECTED")}>Reject</button>
                      </>}
                      {r.status === "APPROVED" && <button className="button" disabled={!!busy} onClick={() => changeBorrowStatus(r.id, "BORROWED")}>Check out</button>}
                      {r.status === "BORROWED" && <button className="button" disabled={!!busy} onClick={() => changeBorrowStatus(r.id, "RETURNED")}>Process return</button>}
                      {["REJECTED", "RETURNED"].includes(r.status) && "Complete"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <h2>Study-space bookings</h2>
        <p>Confirm pending reservations or cancel bookings.</p>
        {bookings.length === 0 ? <p>No bookings yet.</p> : (
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Patron</th><th>Space</th><th>Date</th><th>Time</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td>{b.user?.name || b.user?.email || `User ${b.userId}`}</td>
                    <td>{b.space?.name || `Space ${b.spaceId}`}</td>
                    <td>{date(b.date)}</td>
                    <td>{new Date(b.startTime).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})} – {new Date(b.endTime).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}</td>
                    <td><Status value={b.status}/></td>
                    <td>
                      {b.status === "PENDING" && <>
                        <button className="button" disabled={!!busy} onClick={() => changeBookingStatus(b.id, "CONFIRMED")}>Confirm</button>
                        <button className="button button-danger" disabled={!!busy} onClick={() => changeBookingStatus(b.id, "CANCELLED")}>Cancel</button>
                      </>}
                      {b.status === "CONFIRMED" && <button className="button button-danger" disabled={!!busy} onClick={() => changeBookingStatus(b.id, "CANCELLED")}>Cancel</button>}
                      {b.status === "CANCELLED" && "Cancelled"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
