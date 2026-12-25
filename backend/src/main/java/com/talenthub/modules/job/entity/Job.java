package com.talenthub.modules.job.entity;

import com.talenthub.modules.job.dto.request.JobDraft;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "jobs")
public class Job {

    public enum Status { DRAFT, PUBLISHED, CLOSED }
    public enum ExperienceLevel { ENTRY_LEVEL, MID_LEVEL, SENIOR }
    public enum EmploymentType { FULL_TIME, PART_TIME, CONTRACT, INTERNSHIP }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "recruiter_id", nullable = false, updatable = false)
    private Long recruiterId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String requirements;

    @Column(name = "required_skills", columnDefinition = "TEXT")
    private String requiredSkills;

    @Column(length = 150)
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(name = "experience_level", length = 24)
    private ExperienceLevel experienceLevel;

    @Enumerated(EnumType.STRING)
    @Column(name = "employment_type", length = 24)
    private EmploymentType employmentType;

    @Column(name = "salary_min", precision = 15, scale = 0)
    private BigDecimal salaryMin;

    @Column(name = "salary_max", precision = 15, scale = 0)
    private BigDecimal salaryMax;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Status status;

    @Column(name = "deadline_at")
    private LocalDateTime deadlineAt;

    @Column(name = "published_at")
    private LocalDateTime publishedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    protected Job() {
    }

    public Job(long recruiterId, JobDraft draft, LocalDateTime now) {
        this.recruiterId = recruiterId;
        this.status = Status.DRAFT;
        this.createdAt = now;
        edit(draft, now);
    }

    public void edit(JobDraft draft, LocalDateTime now) {
        title = draft.title();
        description = draft.description();
        requirements = draft.requirements();
        requiredSkills = draft.requiredSkills();
        location = draft.location();
        experienceLevel = draft.experienceLevel();
        employmentType = draft.employmentType();
        salaryMin = draft.salaryMin();
        salaryMax = draft.salaryMax();
        deadlineAt = draft.deadlineAt() == null ? null
                : LocalDateTime.ofInstant(draft.deadlineAt().truncatedTo(ChronoUnit.MICROS), ZoneOffset.UTC);
        updatedAt = now;
    }

    public void publish(LocalDateTime now) {
        status = Status.PUBLISHED;
        publishedAt = now;
        updatedAt = now;
    }

    public void close(LocalDateTime now) {
        status = Status.CLOSED;
        updatedAt = now;
    }

    public JobDraft draft() {
        return new JobDraft(title, description, requirements, requiredSkills, location,
                experienceLevel, employmentType, salaryMin, salaryMax, asInstant(deadlineAt));
    }

    public long id() {
        return id;
    }

    public Status status() {
        return status;
    }

    public LocalDateTime deadlineAt() {
        return deadlineAt;
    }

    public Instant publishedAt() {
        return asInstant(publishedAt);
    }

    public Instant createdAt() {
        return asInstant(createdAt);
    }

    public Instant updatedAt() {
        return asInstant(updatedAt);
    }

    private static Instant asInstant(LocalDateTime time) {
        return time == null ? null : time.toInstant(ZoneOffset.UTC);
    }
}
