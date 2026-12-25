package com.talenthub.modules.application.dto.projection;

import com.talenthub.modules.application.entity.JobApplication.Status;
import java.time.LocalDateTime;

public record ApplicationListItem(Long id, Long jobId, String jobTitle, Status status, LocalDateTime appliedAt) {
}
