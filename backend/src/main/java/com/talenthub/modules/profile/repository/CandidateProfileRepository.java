package com.talenthub.modules.profile.repository;

import com.talenthub.modules.profile.entity.CandidateProfile;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CandidateProfileRepository extends JpaRepository<CandidateProfile, Long> {
}
