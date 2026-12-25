package com.talenthub.modules.profile.entity;

import com.talenthub.modules.auth.entity.UserAccount;
import com.talenthub.modules.profile.dto.request.ProfileInput;
import com.talenthub.modules.profile.dto.response.ProfileResponse;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "candidate_profiles")
public class CandidateProfile {

    @Id
    @Column(name = "user_id")
    private Long userId;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private UserAccount account;

    private String fullName;
    private String contactEmail;
    private String professionalTitle;
    private String phone;
    private String summary;
    private String experience;
    private String education;
    private String cvUrl;
    private String portfolioUrl;

    @ManyToMany
    @JoinTable(name = "candidate_skills",
            joinColumns = @JoinColumn(name = "profile_id"),
            inverseJoinColumns = @JoinColumn(name = "skill_id"))
    private Set<Skill> skills = new HashSet<>();

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    protected CandidateProfile() {
    }

    public CandidateProfile(UserAccount account, LocalDateTime now) {
        this.account = account;
        this.createdAt = now;
    }

    public void replace(ProfileInput input, Set<Skill> selectedSkills, LocalDateTime now) {
        fullName = input.fullName();
        contactEmail = input.contactEmail();
        professionalTitle = input.professionalTitle();
        phone = input.phone();
        summary = input.summary();
        experience = input.experience();
        education = input.education();
        cvUrl = input.cvUrl();
        portfolioUrl = input.portfolioUrl();
        skills.retainAll(selectedSkills);
        skills.addAll(selectedSkills);
        updatedAt = now;
    }

    public ProfileResponse toResponse() {
        List<Long> skillIds = skills.stream().map(Skill::id).sorted().toList();
        return new ProfileResponse(fullName, contactEmail, professionalTitle, phone, summary,
                experience, education, cvUrl, portfolioUrl, skillIds,
                createdAt.toInstant(ZoneOffset.UTC), updatedAt.toInstant(ZoneOffset.UTC));
    }

    public List<String> skillNames() {
        return skills.stream().map(Skill::name).sorted().toList();
    }
}
