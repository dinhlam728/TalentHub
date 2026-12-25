package com.talenthub.modules.profile.repository;

import com.talenthub.modules.profile.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SkillRepository extends JpaRepository<Skill, Long> {
}
