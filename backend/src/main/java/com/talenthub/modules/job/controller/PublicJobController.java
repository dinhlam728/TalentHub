package com.talenthub.modules.job.controller;

import com.talenthub.common.dto.PageResponse;
import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import com.talenthub.common.validation.PageRequests;
import com.talenthub.modules.job.dto.response.JobResponse;
import com.talenthub.modules.job.entity.Job.EmploymentType;
import com.talenthub.modules.job.entity.Job.ExperienceLevel;
import com.talenthub.modules.job.service.JobService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.util.Map;
import java.util.Set;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
class PublicJobController {

    private static final Set<String> PUBLIC_SORT_FIELDS = Set.of("publishedAt", "deadlineAt", "title");

    private final JobService jobs;

    PublicJobController(JobService jobs) {
        this.jobs = jobs;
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
        Pageable pageable = PageRequests.of(page, size, publicSort(sort));
        return PageResponse.from(jobs.searchPublic(q, location, experienceLevel, employmentType, pageable)
                .map(JobResponse::from));
    }

    @GetMapping("/jobs/{jobId}")
    JobResponse getPublic(@PathVariable long jobId) {
        return JobResponse.from(jobs.getPublic(jobId));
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
