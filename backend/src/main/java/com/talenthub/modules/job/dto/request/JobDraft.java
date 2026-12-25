package com.talenthub.modules.job.dto.request;

import com.talenthub.modules.job.entity.Job.EmploymentType;
import com.talenthub.modules.job.entity.Job.ExperienceLevel;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;

public record JobDraft(
        @NotBlank @Size(max = 200) String title,
        @Size(max = 16_383) String description,
        @Size(max = 16_383) String requirements,
        @Size(max = 16_383) String requiredSkills,
        @Size(max = 150) String location,
        ExperienceLevel experienceLevel,
        EmploymentType employmentType,
        @PositiveOrZero @Digits(integer = 15, fraction = 0) BigDecimal salaryMin,
        @PositiveOrZero @Digits(integer = 15, fraction = 0) BigDecimal salaryMax,
        Instant deadlineAt
) {
    public JobDraft {
        title = normalize(title);
        description = normalize(description);
        requirements = normalize(requirements);
        requiredSkills = normalize(requiredSkills);
        location = normalize(location);
    }

    private static String normalize(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }
}
