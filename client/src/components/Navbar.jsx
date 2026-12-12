import { Link, useNavigate } from "react-router-dom";
import { useReadingList } from "../context/useReadingList";
import getStoredUser from "../utils/getStoredUser";

export default function Navbar() {
  const { books } = useReadingList();
  const navigate = useNavigate();

  const token = localStorage.getItem("access_token");
  const user = getStoredUser();

  function logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  }

  return (
    <header className="app-header">
      <nav className="navbar">
        <Link to="/" className="navbar-brand">
          <span className="brand-mark">A</span>
          AtriumLib
        </Link>

        <div className="navbar-links">
          <Link to="/">Discover</Link>
          <Link to="/reading-list">Reading List ({books.length})</Link>
          <Link to="/space-booking">Study Spaces</Link>

          {user?.role === "LIBRARIAN" && (
            <Link to="/admin">Operations</Link>
          )}

          {token ? (
            <>
              <span className="navbar-user">
                {user?.name || "Member"}
              </span>
              <button className="navbar-button" onClick={logout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link to="/register" className="button">
                Join AtriumLib
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}