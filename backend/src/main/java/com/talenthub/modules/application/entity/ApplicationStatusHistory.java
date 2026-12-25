package com.talenthub.modules.application.entity;

import com.talenthub.modules.application.entity.JobApplication.Status;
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

@Entity
@Table(name = "application_status_history")
public class ApplicationStatusHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "application_id", nullable = false, updatable = false)
    private Long applicationId;

    @Column(name = "actor_id", nullable = false, updatable = false)
    private Long actorId;

    @Enumerated(EnumType.STRING)
    @Column(name = "old_status", length = 16, updatable = false)
    private Status oldStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_status", nullable = false, length = 16, updatable = false)
    private Status newStatus;

    @Column(name = "changed_at", nullable = false, updatable = false)
    private LocalDateTime changedAt;

    protected ApplicationStatusHistory() {
    }

    public static ApplicationStatusHistory submitted(long applicationId, long candidateId, LocalDateTime appliedAt) {
        return changed(applicationId, candidateId, null, Status.APPLIED, appliedAt);
    }

    public static ApplicationStatusHistory changed(long applicationId, long actorId, Status oldStatus,
                                                   Status newStatus, LocalDateTime changedAt) {
        var event = new ApplicationStatusHistory();
        event.applicationId = applicationId;
        event.actorId = actorId;
        event.oldStatus = oldStatus;
        event.newStatus = newStatus;
        event.changedAt = changedAt;
        return event;
    }

    public Long id() {
        return id;
    }

    public Long actorId() {
        return actorId;
    }

    public Status oldStatus() {
        return oldStatus;
    }

    public Status newStatus() {
        return newStatus;
    }

    public Instant changedAt() {
        return changedAt.toInstant(ZoneOffset.UTC);
    }
}
