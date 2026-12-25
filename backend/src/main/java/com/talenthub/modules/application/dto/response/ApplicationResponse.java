package com.talenthub.modules.application.dto.response;

import com.talenthub.modules.application.entity.JobApplication;
import com.talenthub.modules.application.entity.JobApplication.Status;
import java.time.Instant;

public record ApplicationResponse(Long id, long jobId, Status status, Instant appliedAt) {
    public static ApplicationResponse from(JobApplication application) {
        return new ApplicationResponse(application.id(), application.jobId(), application.status(), application.appliedAt());
    }
}
