package com.bookrating.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReviewRequest {
    @NotNull
    private Long bookId;

    @NotBlank
    private String title;

    @NotBlank
    private String content;
}
