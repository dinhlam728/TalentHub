package com.talenthub.modules.profile.controller;

import com.talenthub.common.dto.PageResponse;
import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import com.talenthub.common.validation.PageRequests;
import com.talenthub.modules.auth.entity.AccountRole;
import com.talenthub.modules.auth.service.AuthService;
import com.talenthub.modules.profile.dto.request.ProfileInput;
import com.talenthub.modules.profile.dto.response.ProfileResponse;
import com.talenthub.modules.profile.dto.response.SkillItem;
import com.talenthub.modules.profile.service.ProfileService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.net.URI;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
class ProfileController {

    private final AuthService auth;
    private final ProfileService profiles;

    ProfileController(AuthService auth, ProfileService profiles) {
        this.auth = auth;
        this.profiles = profiles;
    }

    @GetMapping("/me/profile")
    ProfileResponse get(@AuthenticationPrincipal Jwt jwt) {
        return profiles.get(candidateId(jwt));
    }

    @PutMapping("/me/profile")
    ResponseEntity<ProfileResponse> save(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ProfileInput input) {
        var saved = profiles.save(candidateId(jwt), input);
        if (saved.created()) {
            return ResponseEntity.created(URI.create("/api/v1/me/profile")).body(saved.profile());
        }
        return ResponseEntity.ok(saved.profile());
    }

    @GetMapping("/skills")
    PageResponse<SkillItem> listSkills(@AuthenticationPrincipal Jwt jwt,
                                     @RequestParam(defaultValue = "0") @Min(0) int page,
                                     @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        candidateId(jwt);
        var pagination = PageRequests.of(page, size, Sort.by("name", "id"));
        return PageResponse.from(profiles.listSkills(pagination));
    }

    private long candidateId(Jwt jwt) {
        var account = auth.currentUser(jwt.getSubject());
        if (account.role() != AccountRole.CANDIDATE) {
            throw new ApiException(ErrorCode.FORBIDDEN);
        }
        return account.id();
    }
}
