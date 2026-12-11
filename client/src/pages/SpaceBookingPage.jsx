
import { useEffect, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000";

function getToday() {
  const now = new Date();
  const localDate = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000,
  );

  return localDate.toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([]);
  const [spacesLoading, setSpacesLoading] = useState(true);
  const [spacesError, setSpacesError] = useState("");

  const [form, setForm] = useState({
    spaceId: "",
    date: "",
    startTime: "",
    endTime: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadSpaces() {
      try {
        const response = await fetch(`${API_URL}/spaces`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Could not load library spaces.");
        }

        setSpaces(data);
      } catch (err) {
        setSpacesError(err.message);
      } finally {
        setSpacesLoading(false);
      }
    }

    loadSpaces();
  }, []);

  function handleChange(event) {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));

    setMessage("");
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const token =
      localStorage.getItem("access_token") ||
      localStorage.getItem("token");

    if (!token) {
      setError("Please log in before booking a library space.");
      return;
    }

    if (form.startTime >= form.endTime) {
      setError("End time must be later than start time.");
      return;
    }

    if (form.date < getToday()) {
      setError("Please select today or a future date.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          spaceId: Number(form.spaceId),
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const errorMessage = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message || "Unable to submit booking.";

        throw new Error(errorMessage);
      }

      const selectedSpace = spaces.find(
        (space) => space.id === Number(form.spaceId),
      );

      setMessage(
        `Booking request submitted for ${selectedSpace?.name || "your selected space"}. Awaiting confirmation.`,
      );

      setForm({
        spaceId: "",
        date: "",
        startTime: "",
        endTime: "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="form-page">
      <section className="form-card">
        <h1>Book a Library Space</h1>
        <p>Select a space and your preferred booking time.</p>

        {error && <div className="form-error">{error}</div>}
        {message && <div className="form-success">{message}</div>}
        {spacesError && (
          <div className="form-error">{spacesError}</div>
        )}

        {spacesLoading ? (
          <p>Loading available library spaces...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <label htmlFor="spaceId">Library Space</label>
            <select
              id="spaceId"
              name="spaceId"
              value={form.spaceId}
              onChange={handleChange}
              required
            >
              <option value="">Select a space</option>

              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name} (Capacity: {space.capacity})
                </option>
              ))}
            </select>

            <label htmlFor="date">Booking Date</label>
            <input
              id="date"
              name="date"
              type="date"
              min={getToday()}
              value={form.date}
              onChange={handleChange}
              required
            />

            <label htmlFor="startTime">Start Time</label>
            <input
              id="startTime"
              name="startTime"
              type="time"
              value={form.startTime}
              onChange={handleChange}
              required
            />

            <label htmlFor="endTime">End Time</label>
            <input
              id="endTime"
              name="endTime"
              type="time"
              value={form.endTime}
              onChange={handleChange}
              required
            />

            <button
              type="submit"
              disabled={submitting || spaces.length === 0}
            >
              {submitting ? "Submitting..." : "Submit Booking Request"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
