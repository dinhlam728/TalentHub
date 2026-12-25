package com.talenthub.modules.application.dto.response;

import com.talenthub.modules.application.entity.JobApplication.Status;
import java.time.Instant;

public record HistoryResponse(Long id, Long actorId, Status oldStatus, Status newStatus, Instant changedAt) {
}
