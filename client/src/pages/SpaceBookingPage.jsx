
import { useState } from "react";

const spaces = [
  { id: "study-room-1", name: "Study Room 1" },
  { id: "study-room-2", name: "Study Room 2" },
  { id: "meeting-room", name: "Meeting Room" },
  { id: "computer-lab", name: "Computer Lab" },
];

function getToday() {
  const now = new Date();
  const localDate = new Date(
    now.getTime() - now.getTimezoneOffset() * 60000
  );

  return localDate.toISOString().slice(0, 10);
}

export default function SpaceBookingPage() {
  const [form, setForm] = useState({
    space: "",
    date: "",
    startTime: "",
    endTime: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });

    setMessage("");
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (form.startTime >= form.endTime) {
      setError("End time must be later than start time.");
      return;
    }

    const selectedDate = new Date(`${form.date}T00:00:00`);
    const today = new Date(`${getToday()}T00:00:00`);

    if (selectedDate < today) {
      setError("Please select today or a future date.");
      return;
    }

    const selectedSpace = spaces.find(
      (space) => space.id === form.space
    );

    setMessage(
      `Form validated for ${selectedSpace.name} on ${form.date}, ` +
      `${form.startTime}–${form.endTime}. No booking has been submitted ` +
      `because the backend booking endpoint is not implemented yet.`
    );
  }

  return (
    <main className="form-page">
      <section className="form-card">
        <h1>Book a Library Space</h1>
        <p>Select a space and your preferred booking time.</p>

        {error && <div className="form-error">{error}</div>}
        {message && <div className="form-success">{message}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="space">Library Space</label>
          <select
            id="space"
            name="space"
            value={form.space}
            onChange={handleChange}
            required
          >
            <option value="">Select a space</option>

            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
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

          <button type="submit">Validate Booking Request</button>
        </form>
      </section>
    </main>
  );
}
