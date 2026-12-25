package com.talenthub.modules.application.service;

import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import com.talenthub.common.validation.WebUrls;
import com.talenthub.modules.application.dto.ApplicationDetail;
import com.talenthub.modules.application.dto.ProfileSnapshot;
import com.talenthub.modules.application.dto.projection.ApplicationListItem;
import com.talenthub.modules.application.dto.projection.ApplicationWithJobTitle;
import com.talenthub.modules.application.dto.projection.RecruiterApplicationListItem;
import com.talenthub.modules.application.entity.ApplicationStatusHistory;
import com.talenthub.modules.application.entity.JobApplication;
import com.talenthub.modules.application.entity.JobApplication.Status;
import com.talenthub.modules.application.repository.ApplicationStatusHistoryRepository;
import com.talenthub.modules.application.repository.JobApplicationRepository;
import com.talenthub.modules.job.entity.Job;
import com.talenthub.modules.job.repository.JobRepository;
import com.talenthub.modules.profile.dto.response.ProfileResponse;
import com.talenthub.modules.profile.repository.CandidateProfileRepository;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ApplicationService {

    private final JobRepository jobs;
    private final CandidateProfileRepository profiles;
    private final JobApplicationRepository applications;
    private final ApplicationStatusHistoryRepository history;

    ApplicationService(JobRepository jobs, CandidateProfileRepository profiles,
                       JobApplicationRepository applications, ApplicationStatusHistoryRepository history) {
        this.jobs = jobs;
        this.profiles = profiles;
        this.applications = applications;
        this.history = history;
    }

    @Transactional(readOnly = true)
    public Page<ApplicationListItem> listForCandidate(long candidateId, Pageable pageable) {
        return applications.findByCandidateId(candidateId, pageable);
    }

    @Transactional(readOnly = true)
    public Page<RecruiterApplicationListItem> listForRecruiter(long recruiterId, Long jobId, Status status, Pageable pageable) {
        return applications.findForRecruiter(recruiterId, jobId, status, pageable);
    }

    @Transactional(readOnly = true)
    public ApplicationDetail getForCandidate(long id, long candidateId) {
        var application = applications.findDetailByIdAndCandidateId(id, candidateId)
                .orElseThrow(() -> new ApiException(ErrorCode.APPLICATION_NOT_FOUND));
        return detail(application);
    }

    @Transactional(readOnly = true)
    public ApplicationDetail getForRecruiter(long id, long recruiterId) {
        var application = applications.findDetailByIdForRecruiter(id, recruiterId)
                .orElseThrow(() -> new ApiException(ErrorCode.APPLICATION_NOT_FOUND));
        return detail(application);
    }

    @Transactional
    public JobApplication withdraw(long id, long candidateId) {
        var application = applications.findForUpdateByIdAndCandidateId(id, candidateId)
                .orElseThrow(() -> new ApiException(ErrorCode.APPLICATION_NOT_FOUND));
        if (!application.status().isActive()) {
            throw new ApiException(ErrorCode.INVALID_APPLICATION_STATE);
        }
        return changeStatus(application, candidateId, Status.WITHDRAWN);
    }

    @Transactional
    public JobApplication updateRecruiterStatus(long id, long recruiterId, Status target) {
        var application = applications.findForUpdateByIdForRecruiter(id, recruiterId)
                .orElseThrow(() -> new ApiException(ErrorCode.APPLICATION_NOT_FOUND));
        if (!application.status().canRecruiterChangeTo(target)) {
            throw new ApiException(ErrorCode.INVALID_APPLICATION_STATE);
        }
        return changeStatus(application, recruiterId, target);
    }

    private JobApplication changeStatus(JobApplication application, long actorId, Status target) {
        Status oldStatus = application.status();
        application.changeStatus(target);
        history.save(ApplicationStatusHistory.changed(application.id(), actorId, oldStatus, target, now()));
        return application;
    }

    private ApplicationDetail detail(ApplicationWithJobTitle result) {
        var application = result.application();
        return new ApplicationDetail(application, result.jobTitle(),
                history.findByApplicationIdOrderByChangedAtAscIdAsc(application.id()));
    }

    @Transactional
    public JobApplication submit(long jobId, long candidateId, String cvUrl) {
        if (!WebUrls.isValid(cvUrl, true)) {
            throw new ApiException(ErrorCode.VALIDATION_ERROR, Map.of("cvUrl", "Use a valid HTTPS URL."));
        }

        // Closing a job acquires the same row lock before it changes the status.
        Job job = jobs.findForUpdateById(jobId).orElseThrow(() -> new ApiException(ErrorCode.JOB_NOT_FOUND));
        if (job.status() == Job.Status.DRAFT) {
            throw new ApiException(ErrorCode.JOB_NOT_FOUND);
        }
        if (applications.existsByJobIdAndCandidateId(jobId, candidateId)) {
            throw new ApiException(ErrorCode.ALREADY_APPLIED);
        }
        LocalDateTime now = now();
        if (job.status() != Job.Status.PUBLISHED || !job.deadlineAt().isAfter(now)) {
            throw new ApiException(ErrorCode.JOB_NOT_ACCEPTING_APPLICATIONS);
        }

        var candidateProfile = profiles.findById(candidateId)
                .orElseThrow(() -> new ApiException(ErrorCode.PROFILE_INCOMPLETE));
        ProfileResponse profile = candidateProfile.toResponse();
        validateProfile(profile);
        var snapshot = ProfileSnapshot.from(profile, candidateProfile.skillNames(), cvUrl);

        JobApplication saved = insert(new JobApplication(jobId, candidateId, snapshot, now));
        history.save(ApplicationStatusHistory.submitted(saved.id(), candidateId, now));
        return saved;
    }

    private JobApplication insert(JobApplication application) {
        try {
            return applications.saveAndFlush(application);
        } catch (DataIntegrityViolationException exception) {
            if (exception.getMostSpecificCause() instanceof SQLException sqlException
                    && sqlException.getErrorCode() == 1062) {
                // The only unique value supplied for a new application is the job and candidate pair.
                throw new ApiException(ErrorCode.ALREADY_APPLIED);
            }
            throw exception;
        }
    }

    private static void validateProfile(ProfileResponse profile) {
        Map<String, String> fields = new LinkedHashMap<>();
        requireProfileField(fields, "fullName", profile.fullName());
        requireProfileField(fields, "contactEmail", profile.contactEmail());
        requireProfileField(fields, "professionalTitle", profile.professionalTitle());
        if (!fields.isEmpty()) {
            throw new ApiException(ErrorCode.PROFILE_INCOMPLETE, fields);
        }
    }

    private static void requireProfileField(Map<String, String> fields, String field, String value) {
        if (value == null || value.isBlank()) {
            fields.put(field, "This profile field is required to apply.");
        }
    }

    private static LocalDateTime now() {
        return LocalDateTime.now(ZoneOffset.UTC).truncatedTo(ChronoUnit.MICROS);
    }
}
