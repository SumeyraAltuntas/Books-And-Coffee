import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { booksAPI, googleBooksAPI } from '../services/api';
import { Book, GoogleBook } from '../types';
import { useAuth } from '../context/AuthContext';
import './BookList.css';

const BookList: React.FC = () => {
  const { user } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [googleBooks, setGoogleBooks] = useState<GoogleBook[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMode, setSearchMode] = useState<'local' | 'google'>('local');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadBooks();
    }
  }, [user]);

  const loadBooks = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const data = await booksAPI.getAllBooks(user.id);
      setBooks(data);
    } catch (error) {
      console.error('Error loading books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !user) return;

    try {
      setLoading(true);
      if (searchMode === 'local') {
        const data = await booksAPI.searchBooks(user.id, searchQuery);
        setBooks(data);
        setGoogleBooks([]);
      } else {
        const data = await googleBooksAPI.searchGoogleBooks(searchQuery);
        setGoogleBooks(data);
        setBooks([]);
      }
    } catch (error) {
      console.error('Error searching books:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImportBook = async (googleBooksId: string) => {
    if (!user) return;

    try {
      await googleBooksAPI.importBook(googleBooksId, user.id);
      alert('Book imported successfully!');
      loadBooks();
      setSearchMode('local');
      setGoogleBooks([]);
      setSearchQuery('');
    } catch (error) {
      console.error('Error importing book:', error);
      alert('Failed to import book');
    }
  };

  return (
    <div className="book-list-container">
      <div className="hero-section">
        <div className="hero-content">
          <h1>Book Collection</h1>
          <p className="subtitle">Discover your next great read over a cup of coffee</p>
        </div>
      </div>

      <div className="search-section">
        <form onSubmit={handleSearch} className="search-form">
          <div className="search-mode">
            <label>
              <input
                type="radio"
                value="local"
                checked={searchMode === 'local'}
                onChange={() => setSearchMode('local')}
              />
              Search My Books
            </label>
            <label>
              <input
                type="radio"
                value="google"
                checked={searchMode === 'google'}
                onChange={() => setSearchMode('google')}
              />
              Search Google Books
            </label>
          </div>
          <div className="search-input-group">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for books..."
              className="search-input"
            />
            <button type="submit" className="search-btn">Search</button>
            {searchQuery && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => {
                  setSearchQuery('');
                  loadBooks();
                  setGoogleBooks([]);
                }}
              >
                Clear
              </button>
            )}
          </div>
        </form>
      </div>

      {loading && <div className="loading">Loading...</div>}

      {!loading && books.length > 0 && (
        <div className="books-grid">
          {books.map((book) => (
            <Link to={`/books/${book.id}`} key={book.id} className="book-card">
              {book.coverImageUrl && (
                <img src={book.coverImageUrl} alt={book.title} className="book-cover" />
              )}
              <div className="book-info">
                <h3>{book.title}</h3>
                <p className="author">{book.author}</p>
                {book.averageRating && (
                  <div className="rating">
                    {'★'.repeat(Math.round(book.averageRating))}
                    {'☆'.repeat(5 - Math.round(book.averageRating))}
                    <span className="rating-count">
                      ({book.ratingsCount} ratings)
                    </span>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}

      {!loading && googleBooks.length > 0 && (
        <div className="books-grid">
          {googleBooks.map((book) => (
            <div key={book.id} className="book-card google-book">
              {book.volumeInfo.imageLinks?.thumbnail && (
                <img
                  src={book.volumeInfo.imageLinks.thumbnail}
                  alt={book.volumeInfo.title}
                  className="book-cover"
                />
              )}
              <div className="book-info">
                <h3>{book.volumeInfo.title}</h3>
                <p className="author">
                  {book.volumeInfo.authors?.join(', ') || 'Unknown Author'}
                </p>
                <button
                  className="import-btn"
                  onClick={() => handleImportBook(book.id)}
                >
                  Import to Library
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && books.length === 0 && googleBooks.length === 0 && searchQuery && (
        <div className="no-results">No books found</div>
      )}
    </div>
  );
};

export default BookList;
