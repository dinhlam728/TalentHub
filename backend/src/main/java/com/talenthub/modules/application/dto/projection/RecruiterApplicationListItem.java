package com.talenthub.modules.application.dto.projection;

import com.talenthub.modules.application.entity.JobApplication.Status;
import java.time.LocalDateTime;

public record RecruiterApplicationListItem(Long id, Long jobId, String jobTitle, String candidateName,
                                           Status status, LocalDateTime appliedAt) {
}
