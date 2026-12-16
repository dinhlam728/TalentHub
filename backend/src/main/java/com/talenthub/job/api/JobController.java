package com.talenthub.job.api;

import com.talenthub.auth.persistence.AccountRole;
import com.talenthub.auth.service.AuthService;
import com.talenthub.common.api.PageResponse;
import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import com.talenthub.job.JobDraft;
import com.talenthub.job.persistence.Job.EmploymentType;
import com.talenthub.job.persistence.Job.ExperienceLevel;
import com.talenthub.job.service.JobService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.util.Map;
import java.util.Set;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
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
class JobController {

    private static final Set<String> PUBLIC_SORT_FIELDS = Set.of("publishedAt", "deadlineAt", "title");
    private static final Sort RECRUITER_SORT = Sort.by(Sort.Direction.DESC, "updatedAt", "id");

    private final JobService jobs;
    private final AuthService auth;

    JobController(JobService jobs, AuthService auth) {
        this.jobs = jobs;
        this.auth = auth;
    }

    @GetMapping("/jobs")
    PageResponse<JobResponse> listPublic(
            @RequestParam(required = false) @Size(max = 200) String q,
            @RequestParam(required = false) @Size(max = 150) String location,
            @RequestParam(required = false) ExperienceLevel experienceLevel,
            @RequestParam(required = false) EmploymentType employmentType,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size,
            @RequestParam(defaultValue = "publishedAt,desc") String sort
    ) {
        Pageable pageable = pageRequest(page, size, publicSort(sort));
        return PageResponse.from(jobs.searchPublic(q, location, experienceLevel, employmentType, pageable)
                .map(JobResponse::from));
    }

    @GetMapping("/jobs/{jobId}")
    JobResponse getPublic(@PathVariable long jobId) {
        return JobResponse.from(jobs.getPublic(jobId));
    }

    @GetMapping("/recruiter/jobs")
    PageResponse<JobResponse> listOwned(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size
    ) {
        return PageResponse.from(jobs.listOwned(recruiterId(jwt), pageRequest(page, size, RECRUITER_SORT))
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

    private static Pageable pageRequest(int page, int size, Sort sort) {
        var request = PageRequest.of(page, size, sort);
        if (request.getOffset() > Integer.MAX_VALUE) {
            throw new ApiException(ErrorCode.VALIDATION_ERROR, Map.of("page", "Page offset is too large."));
        }
        return request;
    }

    private static Sort publicSort(String input) {
        String[] parts = input.split(",", -1);
        if (parts.length != 2 || !PUBLIC_SORT_FIELDS.contains(parts[0])) {
            throw invalidSort();
        }
        try {
            return Sort.by(Sort.Direction.fromString(parts[1]), parts[0], "id");
        } catch (IllegalArgumentException exception) {
            throw invalidSort();
        }
    }

    private static ApiException invalidSort() {
        return new ApiException(ErrorCode.VALIDATION_ERROR,
                Map.of("sort", "Use publishedAt, deadlineAt or title followed by asc or desc."));
    }
}
