package com.bookrating.controller;

import com.bookrating.dto.GoogleBookDTO;
import com.bookrating.model.Book;
import com.bookrating.service.GoogleBooksService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/google-books")
public class GoogleBooksController {

    @Autowired
    private GoogleBooksService googleBooksService;

    @GetMapping("/search")
    public ResponseEntity<List<GoogleBookDTO>> searchBooks(@RequestParam String query) {
        try {
            List<GoogleBookDTO> books = googleBooksService.searchGoogleBooks(query);
            return ResponseEntity.ok(books);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{googleBooksId}")
    public ResponseEntity<GoogleBookDTO> getBookById(@PathVariable String googleBooksId) {
        try {
            GoogleBookDTO book = googleBooksService.getBookById(googleBooksId);
            return ResponseEntity.ok(book);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/import/{googleBooksId}")
    public ResponseEntity<Book> importBook(@PathVariable String googleBooksId, @RequestParam Long userId) {
        try {
            Book book = googleBooksService.importBookFromGoogle(googleBooksId, userId);
            return ResponseEntity.status(HttpStatus.CREATED).body(book);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
