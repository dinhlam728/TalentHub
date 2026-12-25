package com.talenthub.modules.profile.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.List;

public record ProfileInput(
        @Size(max = 120) String fullName,
        @Email @Size(max = 254) String contactEmail,
        @Size(max = 120) String professionalTitle,
        @Size(max = 32) String phone,
        @Size(max = 16_383) String summary,
        @Size(max = 16_383) String experience,
        @Size(max = 16_383) String education,
        @Size(max = 2048) String cvUrl,
        @Size(max = 2048) String portfolioUrl,
        @NotNull List<@NotNull @Positive Long> skillIds
) {
    public ProfileInput {
        fullName = normalize(fullName);
        contactEmail = normalize(contactEmail);
        professionalTitle = normalize(professionalTitle);
        phone = normalize(phone);
        summary = normalize(summary);
        experience = normalize(experience);
        education = normalize(education);
        cvUrl = normalize(cvUrl);
        portfolioUrl = normalize(portfolioUrl);
    }

    private static String normalize(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }
}
