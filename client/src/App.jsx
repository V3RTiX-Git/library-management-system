
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import HomePage from "./pages/HomePage";
import BookDetail from "./pages/BookDetail";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ReadingListPage from "./pages/ReadingListPage";
import SpaceBookingPage from "./pages/SpaceBookingPage";
import AdminDashboard from "./pages/AdminDashboard";

import { ReadingListProvider } from "./context/ReadingListContext";

export default function App() {
  return (
    <ReadingListProvider>
      <Navbar />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/reading-list" element={<ReadingListPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/space-booking"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="LIBRARIAN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={
            <main className="page-container empty-state">
              <h1>404 — Page not found</h1>
              <p>That page doesn't exist.</p>
              <a className="button" href="/">Return to AtriumLib</a>
            </main>
          }
        />
      </Routes>

      <footer className="site-footer">
        AtriumLib · Discover knowledge. Find your space.
        <br />
        Built for SDG 4 — Quality Education.
      </footer>
    </ReadingListProvider>
  );
}
