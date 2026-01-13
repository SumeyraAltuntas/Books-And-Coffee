package com.bookrating.dto;

import com.bookrating.model.ReadingStatus;
import jakarta.validation.constraints.NotNull;

public class ReadingListRequest {
    @NotNull
    private Long bookId;

    @NotNull
    private ReadingStatus status;

    public Long getBookId() {
        return bookId;
    }

    public void setBookId(Long bookId) {
        this.bookId = bookId;
    }

    public ReadingStatus getStatus() {
        return status;
    }

    public void setStatus(ReadingStatus status) {
        this.status = status;
    }
}
