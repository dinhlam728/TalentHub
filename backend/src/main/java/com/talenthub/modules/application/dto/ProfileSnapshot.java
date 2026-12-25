package com.talenthub.modules.application.dto;

import com.talenthub.modules.profile.dto.response.ProfileResponse;
import java.util.List;

public record ProfileSnapshot(
        String fullName,
        String contactEmail,
        String professionalTitle,
        String phone,
        String summary,
        String experience,
        String education,
        String cvUrl,
        String portfolioUrl,
        List<String> skills
) {
    public ProfileSnapshot {
        skills = List.copyOf(skills);
    }

    public static ProfileSnapshot from(ProfileResponse profile, List<String> skillNames, String submittedCvUrl) {
        return new ProfileSnapshot(profile.fullName(), profile.contactEmail(), profile.professionalTitle(),
                profile.phone(), profile.summary(), profile.experience(), profile.education(), submittedCvUrl,
                profile.portfolioUrl(), skillNames);
    }
}
