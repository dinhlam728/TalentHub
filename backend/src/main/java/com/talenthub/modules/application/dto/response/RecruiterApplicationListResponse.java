package com.talenthub.modules.application.dto.response;

import com.talenthub.modules.application.dto.projection.RecruiterApplicationListItem;
import com.talenthub.modules.application.entity.JobApplication.Status;
import java.time.Instant;
import java.time.ZoneOffset;

public record RecruiterApplicationListResponse(
        Long id, long jobId, String jobTitle, String candidateName,
        Status status, Instant appliedAt
) {
    public static RecruiterApplicationListResponse from(RecruiterApplicationListItem item) {
        return new RecruiterApplicationListResponse(item.id(), item.jobId(), item.jobTitle(), item.candidateName(),
                item.status(), item.appliedAt().toInstant(ZoneOffset.UTC));
    }
}
