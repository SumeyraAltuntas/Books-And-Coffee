package com.bookrating.controller;

import com.bookrating.dto.ReadingListRequest;
import com.bookrating.model.ReadingList;
import com.bookrating.model.ReadingStatus;
import com.bookrating.security.UserDetailsImpl;
import com.bookrating.service.ReadingListService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/reading-list")
public class ReadingListController {

    @Autowired
    private ReadingListService readingListService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ReadingList>> getReadingListByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(readingListService.getReadingListByUserId(userId));
    }

    @GetMapping("/user/{userId}/status/{status}")
    public ResponseEntity<List<ReadingList>> getReadingListByUserAndStatus(
            @PathVariable Long userId,
            @PathVariable ReadingStatus status) {
        return ResponseEntity.ok(readingListService.getReadingListByUserIdAndStatus(userId, status));
    }

    @GetMapping("/user/{userId}/book/{bookId}")
    public ResponseEntity<ReadingList> getReadingListItem(
            @PathVariable Long userId,
            @PathVariable Long bookId) {
        return readingListService.getReadingListItem(userId, bookId)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<ReadingList> addOrUpdateReadingList(
            @Valid @RequestBody ReadingListRequest request,
            Authentication authentication) {
        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        ReadingList readingList = readingListService.addOrUpdateReadingList(
            userDetails.getId(),
            request.getBookId(),
            request.getStatus()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(readingList);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReadingListItem(@PathVariable Long id) {
        readingListService.deleteReadingListItem(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/user/{userId}/book/{bookId}")
    public ResponseEntity<Void> deleteReadingListItemByUserAndBook(
            @PathVariable Long userId,
            @PathVariable Long bookId) {
        readingListService.deleteReadingListItemByUserAndBook(userId, bookId);
        return ResponseEntity.noContent().build();
    }
}
