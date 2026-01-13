package com.bookrating.repository;

import com.bookrating.model.ReadingList;
import com.bookrating.model.ReadingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReadingListRepository extends JpaRepository<ReadingList, Long> {
    Optional<ReadingList> findByUser_IdAndBook_Id(Long userId, Long bookId);
    List<ReadingList> findByUser_Id(Long userId);
    List<ReadingList> findByUser_IdAndStatus(Long userId, ReadingStatus status);
}
