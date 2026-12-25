package com.talenthub.modules.application.dto.request;

import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import com.talenthub.modules.application.entity.JobApplication.Status;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;

public record UpdateStatusRequest(@NotBlank String status) {
    public Status target() {
        try {
            return Status.valueOf(status);
        } catch (IllegalArgumentException exception) {
            throw new ApiException(ErrorCode.VALIDATION_ERROR, Map.of("status", "Use a valid application status."));
        }
    }
}
