package com.bookrating.service;

import com.bookrating.dto.GoogleBookDTO;
import com.bookrating.model.Book;
import com.bookrating.model.ReadingStatus;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class GoogleBooksService {

    private final WebClient webClient;

    @Value("${google.books.api.key:}")
    private String apiKey;

    @Autowired
    private BookService bookService;

    @Autowired
    private ReadingListService readingListService;

    public GoogleBooksService(@Value("${google.books.api.url}") String baseUrl) {
        this.webClient = WebClient.builder()
            .baseUrl(baseUrl)
            .build();
    }

    public List<GoogleBookDTO> searchGoogleBooks(String query) {
        String uri = "?q=" + query + "&maxResults=20";
        if (!apiKey.isEmpty()) {
            uri += "&key=" + apiKey;
        }

        try {
            JsonNode response = webClient.get()
                .uri(uri)
                .retrieve()
                .bodyToMono(JsonNode.class)
                .block();

            List<GoogleBookDTO> books = new ArrayList<>();
            if (response != null && response.has("items")) {
                JsonNode items = response.get("items");
                for (JsonNode item : items) {
                    GoogleBookDTO book = parseGoogleBook(item);
                    if (book != null) {
                        books.add(book);
                    }
                }
            }
            return books;
        } catch (Exception e) {
            throw new RuntimeException("Error searching Google Books API: " + e.getMessage());
        }
    }

    public GoogleBookDTO getBookById(String googleBooksId) {
        String uri = "/" + googleBooksId;
        if (!apiKey.isEmpty()) {
            uri += "?key=" + apiKey;
        }

        try {
            JsonNode response = webClient.get()
                .uri(uri)
                .retrieve()
                .bodyToMono(JsonNode.class)
                .block();

            return parseGoogleBook(response);
        } catch (Exception e) {
            throw new RuntimeException("Error fetching book from Google Books API: " + e.getMessage());
        }
    }

    public Book importBookFromGoogle(String googleBooksId, Long userId) {
        GoogleBookDTO googleBook = getBookById(googleBooksId);

        Book book;
        // Check if book already exists
        if (bookService.getBookByGoogleBooksId(googleBooksId).isPresent()) {
            book = bookService.getBookByGoogleBooksId(googleBooksId).get();
        } else {
            // Convert GoogleBookDTO to Book entity
            book = new Book();
            book.setGoogleBooksId(googleBook.getId());
            book.setTitle(googleBook.getVolumeInfo().getTitle());

            List<String> authors = googleBook.getVolumeInfo().getAuthors();
            book.setAuthor(authors != null && !authors.isEmpty() ? String.join(", ", authors) : "Unknown");

            book.setDescription(googleBook.getVolumeInfo().getDescription());
            book.setPublishedDate(googleBook.getVolumeInfo().getPublishedDate());
            book.setPageCount(googleBook.getVolumeInfo().getPageCount());

            if (googleBook.getVolumeInfo().getCategories() != null) {
                book.setCategories(new HashSet<>(googleBook.getVolumeInfo().getCategories()));
            }

            if (googleBook.getVolumeInfo().getImageLinks() != null) {
                book.setCoverImageUrl(googleBook.getVolumeInfo().getImageLinks().getThumbnail());
            }

            // Extract ISBN
            if (googleBook.getVolumeInfo().getIndustryIdentifiers() != null) {
                for (GoogleBookDTO.IndustryIdentifier identifier : googleBook.getVolumeInfo().getIndustryIdentifiers()) {
                    if ("ISBN_13".equals(identifier.getType()) || "ISBN_10".equals(identifier.getType())) {
                        book.setIsbn(identifier.getIdentifier());
                        break;
                    }
                }
            }

            book = bookService.createBook(book);
        }

        // Add book to user's reading list with WANT_TO_READ status
        readingListService.addOrUpdateReadingList(userId, book.getId(), ReadingStatus.WANT_TO_READ);

        return book;
    }

    private GoogleBookDTO parseGoogleBook(JsonNode node) {
        if (node == null) return null;

        try {
            GoogleBookDTO book = new GoogleBookDTO();
            book.setId(node.get("id").asText());

            JsonNode volumeInfo = node.get("volumeInfo");
            if (volumeInfo != null) {
                GoogleBookDTO.VolumeInfo info = new GoogleBookDTO.VolumeInfo();

                if (volumeInfo.has("title")) {
                    info.setTitle(volumeInfo.get("title").asText());
                }

                if (volumeInfo.has("authors")) {
                    List<String> authors = new ArrayList<>();
                    volumeInfo.get("authors").forEach(author -> authors.add(author.asText()));
                    info.setAuthors(authors);
                }

                if (volumeInfo.has("description")) {
                    info.setDescription(volumeInfo.get("description").asText());
                }

                if (volumeInfo.has("publishedDate")) {
                    info.setPublishedDate(volumeInfo.get("publishedDate").asText());
                }

                if (volumeInfo.has("pageCount")) {
                    info.setPageCount(volumeInfo.get("pageCount").asInt());
                }

                if (volumeInfo.has("categories")) {
                    List<String> categories = new ArrayList<>();
                    volumeInfo.get("categories").forEach(cat -> categories.add(cat.asText()));
                    info.setCategories(categories);
                }

                if (volumeInfo.has("imageLinks")) {
                    GoogleBookDTO.ImageLinks imageLinks = new GoogleBookDTO.ImageLinks();
                    JsonNode images = volumeInfo.get("imageLinks");
                    if (images.has("thumbnail")) {
                        imageLinks.setThumbnail(images.get("thumbnail").asText());
                    }
                    if (images.has("smallThumbnail")) {
                        imageLinks.setSmallThumbnail(images.get("smallThumbnail").asText());
                    }
                    info.setImageLinks(imageLinks);
                }

                if (volumeInfo.has("industryIdentifiers")) {
                    List<GoogleBookDTO.IndustryIdentifier> identifiers = new ArrayList<>();
                    volumeInfo.get("industryIdentifiers").forEach(id -> {
                        GoogleBookDTO.IndustryIdentifier identifier = new GoogleBookDTO.IndustryIdentifier();
                        identifier.setType(id.get("type").asText());
                        identifier.setIdentifier(id.get("identifier").asText());
                        identifiers.add(identifier);
                    });
                    info.setIndustryIdentifiers(identifiers);
                }

                book.setVolumeInfo(info);
            }

            return book;
        } catch (Exception e) {
            return null;
        }
    }
}
