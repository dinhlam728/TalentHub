package com.talenthub.modules.profile.service;

import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import com.talenthub.common.validation.WebUrls;
import com.talenthub.modules.auth.repository.UserAccountRepository;
import com.talenthub.modules.profile.dto.SavedProfile;
import com.talenthub.modules.profile.dto.request.ProfileInput;
import com.talenthub.modules.profile.dto.response.ProfileResponse;
import com.talenthub.modules.profile.dto.response.SkillItem;
import com.talenthub.modules.profile.entity.CandidateProfile;
import com.talenthub.modules.profile.repository.CandidateProfileRepository;
import com.talenthub.modules.profile.repository.SkillRepository;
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
        if (value == null || WebUrls.isValid(value, httpsOnly)) {
            return;
        }
        String message = httpsOnly ? "Use a valid HTTPS URL." : "Use a valid HTTP or HTTPS URL.";
        throw new ApiException(ErrorCode.VALIDATION_ERROR, Map.of(field, message));
    }
}
