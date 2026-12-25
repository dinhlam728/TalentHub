package com.talenthub.modules.job.specification;

import com.talenthub.modules.job.entity.Job;
import com.talenthub.modules.job.entity.Job.EmploymentType;
import com.talenthub.modules.job.entity.Job.ExperienceLevel;
import com.talenthub.modules.job.entity.Job.Status;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;

public final class JobSpecifications {

    private JobSpecifications() {
    }

    public static Specification<Job> publicSearch(LocalDateTime now, String keyword, String location,
                                                   ExperienceLevel level, EmploymentType type) {
        return (root, query, cb) -> {
            var filters = new ArrayList<Predicate>();
            filters.add(cb.equal(root.get("status"), Status.PUBLISHED));
            filters.add(cb.greaterThan(root.<LocalDateTime>get("deadlineAt"), now));
            if (keyword != null && !keyword.isBlank()) {
                String pattern = contains(keyword);
                filters.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern, '!'),
                        cb.like(cb.lower(root.get("description")), pattern, '!'),
                        cb.like(cb.lower(root.get("requirements")), pattern, '!'),
                        cb.like(cb.lower(root.get("requiredSkills")), pattern, '!')));
            }
            if (location != null && !location.isBlank()) {
                filters.add(cb.like(cb.lower(root.get("location")), contains(location), '!'));
            }
            if (level != null) {
                filters.add(cb.equal(root.get("experienceLevel"), level));
            }
            if (type != null) {
                filters.add(cb.equal(root.get("employmentType"), type));
            }
            return cb.and(filters.toArray(Predicate[]::new));
        };
    }

    private static String contains(String input) {
        return "%" + input.strip().toLowerCase(Locale.ROOT)
                .replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
    }
}
