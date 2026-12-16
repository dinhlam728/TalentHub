package com.talenthub.job.api;

import com.talenthub.job.persistence.Job;
import java.math.BigDecimal;
import java.time.Instant;

record JobResponse(
        long jobId,
        String title,
        String description,
        String requirements,
        String requiredSkills,
        String location,
        Job.ExperienceLevel experienceLevel,
        Job.EmploymentType employmentType,
        BigDecimal salaryMin,
        BigDecimal salaryMax,
        Instant deadlineAt,
        Job.Status status,
        Instant publishedAt,
        Instant createdAt,
        Instant updatedAt
) {
    static JobResponse from(Job job) {
        var draft = job.draft();
        return new JobResponse(job.id(), draft.title(), draft.description(), draft.requirements(),
                draft.requiredSkills(), draft.location(), draft.experienceLevel(), draft.employmentType(),
                draft.salaryMin(), draft.salaryMax(), draft.deadlineAt(), job.status(), job.publishedAt(),
                job.createdAt(), job.updatedAt());
    }
}
