package com.talenthub.modules.job.controller;

import com.talenthub.common.dto.PageResponse;
import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import com.talenthub.common.validation.PageRequests;
import com.talenthub.modules.auth.entity.AccountRole;
import com.talenthub.modules.auth.service.AuthService;
import com.talenthub.modules.job.dto.request.JobDraft;
import com.talenthub.modules.job.dto.response.JobResponse;
import com.talenthub.modules.job.service.JobService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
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
import tools.jackson.databind.node.ObjectNode;

@RestController
@RequestMapping("/api/v1")
class RecruiterJobController {

    private static final Sort RECRUITER_SORT = Sort.by(Sort.Direction.DESC, "updatedAt", "id");

    private final JobService jobs;
    private final AuthService auth;

    RecruiterJobController(JobService jobs, AuthService auth) {
        this.jobs = jobs;
        this.auth = auth;
    }

    @GetMapping("/recruiter/jobs")
    PageResponse<JobResponse> listOwned(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size
    ) {
        long recruiterId = recruiterId(jwt);
        var pagination = PageRequests.of(page, size, RECRUITER_SORT);
        return PageResponse.from(jobs.listOwned(recruiterId, pagination)
                .map(JobResponse::from));
    }

    @GetMapping("/recruiter/jobs/{jobId}")
    JobResponse getOwned(@AuthenticationPrincipal Jwt jwt, @PathVariable long jobId) {
        return JobResponse.from(jobs.getOwned(recruiterId(jwt), jobId));
    }

    @PostMapping("/recruiter/jobs")
    @ResponseStatus(HttpStatus.CREATED)
    JobResponse create(@AuthenticationPrincipal Jwt jwt, @RequestBody JobDraft draft) {
        return JobResponse.from(jobs.create(recruiterId(jwt), draft));
    }

    @PatchMapping("/recruiter/jobs/{jobId}")
    JobResponse edit(@AuthenticationPrincipal Jwt jwt, @PathVariable long jobId, @RequestBody ObjectNode patch) {
        return JobResponse.from(jobs.edit(recruiterId(jwt), jobId, patch));
    }

    @PostMapping("/recruiter/jobs/{jobId}/publish")
    JobResponse publish(@AuthenticationPrincipal Jwt jwt, @PathVariable long jobId) {
        return JobResponse.from(jobs.publish(recruiterId(jwt), jobId));
    }

    @PostMapping("/recruiter/jobs/{jobId}/close")
    JobResponse close(@AuthenticationPrincipal Jwt jwt, @PathVariable long jobId) {
        return JobResponse.from(jobs.close(recruiterId(jwt), jobId));
    }

    private long recruiterId(Jwt jwt) {
        var account = auth.currentUser(jwt.getSubject());
        if (account.role() != AccountRole.RECRUITER) {
            throw new ApiException(ErrorCode.FORBIDDEN);
        }
        return account.id();
    }
}
