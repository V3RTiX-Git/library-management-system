
import { Link, useNavigate } from "react-router-dom";
import { useReadingList } from "../context/ReadingListContext";

export default function Navbar() {
  const { books } = useReadingList();
  const navigate = useNavigate();

  const token = localStorage.getItem("access_token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  function handleLogout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/login");
  }

  return (
    <header className="app-header">
      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          Library Management
        </Link>

        <div className="navbar-links">
          <Link to="/">Catalog</Link>

          <Link to="/reading-list">
            Reading List ({books.length})
          </Link>

          <Link to="/space-booking">Book a Space</Link>

          {token ? (
            <>
              <span className="navbar-user">
                {user?.name || user?.email || "Account"}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                className="navbar-button"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
