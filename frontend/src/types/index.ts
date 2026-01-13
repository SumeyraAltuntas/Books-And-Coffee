export interface User {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  bio?: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn?: string;
  googleBooksId?: string;
  description?: string;
  publishedDate?: string;
  pageCount?: number;
  coverImageUrl?: string;
  categories?: string[];
  averageRating?: number;
  ratingsCount?: number;
}

export interface Rating {
  id: number;
  userId: number;
  bookId: number;
  rating: number;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: number;
  userId: number;
  bookId: number;
  title: string;
  content: string;
  likesCount: number;
  createdAt: string;
  updatedAt: string;
}

export enum ReadingStatus {
  WANT_TO_READ = 'WANT_TO_READ',
  CURRENTLY_READING = 'CURRENTLY_READING',
  FINISHED = 'FINISHED'
}

export interface ReadingList {
  id: number;
  userId: number;
  bookId: number;
  status: ReadingStatus;
  startedAt?: string;
  finishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GoogleBook {
  id: string;
  volumeInfo: {
    title: string;
    authors?: string[];
    description?: string;
    publishedDate?: string;
    pageCount?: number;
    categories?: string[];
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
    industryIdentifiers?: {
      type: string;
      identifier: string;
    }[];
  };
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
}
