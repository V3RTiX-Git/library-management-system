import { Routes, Route, Link } from 'react-router-dom';
import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';

function App() {
  return (
    <>
      <header className="site-header">
        <Link to="/" className="brand">
          <span>📚</span> Library
        </Link>
        <nav>
          <Link to="/">Catalog</Link>
        </nav>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
        </Routes>
      </main>

      <footer className="site-footer">
        Library Management System · Book Catalog
      </footer>
    </>
  );
}

export default App;