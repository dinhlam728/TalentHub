package com.talenthub.profile.service;

import com.talenthub.auth.persistence.UserAccountRepository;
import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import com.talenthub.profile.ProfileInput;
import com.talenthub.profile.ProfileResponse;
import com.talenthub.profile.persistence.CandidateProfile;
import com.talenthub.profile.persistence.CandidateProfileRepository;
import com.talenthub.profile.persistence.SkillRepository;
import java.net.URI;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ProfileService {

    private final CandidateProfileRepository profiles;
    private final SkillRepository skills;
    private final UserAccountRepository accounts;

    ProfileService(CandidateProfileRepository profiles, SkillRepository skills, UserAccountRepository accounts) {
        this.profiles = profiles;
        this.skills = skills;
        this.accounts = accounts;
    }

    public ProfileResponse get(long candidateId) {
        return profiles.findById(candidateId).map(CandidateProfile::toResponse)
                .orElseThrow(() -> new ApiException(ErrorCode.PROFILE_NOT_FOUND));
    }

    @Transactional
    public SavedProfile save(long candidateId, ProfileInput input) {
        validateUrl("cvUrl", input.cvUrl(), true);
        validateUrl("portfolioUrl", input.portfolioUrl(), false);

        // Lock the existing account row so concurrent first saves serialize as well.
        var account = accounts.findForUpdateById(candidateId)
                .orElseThrow(() -> new ApiException(ErrorCode.INVALID_TOKEN));
        var requestedIds = new HashSet<>(input.skillIds());
        var selectedSkills = new HashSet<>(skills.findAllById(requestedIds));
        if (selectedSkills.size() != requestedIds.size()) {
            throw new ApiException(ErrorCode.VALIDATION_ERROR, Map.of("skillIds", "A skill does not exist."));
        }

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC).truncatedTo(ChronoUnit.MICROS);
        var existing = profiles.findById(candidateId);
        var profile = existing.orElseGet(() -> new CandidateProfile(account, now));
        profile.replace(input, selectedSkills, now);
        if (existing.isEmpty()) {
            return new SavedProfile(profiles.save(profile).toResponse(), true);
        }
        return new SavedProfile(profile.toResponse(), false);
    }

    public Page<SkillItem> listSkills(Pageable page) {
        return skills.findAll(page).map(skill -> new SkillItem(skill.id(), skill.name()));
    }

    private static void validateUrl(String field, String value, boolean httpsOnly) {
        if (value == null) {
            return;
        }
        try {
            URI uri = URI.create(value);
            boolean allowedScheme = "https".equalsIgnoreCase(uri.getScheme())
                    || (!httpsOnly && "http".equalsIgnoreCase(uri.getScheme()));
            if (allowedScheme && uri.getHost() != null && uri.getRawUserInfo() == null && uri.getPort() <= 65535) {
                return;
            }
        } catch (IllegalArgumentException ignored) {
            // Invalid URI syntax uses the same field error as an unsupported URL.
        }
        String message = httpsOnly ? "Use a valid HTTPS URL." : "Use a valid HTTP or HTTPS URL.";
        throw new ApiException(ErrorCode.VALIDATION_ERROR, Map.of(field, message));
    }

    public record SavedProfile(ProfileResponse profile, boolean created) {
    }

    public record SkillItem(Long id, String name) {
    }
}
