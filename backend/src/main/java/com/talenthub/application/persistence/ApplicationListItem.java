package com.talenthub.application.persistence;

import com.talenthub.application.persistence.JobApplication.Status;
import java.time.LocalDateTime;

public record ApplicationListItem(Long id, Long jobId, Status status, LocalDateTime appliedAt) {
}
