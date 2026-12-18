package com.talenthub.application.persistence;

import com.talenthub.application.persistence.JobApplication.Status;
import java.time.LocalDateTime;

public record RecruiterApplicationListItem(Long id, Long jobId, String jobTitle, String candidateName,
                                           Status status, LocalDateTime appliedAt) {
}
