package com.talenthub.modules.application.dto.response;

import com.talenthub.modules.application.dto.ApplicationDetail;
import com.talenthub.modules.application.dto.ProfileSnapshot;
import com.talenthub.modules.application.entity.JobApplication.Status;
import java.time.Instant;
import java.util.List;

public record ApplicationDetailResponse(
        Long id, long jobId, String jobTitle, Status status, Instant appliedAt,
        ProfileSnapshot profileSnapshot, List<HistoryResponse> history
) {
    public static ApplicationDetailResponse from(ApplicationDetail result) {
        var application = result.application();
        var events = result.history().stream()
                .map(event -> new HistoryResponse(event.id(), event.actorId(), event.oldStatus(),
                        event.newStatus(), event.changedAt()))
                .toList();
        return new ApplicationDetailResponse(application.id(), application.jobId(), result.jobTitle(),
                application.status(), application.appliedAt(), application.profileSnapshot(), events);
    }
}
