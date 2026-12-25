package com.talenthub.modules.application.dto.response;

import com.talenthub.modules.application.dto.projection.ApplicationListItem;
import com.talenthub.modules.application.entity.JobApplication.Status;
import java.time.Instant;
import java.time.ZoneOffset;

public record CandidateApplicationListResponse(Long id, long jobId, String jobTitle, Status status, Instant appliedAt) {
    public static CandidateApplicationListResponse from(ApplicationListItem item) {
        return new CandidateApplicationListResponse(item.id(), item.jobId(), item.jobTitle(), item.status(),
                item.appliedAt().toInstant(ZoneOffset.UTC));
    }
}
