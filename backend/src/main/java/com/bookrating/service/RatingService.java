package com.bookrating.service;

import com.bookrating.model.Book;
import com.bookrating.model.Rating;
import com.bookrating.model.User;
import com.bookrating.repository.BookRepository;
import com.bookrating.repository.RatingRepository;
import com.bookrating.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class RatingService {

    @Autowired
    private RatingRepository ratingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private BookService bookService;

    public List<Rating> getRatingsByUserId(Long userId) {
        return ratingRepository.findByUserId(userId);
    }

    public List<Rating> getRatingsByBookId(Long bookId) {
        return ratingRepository.findByBookId(bookId);
    }

    public Optional<Rating> getRatingByUserAndBook(Long userId, Long bookId) {
        return ratingRepository.findByUserIdAndBookId(userId, bookId);
    }

    public Rating createOrUpdateRating(Long userId, Long bookId, Integer ratingValue) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        Book book = bookRepository.findById(bookId)
            .orElseThrow(() -> new RuntimeException("Book not found"));

        Optional<Rating> existingRating = ratingRepository.findByUserIdAndBookId(userId, bookId);

        Rating rating;
        if (existingRating.isPresent()) {
            rating = existingRating.get();
            rating.setRating(ratingValue);
        } else {
            rating = new Rating();
            rating.setUser(user);
            rating.setBook(book);
            rating.setRating(ratingValue);
        }

        Rating savedRating = ratingRepository.save(rating);
        bookService.updateBookAverageRating(bookId);

        return savedRating;
    }

    public void deleteRating(Long id) {
        Rating rating = ratingRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Rating not found"));
        Long bookId = rating.getBook().getId();
        ratingRepository.deleteById(id);
        bookService.updateBookAverageRating(bookId);
    }
}
