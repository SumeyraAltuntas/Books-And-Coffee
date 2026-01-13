package com.bookrating.repository;

import com.bookrating.model.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {
    Optional<Rating> findByUserIdAndBookId(Long userId, Long bookId);
    List<Rating> findByUserId(Long userId);
    List<Rating> findByBookId(Long bookId);
    Long countByBookId(Long bookId);
}
