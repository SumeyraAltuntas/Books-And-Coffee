package com.bookrating.service;

import com.bookrating.model.Book;
import com.bookrating.model.ReadingList;
import com.bookrating.model.ReadingStatus;
import com.bookrating.model.User;
import com.bookrating.repository.BookRepository;
import com.bookrating.repository.ReadingListRepository;
import com.bookrating.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class ReadingListService {

    @Autowired
    private ReadingListRepository readingListRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookRepository bookRepository;

    public List<ReadingList> getReadingListByUserId(Long userId) {
        return readingListRepository.findByUser_Id(userId);
    }

    public List<ReadingList> getReadingListByUserIdAndStatus(Long userId, ReadingStatus status) {
        return readingListRepository.findByUser_IdAndStatus(userId, status);
    }

    public Optional<ReadingList> getReadingListItem(Long userId, Long bookId) {
        return readingListRepository.findByUser_IdAndBook_Id(userId, bookId);
    }

    public ReadingList addOrUpdateReadingList(Long userId, Long bookId, ReadingStatus status) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        Book book = bookRepository.findById(bookId)
            .orElseThrow(() -> new RuntimeException("Book not found"));

        Optional<ReadingList> existingItem = readingListRepository.findByUser_IdAndBook_Id(userId, bookId);

        ReadingList readingList;
        if (existingItem.isPresent()) {
            readingList = existingItem.get();
            ReadingStatus oldStatus = readingList.getStatus();
            readingList.setStatus(status);

            // Update timestamps based on status changes
            if (status == ReadingStatus.CURRENTLY_READING && oldStatus != ReadingStatus.CURRENTLY_READING) {
                readingList.setStartedAt(LocalDateTime.now());
            } else if (status == ReadingStatus.FINISHED && oldStatus != ReadingStatus.FINISHED) {
                readingList.setFinishedAt(LocalDateTime.now());
            }
        } else {
            readingList = new ReadingList();
            readingList.setUser(user);
            readingList.setBook(book);
            readingList.setStatus(status);

            if (status == ReadingStatus.CURRENTLY_READING) {
                readingList.setStartedAt(LocalDateTime.now());
            } else if (status == ReadingStatus.FINISHED) {
                readingList.setFinishedAt(LocalDateTime.now());
            }
        }

        return readingListRepository.save(readingList);
    }

    public void deleteReadingListItem(Long id) {
        readingListRepository.deleteById(id);
    }

    public void deleteReadingListItemByUserAndBook(Long userId, Long bookId) {
        Optional<ReadingList> item = readingListRepository.findByUser_IdAndBook_Id(userId, bookId);
        item.ifPresent(readingList -> readingListRepository.deleteById(readingList.getId()));
    }
}
