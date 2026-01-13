import axios from 'axios';
import { AuthResponse, Book, Rating, Review, ReadingList, GoogleBook, ReadingStatus } from '../types';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  login: async (username: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  },
  signup: async (username: string, email: string, password: string, fullName?: string) => {
    const response = await api.post('/auth/signup', { username, email, password, fullName });
    return response.data;
  },
};

// Books API
export const booksAPI = {
  getAllBooks: async (userId: number): Promise<Book[]> => {
    const response = await api.get(`/books/user/${userId}`);
    return response.data;
  },
  getBookById: async (id: number): Promise<Book> => {
    const response = await api.get(`/books/${id}`);
    return response.data;
  },
  searchBooks: async (userId: number, keyword: string): Promise<Book[]> => {
    const response = await api.get(`/books/user/${userId}/search?keyword=${keyword}`);
    return response.data;
  },
  createBook: async (book: Partial<Book>): Promise<Book> => {
    const response = await api.post('/books', book);
    return response.data;
  },
};

// Google Books API
export const googleBooksAPI = {
  searchGoogleBooks: async (query: string): Promise<GoogleBook[]> => {
    const response = await api.get(`/google-books/search?query=${query}`);
    return response.data;
  },
  getGoogleBookById: async (id: string): Promise<GoogleBook> => {
    const response = await api.get(`/google-books/${id}`);
    return response.data;
  },
  importBook: async (googleBooksId: string, userId: number): Promise<Book> => {
    const response = await api.post(`/google-books/import/${googleBooksId}?userId=${userId}`);
    return response.data;
  },
};

// Ratings API
export const ratingsAPI = {
  getRatingsByUser: async (userId: number): Promise<Rating[]> => {
    const response = await api.get(`/ratings/user/${userId}`);
    return response.data;
  },
  getRatingsByBook: async (bookId: number): Promise<Rating[]> => {
    const response = await api.get(`/ratings/book/${bookId}`);
    return response.data;
  },
  getRatingByUserAndBook: async (userId: number, bookId: number): Promise<Rating> => {
    const response = await api.get(`/ratings/user/${userId}/book/${bookId}`);
    return response.data;
  },
  createOrUpdateRating: async (bookId: number, rating: number): Promise<Rating> => {
    const response = await api.post('/ratings', { bookId, rating });
    return response.data;
  },
  deleteRating: async (id: number): Promise<void> => {
    await api.delete(`/ratings/${id}`);
  },
};

// Reviews API
export const reviewsAPI = {
  getReviewsByUser: async (userId: number): Promise<Review[]> => {
    const response = await api.get(`/reviews/user/${userId}`);
    return response.data;
  },
  getReviewsByBook: async (bookId: number): Promise<Review[]> => {
    const response = await api.get(`/reviews/book/${bookId}`);
    return response.data;
  },
  createReview: async (bookId: number, title: string, content: string): Promise<Review> => {
    const response = await api.post('/reviews', { bookId, title, content });
    return response.data;
  },
  updateReview: async (id: number, title: string, content: string): Promise<Review> => {
    const response = await api.put(`/reviews/${id}`, { title, content });
    return response.data;
  },
  deleteReview: async (id: number): Promise<void> => {
    await api.delete(`/reviews/${id}`);
  },
};

// Reading List API
export const readingListAPI = {
  getReadingListByUser: async (userId: number): Promise<ReadingList[]> => {
    const response = await api.get(`/reading-list/user/${userId}`);
    return response.data;
  },
  getReadingListByUserAndStatus: async (userId: number, status: ReadingStatus): Promise<ReadingList[]> => {
    const response = await api.get(`/reading-list/user/${userId}/status/${status}`);
    return response.data;
  },
  addOrUpdateReadingList: async (bookId: number, status: ReadingStatus): Promise<ReadingList> => {
    const response = await api.post('/reading-list', { bookId, status });
    return response.data;
  },
  deleteReadingListItem: async (userId: number, bookId: number): Promise<void> => {
    await api.delete(`/reading-list/user/${userId}/book/${bookId}`);
  },
};

export default api;
