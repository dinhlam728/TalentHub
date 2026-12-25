package com.talenthub.modules.job.service;

import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import com.talenthub.modules.job.dto.request.JobDraft;
import com.talenthub.modules.job.entity.Job;
import com.talenthub.modules.job.entity.Job.EmploymentType;
import com.talenthub.modules.job.entity.Job.ExperienceLevel;
import com.talenthub.modules.job.entity.Job.Status;
import com.talenthub.modules.job.repository.JobRepository;
import com.talenthub.modules.job.specification.JobSpecifications;
import jakarta.validation.Validator;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

@Service
@Transactional(readOnly = true)
public class JobService {

    private static final Instant MIN_DEADLINE = Instant.parse("1000-01-01T00:00:00Z");
    private static final Instant MAX_DEADLINE = Instant.parse("9999-12-31T23:59:59.499999Z");
    private static final Set<String> EDITABLE_FIELDS = Set.of("title", "description", "requirements",
            "requiredSkills", "location", "experienceLevel", "employmentType", "salaryMin", "salaryMax", "deadlineAt");

    private final JobRepository jobs;
    private final ObjectMapper json;
    private final Validator validator;

    JobService(JobRepository jobs, ObjectMapper json, Validator validator) {
        this.jobs = jobs;
        this.json = json;
        this.validator = validator;
    }

    @Transactional
    public Job create(long recruiterId, JobDraft draft) {
        validateDraft(draft);
        return jobs.save(new Job(recruiterId, draft, now()));
    }

    @Transactional
    public Job edit(long recruiterId, long jobId, ObjectNode patch) {
        Job job = ownedForUpdate(recruiterId, jobId);
        requireStatus(job, Status.DRAFT);
        JobDraft draft = merge(job.draft(), patch);
        validateDraft(draft);
        job.edit(draft, now());
        return job;
    }

    @Transactional
    public Job publish(long recruiterId, long jobId) {
        Job job = ownedForUpdate(recruiterId, jobId);
        requireStatus(job, Status.DRAFT);
        LocalDateTime now = now();
        validateForPublishing(job, now);
        job.publish(now);
        return job;
    }

    @Transactional
    public Job close(long recruiterId, long jobId) {
        Job job = ownedForUpdate(recruiterId, jobId);
        requireStatus(job, Status.PUBLISHED);
        job.close(now());
        return job;
    }

    public Job getOwned(long recruiterId, long jobId) {
        return jobs.findByIdAndRecruiterId(jobId, recruiterId).orElseThrow(JobService::notFound);
    }

    public Page<Job> listOwned(long recruiterId, Pageable pageable) {
        return jobs.findByRecruiterId(recruiterId, pageable);
    }

    public Job getPublic(long jobId) {
        return jobs.findByIdAndStatusAndDeadlineAtAfter(jobId, Status.PUBLISHED, now())
                .orElseThrow(JobService::notFound);
    }

    public Page<Job> searchPublic(String q, String location, ExperienceLevel level, EmploymentType type,
                                  Pageable pageable) {
        return jobs.findAll(JobSpecifications.publicSearch(now(), q, location, level, type), pageable);
    }

    private Job ownedForUpdate(long recruiterId, long jobId) {
        return jobs.findForUpdateByIdAndRecruiterId(jobId, recruiterId).orElseThrow(JobService::notFound);
    }

    private JobDraft merge(JobDraft current, ObjectNode patch) {
        ObjectNode merged = json.valueToTree(current);
        // Omitted fields keep their value. An explicit null can clear an optional field.
        for (var field : patch.properties()) {
            if (!EDITABLE_FIELDS.contains(field.getKey())) {
                throw new ApiException(ErrorCode.VALIDATION_ERROR, Map.of(field.getKey(), "Field cannot be edited."));
            }
            merged.set(field.getKey(), field.getValue());
        }
        try {
            return json.treeToValue(merged, JobDraft.class);
        } catch (JacksonException exception) {
            throw new ApiException(ErrorCode.INVALID_REQUEST);
        }
    }

    private void validateDraft(JobDraft draft) {
        Map<String, String> errors = new LinkedHashMap<>();
        for (var violation : validator.validate(draft)) {
            errors.putIfAbsent(violation.getPropertyPath().toString(), violation.getMessage());
        }
        if (draft.salaryMin() != null && draft.salaryMax() != null
                && draft.salaryMin().compareTo(draft.salaryMax()) > 0) {
            errors.putIfAbsent("salaryMax", "Salary maximum must be at least the salary minimum.");
        }
        if (draft.deadlineAt() != null
                && (draft.deadlineAt().isBefore(MIN_DEADLINE) || draft.deadlineAt().isAfter(MAX_DEADLINE))) {
            errors.put("deadlineAt", "Deadline is outside the supported date range.");
        }
        if (!errors.isEmpty()) {
            throw new ApiException(ErrorCode.VALIDATION_ERROR, errors);
        }
    }

    private static void validateForPublishing(Job job, LocalDateTime now) {
        JobDraft draft = job.draft();
        Map<String, String> errors = new LinkedHashMap<>();
        required(errors, "title", draft.title());
        required(errors, "description", draft.description());
        required(errors, "requirements", draft.requirements());
        required(errors, "location", draft.location());
        required(errors, "experienceLevel", draft.experienceLevel());
        required(errors, "employmentType", draft.employmentType());
        if (job.deadlineAt() == null || !job.deadlineAt().isAfter(now)) {
            errors.put("deadlineAt", "Deadline must be in the future.");
        }
        if (!errors.isEmpty()) {
            throw new ApiException(ErrorCode.JOB_NOT_READY, errors);
        }
    }

    private static void required(Map<String, String> errors, String field, Object value) {
        if (value == null) {
            errors.put(field, "Required before publishing.");
        }
    }

    private static void requireStatus(Job job, Status expected) {
        if (job.status() != expected) {
            throw new ApiException(ErrorCode.INVALID_JOB_STATE);
        }
    }

    private static ApiException notFound() {
        return new ApiException(ErrorCode.JOB_NOT_FOUND);
    }

    private static LocalDateTime now() {
        return LocalDateTime.now(ZoneOffset.UTC).truncatedTo(ChronoUnit.MICROS);
    }
}
