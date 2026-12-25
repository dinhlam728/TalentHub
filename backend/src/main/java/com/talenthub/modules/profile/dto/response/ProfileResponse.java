package com.talenthub.modules.profile.dto.response;

import java.time.Instant;
import java.util.List;

public record ProfileResponse(
        String fullName,
        String contactEmail,
        String professionalTitle,
        String phone,
        String summary,
        String experience,
        String education,
        String cvUrl,
        String portfolioUrl,
        List<Long> skillIds,
        Instant createdAt,
        Instant updatedAt
) {
}
