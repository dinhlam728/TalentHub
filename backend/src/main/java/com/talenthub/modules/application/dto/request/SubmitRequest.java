package com.talenthub.modules.application.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SubmitRequest(@NotBlank @Size(max = 2048) String cvUrl) {
    public SubmitRequest {
        cvUrl = cvUrl == null || cvUrl.isBlank() ? null : cvUrl.strip();
    }
}
