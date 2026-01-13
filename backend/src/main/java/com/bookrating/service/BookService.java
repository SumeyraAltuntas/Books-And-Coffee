package com.bookrating.service;

import com.bookrating.model.Book;
import com.bookrating.repository.BookRepository;
import com.bookrating.repository.RatingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class BookService {

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private RatingRepository ratingRepository;

    public List<Book> getAllBooks() {
        return bookRepository.findAll();
    }

    public Optional<Book> getBookById(Long id) {
        return bookRepository.findById(id);
    }

    public Optional<Book> getBookByIsbn(String isbn) {
        return bookRepository.findByIsbn(isbn);
    }

    public Optional<Book> getBookByGoogleBooksId(String googleBooksId) {
        return bookRepository.findByGoogleBooksId(googleBooksId);
    }

    public List<Book> searchBooks(String keyword) {
        return bookRepository.searchBooks(keyword);
    }

    public List<Book> getBooksByUserId(Long userId) {
        return bookRepository.findBooksByUserId(userId);
    }

    public List<Book> searchBooksByUserId(Long userId, String keyword) {
        return bookRepository.searchBooksByUserId(userId, keyword);
    }

    public Book createBook(Book book) {
        return bookRepository.save(book);
    }

    public Book updateBook(Long id, Book bookDetails) {
        Book book = bookRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Book not found with id: " + id));

        book.setTitle(bookDetails.getTitle());
        book.setAuthor(bookDetails.getAuthor());
        book.setIsbn(bookDetails.getIsbn());
        book.setDescription(bookDetails.getDescription());
        book.setPublishedDate(bookDetails.getPublishedDate());
        book.setPageCount(bookDetails.getPageCount());
        book.setCoverImageUrl(bookDetails.getCoverImageUrl());
        book.setCategories(bookDetails.getCategories());

        return bookRepository.save(book);
    }

    public void deleteBook(Long id) {
        bookRepository.deleteById(id);
    }

    public void updateBookAverageRating(Long bookId) {
        List<com.bookrating.model.Rating> ratings = ratingRepository.findByBookId(bookId);
        if (!ratings.isEmpty()) {
            double average = ratings.stream()
                .mapToInt(com.bookrating.model.Rating::getRating)
                .average()
                .orElse(0.0);

            Book book = bookRepository.findById(bookId).orElseThrow();
            book.setAverageRating(average);
            book.setRatingsCount(ratings.size());
            bookRepository.save(book);
        }
    }
}
