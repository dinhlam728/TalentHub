package com.talenthub.modules.application.controller;

import com.talenthub.common.dto.PageResponse;
import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import com.talenthub.common.validation.PageRequests;
import com.talenthub.modules.application.dto.request.SubmitRequest;
import com.talenthub.modules.application.dto.request.UpdateStatusRequest;
import com.talenthub.modules.application.dto.response.ApplicationDetailResponse;
import com.talenthub.modules.application.dto.response.ApplicationResponse;
import com.talenthub.modules.application.dto.response.CandidateApplicationListResponse;
import com.talenthub.modules.application.dto.response.RecruiterApplicationListResponse;
import com.talenthub.modules.application.entity.JobApplication;
import com.talenthub.modules.application.entity.JobApplication.Status;
import com.talenthub.modules.application.service.ApplicationService;
import com.talenthub.modules.auth.entity.AccountRole;
import com.talenthub.modules.auth.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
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
        long candidateId = actorId(jwt, AccountRole.CANDIDATE);
        var pagination = PageRequests.of(page, size, APPLICATION_ORDER);
        return PageResponse.from(applications.listForCandidate(candidateId, pagination)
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
        var pagination = PageRequests.of(page, size, APPLICATION_ORDER);
        return PageResponse.from(applications.listForRecruiter(recruiterId, jobId, status, pagination)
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
}
