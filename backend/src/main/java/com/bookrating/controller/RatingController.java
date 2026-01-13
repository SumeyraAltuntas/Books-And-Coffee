package com.bookrating.controller;

import com.bookrating.dto.RatingRequest;
import com.bookrating.model.Rating;
import com.bookrating.security.UserDetailsImpl;
import com.bookrating.service.RatingService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/ratings")
public class RatingController {

    @Autowired
    private RatingService ratingService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Rating>> getRatingsByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(ratingService.getRatingsByUserId(userId));
    }

    @GetMapping("/book/{bookId}")
    public ResponseEntity<List<Rating>> getRatingsByBook(@PathVariable Long bookId) {
        return ResponseEntity.ok(ratingService.getRatingsByBookId(bookId));
    }

    @GetMapping("/user/{userId}/book/{bookId}")
    public ResponseEntity<Rating> getRatingByUserAndBook(@PathVariable Long userId, @PathVariable Long bookId) {
        return ratingService.getRatingByUserAndBook(userId, bookId)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Rating> createOrUpdateRating(@Valid @RequestBody RatingRequest ratingRequest,
                                                        Authentication authentication) {
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        Rating rating = ratingService.createOrUpdateRating(
            userDetails.getId(),
            ratingRequest.getBookId(),
            ratingRequest.getRating()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(rating);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRating(@PathVariable Long id) {
        ratingService.deleteRating(id);
        return ResponseEntity.noContent().build();
    }
}
