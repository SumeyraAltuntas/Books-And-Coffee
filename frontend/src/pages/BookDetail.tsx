import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { booksAPI, ratingsAPI, reviewsAPI, readingListAPI } from '../services/api';
import { Book, Rating, Review, ReadingStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/StarRating';
import './BookDetail.css';

const BookDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [book, setBook] = useState<Book | null>(null);
  const [userRating, setUserRating] = useState<Rating | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [readingStatus, setReadingStatus] = useState<ReadingStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');

  useEffect(() => {
    if (id) {
      loadBookDetails();
    }
  }, [id]);

  const loadBookDetails = async () => {
    try {
      setLoading(true);
      const bookData = await booksAPI.getBookById(Number(id));
      setBook(bookData);

      // Load user's rating
      if (user) {
        try {
          const ratingData = await ratingsAPI.getRatingByUserAndBook(user.id, Number(id));
          setUserRating(ratingData);
        } catch (error) {
          // No rating yet
        }

        // Load reading list status
        try {
          const readingListData = await readingListAPI.getReadingListByUser(user.id);
          const currentBook = readingListData.find(item => item.bookId === Number(id));
          if (currentBook) {
            setReadingStatus(currentBook.status);
          }
        } catch (error) {
          // Not in reading list
        }
      }

      // Load reviews
      const reviewsData = await reviewsAPI.getReviewsByBook(Number(id));
      setReviews(reviewsData);
    } catch (error) {
      console.error('Error loading book details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRating = async (rating: number) => {
    if (!user || !id) return;

    try {
      await ratingsAPI.createOrUpdateRating(Number(id), rating);
      loadBookDetails(); // Reload to get updated average
    } catch (error) {
      console.error('Error rating book:', error);
      alert('Failed to submit rating');
    }
  };

  const handleReadingStatusChange = async (status: ReadingStatus) => {
    if (!user || !id) return;

    try {
      await readingListAPI.addOrUpdateReadingList(Number(id), status);
      setReadingStatus(status);
    } catch (error) {
      console.error('Error updating reading list:', error);
      alert('Failed to update reading list');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !id) return;

    try {
      await reviewsAPI.createReview(Number(id), reviewTitle, reviewContent);
      setReviewTitle('');
      setReviewContent('');
      setShowReviewForm(false);
      loadBookDetails(); // Reload to show new review
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review');
    }
  };

  if (loading) {
    return <div className="loading">Loading book details...</div>;
  }

  if (!book) {
    return <div className="error">Book not found</div>;
  }

  return (
    <div className="book-detail-container">
      <button className="back-btn" onClick={() => navigate('/books')}>
        ← Back to Books
      </button>

      <div className="book-detail-content">
        <div className="book-detail-left">
          {book.coverImageUrl && (
            <img src={book.coverImageUrl} alt={book.title} className="book-detail-cover" />
          )}

          <div className="reading-status-section">
            <h3>Add to Reading List</h3>
            <div className="reading-status-buttons">
              <button
                className={`status-btn ${readingStatus === ReadingStatus.WANT_TO_READ ? 'active' : ''}`}
                onClick={() => handleReadingStatusChange(ReadingStatus.WANT_TO_READ)}
              >
                Want to Read
              </button>
              <button
                className={`status-btn ${readingStatus === ReadingStatus.CURRENTLY_READING ? 'active' : ''}`}
                onClick={() => handleReadingStatusChange(ReadingStatus.CURRENTLY_READING)}
              >
                Currently Reading
              </button>
              <button
                className={`status-btn ${readingStatus === ReadingStatus.FINISHED ? 'active' : ''}`}
                onClick={() => handleReadingStatusChange(ReadingStatus.FINISHED)}
              >
                Finished
              </button>
            </div>
          </div>
        </div>

        <div className="book-detail-right">
          <h1>{book.title}</h1>
          <h2 className="author">by {book.author}</h2>

          {book.averageRating && (
            <div className="average-rating">
              <StarRating initialRating={Math.round(book.averageRating)} readOnly size="medium" />
              <span className="rating-text">
                {book.averageRating.toFixed(1)} ({book.ratingsCount} ratings)
              </span>
            </div>
          )}

          <div className="user-rating-section">
            <h3>Your Rating</h3>
            <StarRating
              initialRating={userRating?.rating || 0}
              onRate={handleRating}
              size="large"
            />
          </div>

          {book.description && (
            <div className="book-description">
              <h3>Description</h3>
              <div dangerouslySetInnerHTML={{ __html: book.description }} />
            </div>
          )}

          <div className="book-metadata">
            {book.publishedDate && <p><strong>Published:</strong> {book.publishedDate}</p>}
            {book.pageCount && <p><strong>Pages:</strong> {book.pageCount}</p>}
            {book.isbn && <p><strong>ISBN:</strong> {book.isbn}</p>}
            {book.categories && book.categories.length > 0 && (
              <p><strong>Categories:</strong> {book.categories.join(', ')}</p>
            )}
          </div>

          <div className="reviews-section">
            <div className="reviews-header">
              <h3>Reviews ({reviews.length})</h3>
              {!showReviewForm && (
                <button className="btn-primary" onClick={() => setShowReviewForm(true)}>
                  Write a Review
                </button>
              )}
            </div>

            {showReviewForm && (
              <form className="review-form" onSubmit={handleSubmitReview}>
                <input
                  type="text"
                  placeholder="Review title"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  required
                />
                <textarea
                  placeholder="Write your review..."
                  value={reviewContent}
                  onChange={(e) => setReviewContent(e.target.value)}
                  rows={6}
                  required
                />
                <div className="review-form-buttons">
                  <button type="submit" className="btn-primary">Submit Review</button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setShowReviewForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="reviews-list">
              {reviews.length === 0 ? (
                <p className="no-reviews">No reviews yet. Be the first to review this book!</p>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="review-card">
                    <h4>{review.title}</h4>
                    <p className="review-content">{review.content}</p>
                    <div className="review-footer">
                      <span className="review-date">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookDetail;
