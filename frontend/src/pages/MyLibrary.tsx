import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { readingListAPI, booksAPI } from '../services/api';
import { ReadingList, Book, ReadingStatus } from '../types';
import StarRating from '../components/StarRating';
import './MyLibrary.css';

interface BookWithStatus {
  book: Book;
  status: ReadingStatus;
  startedAt?: string;
  finishedAt?: string;
}

const MyLibrary: React.FC = () => {
  const { user } = useAuth();
  const [booksWithStatus, setBooksWithStatus] = useState<BookWithStatus[]>([]);
  const [filteredBooks, setFilteredBooks] = useState<BookWithStatus[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<ReadingStatus | 'ALL'>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadMyLibrary();
    }
  }, [user]);

  // Reload library when component mounts or becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && user) {
        loadMyLibrary();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Load on mount
    if (user) {
      loadMyLibrary();
    }

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    filterBooks();
  }, [selectedStatus, booksWithStatus]);

  const loadMyLibrary = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const readingListData = await readingListAPI.getReadingListByUser(user.id);

      // Fetch book details for each reading list item
      const booksPromises = readingListData.map(async (item: ReadingList) => {
        const book = await booksAPI.getBookById(item.bookId);
        return {
          book,
          status: item.status,
          startedAt: item.startedAt,
          finishedAt: item.finishedAt,
        };
      });

      const books = await Promise.all(booksPromises);
      setBooksWithStatus(books);
    } catch (error) {
      console.error('Error loading library:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterBooks = () => {
    if (selectedStatus === 'ALL') {
      setFilteredBooks(booksWithStatus);
    } else {
      setFilteredBooks(booksWithStatus.filter(b => b.status === selectedStatus));
    }
  };

  const getStatusLabel = (status: ReadingStatus): string => {
    switch (status) {
      case ReadingStatus.WANT_TO_READ:
        return 'Want to Read';
      case ReadingStatus.CURRENTLY_READING:
        return 'Currently Reading';
      case ReadingStatus.FINISHED:
        return 'Finished';
      default:
        return '';
    }
  };

  const getStatusCounts = () => {
    const counts = {
      all: booksWithStatus.length,
      wantToRead: booksWithStatus.filter(b => b.status === ReadingStatus.WANT_TO_READ).length,
      currentlyReading: booksWithStatus.filter(b => b.status === ReadingStatus.CURRENTLY_READING).length,
      finished: booksWithStatus.filter(b => b.status === ReadingStatus.FINISHED).length,
    };
    return counts;
  };

  const counts = getStatusCounts();

  if (loading) {
    return <div className="loading">Loading your library...</div>;
  }

  return (
    <div className="my-library-container">
      <div className="hero-section">
        <div className="hero-content">
          <h1>My Library</h1>
          <p className="subtitle">Your personal collection of literary treasures</p>
        </div>
      </div>

      <div className="library-stats">
        <div className="stat-card">
          <span className="stat-number">{counts.all}</span>
          <span className="stat-label">Total Books</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{counts.wantToRead}</span>
          <span className="stat-label">Want to Read</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{counts.currentlyReading}</span>
          <span className="stat-label">Currently Reading</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{counts.finished}</span>
          <span className="stat-label">Finished</span>
        </div>
      </div>

      <div className="filter-section">
        <button
          className={`filter-btn ${selectedStatus === 'ALL' ? 'active' : ''}`}
          onClick={() => setSelectedStatus('ALL')}
        >
          All Books ({counts.all})
        </button>
        <button
          className={`filter-btn ${selectedStatus === ReadingStatus.WANT_TO_READ ? 'active' : ''}`}
          onClick={() => setSelectedStatus(ReadingStatus.WANT_TO_READ)}
        >
          Want to Read ({counts.wantToRead})
        </button>
        <button
          className={`filter-btn ${selectedStatus === ReadingStatus.CURRENTLY_READING ? 'active' : ''}`}
          onClick={() => setSelectedStatus(ReadingStatus.CURRENTLY_READING)}
        >
          Currently Reading ({counts.currentlyReading})
        </button>
        <button
          className={`filter-btn ${selectedStatus === ReadingStatus.FINISHED ? 'active' : ''}`}
          onClick={() => setSelectedStatus(ReadingStatus.FINISHED)}
        >
          Finished ({counts.finished})
        </button>
      </div>

      {filteredBooks.length === 0 ? (
        <div className="empty-state">
          <p>No books in this category yet.</p>
          <Link to="/books" className="btn-primary">Browse Books</Link>
        </div>
      ) : (
        <div className="library-grid">
          {filteredBooks.map(({ book, status, startedAt, finishedAt }) => (
            <Link to={`/books/${book.id}`} key={book.id} className="library-book-card">
              <div className="book-cover-wrapper">
                {book.coverImageUrl ? (
                  <img src={book.coverImageUrl} alt={book.title} className="book-cover" />
                ) : (
                  <div className="book-cover-placeholder">{book.title[0]}</div>
                )}
                <div className={`status-badge ${status.toLowerCase().replace('_', '-')}`}>
                  {getStatusLabel(status)}
                </div>
              </div>
              <div className="book-info">
                <h3>{book.title}</h3>
                <p className="author">{book.author}</p>
                {book.averageRating && (
                  <div className="rating">
                    <StarRating initialRating={Math.round(book.averageRating)} readOnly size="small" />
                    <span className="rating-count">
                      {book.averageRating.toFixed(1)}
                    </span>
                  </div>
                )}
                {startedAt && (
                  <p className="date-info">
                    Started: {new Date(startedAt).toLocaleDateString()}
                  </p>
                )}
                {finishedAt && (
                  <p className="date-info">
                    Finished: {new Date(finishedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyLibrary;
