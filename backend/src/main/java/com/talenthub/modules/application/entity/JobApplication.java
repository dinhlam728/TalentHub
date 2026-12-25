package com.talenthub.modules.application.entity;

import com.talenthub.modules.application.dto.ProfileSnapshot;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "applications")
public class JobApplication {

    public enum Status {
        APPLIED, SCREENING, INTERVIEW, HIRED, REJECTED, WITHDRAWN;

        public boolean isActive() {
            return this == APPLIED || this == SCREENING || this == INTERVIEW;
        }

        public boolean canRecruiterChangeTo(Status target) {
            if (target == REJECTED) {
                return isActive();
            }
            return switch (this) {
                case APPLIED -> target == SCREENING;
                case SCREENING -> target == INTERVIEW;
                case INTERVIEW -> target == HIRED;
                case HIRED, REJECTED, WITHDRAWN -> false;
            };
        }
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "job_id", nullable = false, updatable = false)
    private Long jobId;

    @Column(name = "candidate_id", nullable = false, updatable = false)
    private Long candidateId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Status status;

    @Column(name = "applied_at", nullable = false, updatable = false)
    private LocalDateTime appliedAt;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "profile_snapshot", nullable = false, updatable = false)
    private ProfileSnapshot profileSnapshot;

    protected JobApplication() {
    }

    public JobApplication(long jobId, long candidateId, ProfileSnapshot profileSnapshot, LocalDateTime appliedAt) {
        this.jobId = jobId;
        this.candidateId = candidateId;
        this.status = Status.APPLIED;
        this.profileSnapshot = profileSnapshot;
        this.appliedAt = appliedAt;
    }

    public Long id() {
        return id;
    }

    public long jobId() {
        return jobId;
    }

    public Status status() {
        return status;
    }

    public void changeStatus(Status newStatus) {
        status = newStatus;
    }

    public Instant appliedAt() {
        return appliedAt.toInstant(ZoneOffset.UTC);
    }

    public ProfileSnapshot profileSnapshot() {
        return profileSnapshot;
    }
}
