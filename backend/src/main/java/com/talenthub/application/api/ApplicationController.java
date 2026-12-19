package com.talenthub.application.api;

import com.talenthub.application.persistence.ApplicationListItem;
import com.talenthub.application.persistence.JobApplication;
import com.talenthub.application.persistence.JobApplication.Status;
import com.talenthub.application.persistence.ProfileSnapshot;
import com.talenthub.application.persistence.RecruiterApplicationListItem;
import com.talenthub.application.service.ApplicationService;
import com.talenthub.application.service.ApplicationService.ApplicationDetail;
import com.talenthub.auth.persistence.AccountRole;
import com.talenthub.auth.service.AuthService;
import com.talenthub.common.api.PageResponse;
import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
class ApplicationController {

    private static final Sort APPLICATION_ORDER = Sort.by(Sort.Direction.DESC, "appliedAt", "id");

    private final AuthService auth;
    private final ApplicationService applications;

    ApplicationController(AuthService auth, ApplicationService applications) {
        this.auth = auth;
        this.applications = applications;
    }

    @PostMapping("/jobs/{jobId}/applications")
    @ResponseStatus(HttpStatus.CREATED)
    ApplicationResponse submit(@AuthenticationPrincipal Jwt jwt, @PathVariable long jobId,
                               @Valid @RequestBody SubmitRequest request) {
        JobApplication application = applications.submit(jobId, actorId(jwt, AccountRole.CANDIDATE), request.cvUrl());
        return ApplicationResponse.from(application);
    }

    @GetMapping("/me/applications")
    PageResponse<CandidateApplicationListResponse> listMine(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size
    ) {
        return PageResponse.from(applications.listForCandidate(actorId(jwt, AccountRole.CANDIDATE), pageRequest(page, size))
                .map(CandidateApplicationListResponse::from));
    }

    @GetMapping("/me/applications/{applicationId}")
    ApplicationDetailResponse getMine(@AuthenticationPrincipal Jwt jwt, @PathVariable long applicationId) {
        return ApplicationDetailResponse.from(applications.getForCandidate(applicationId, actorId(jwt, AccountRole.CANDIDATE)));
    }

    @PostMapping("/me/applications/{applicationId}/withdraw")
    ApplicationResponse withdraw(@AuthenticationPrincipal Jwt jwt, @PathVariable long applicationId) {
        return ApplicationResponse.from(applications.withdraw(applicationId, actorId(jwt, AccountRole.CANDIDATE)));
    }

    @GetMapping("/recruiter/applications")
    PageResponse<RecruiterApplicationListResponse> listForRecruiter(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) @Positive Long jobId,
            @RequestParam(required = false) Status status,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size
    ) {
        long recruiterId = actorId(jwt, AccountRole.RECRUITER);
        return PageResponse.from(applications.listForRecruiter(recruiterId, jobId, status, pageRequest(page, size))
                .map(RecruiterApplicationListResponse::from));
    }

    @GetMapping("/recruiter/applications/{applicationId}")
    ApplicationDetailResponse getForRecruiter(@AuthenticationPrincipal Jwt jwt, @PathVariable long applicationId) {
        return ApplicationDetailResponse.from(applications.getForRecruiter(applicationId, actorId(jwt, AccountRole.RECRUITER)));
    }

    @PatchMapping("/recruiter/applications/{applicationId}/status")
    ApplicationResponse updateStatus(@AuthenticationPrincipal Jwt jwt, @PathVariable long applicationId,
                                     @Valid @RequestBody UpdateStatusRequest request) {
        long recruiterId = actorId(jwt, AccountRole.RECRUITER);
        return ApplicationResponse.from(applications.updateRecruiterStatus(applicationId, recruiterId, request.target()));
    }

    private long actorId(Jwt jwt, AccountRole expectedRole) {
        var account = auth.currentUser(jwt.getSubject());
        if (account.role() != expectedRole) {
            throw new ApiException(ErrorCode.FORBIDDEN);
        }
        return account.id();
    }

    private static PageRequest pageRequest(int page, int size) {
        var request = PageRequest.of(page, size, APPLICATION_ORDER);
        if (request.getOffset() > Integer.MAX_VALUE) {
            throw new ApiException(ErrorCode.VALIDATION_ERROR, Map.of("page", "Page offset is too large."));
        }
        return request;
    }

    record SubmitRequest(@NotBlank @Size(max = 2048) String cvUrl) {
        SubmitRequest {
            cvUrl = cvUrl == null || cvUrl.isBlank() ? null : cvUrl.strip();
        }
    }

    record UpdateStatusRequest(@NotBlank String status) {
        Status target() {
            try {
                return Status.valueOf(status);
            } catch (IllegalArgumentException exception) {
                throw new ApiException(ErrorCode.VALIDATION_ERROR, Map.of("status", "Use a valid application status."));
            }
        }
    }

    record ApplicationResponse(Long id, long jobId, Status status, Instant appliedAt) {
        static ApplicationResponse from(JobApplication application) {
            return new ApplicationResponse(application.id(), application.jobId(), application.status(), application.appliedAt());
        }
    }

    record CandidateApplicationListResponse(Long id, long jobId, String jobTitle, Status status, Instant appliedAt) {
        static CandidateApplicationListResponse from(ApplicationListItem item) {
            return new CandidateApplicationListResponse(item.id(), item.jobId(), item.jobTitle(), item.status(),
                    item.appliedAt().toInstant(ZoneOffset.UTC));
        }
    }

    record RecruiterApplicationListResponse(Long id, long jobId, String jobTitle, String candidateName,
                                            Status status, Instant appliedAt) {
        static RecruiterApplicationListResponse from(RecruiterApplicationListItem item) {
            return new RecruiterApplicationListResponse(item.id(), item.jobId(), item.jobTitle(), item.candidateName(),
                    item.status(), item.appliedAt().toInstant(ZoneOffset.UTC));
        }
    }

    record ApplicationDetailResponse(Long id, long jobId, String jobTitle, Status status, Instant appliedAt,
                                     ProfileSnapshot profileSnapshot, List<HistoryResponse> history) {
        static ApplicationDetailResponse from(ApplicationDetail result) {
            var application = result.application();
            var events = result.history().stream()
                    .map(event -> new HistoryResponse(event.id(), event.actorId(), event.oldStatus(),
                            event.newStatus(), event.changedAt()))
                    .toList();
            return new ApplicationDetailResponse(application.id(), application.jobId(), result.jobTitle(),
                    application.status(), application.appliedAt(), application.profileSnapshot(), events);
        }
    }

    record HistoryResponse(Long id, Long actorId, Status oldStatus, Status newStatus, Instant changedAt) {
    }
}
