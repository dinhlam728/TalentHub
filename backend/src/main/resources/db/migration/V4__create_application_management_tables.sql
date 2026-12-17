CREATE TABLE applications (
    id BIGINT NOT NULL AUTO_INCREMENT,
    job_id BIGINT NOT NULL,
    candidate_id BIGINT NOT NULL,
    status VARCHAR(16) COLLATE utf8mb4_0900_bin NOT NULL DEFAULT 'APPLIED',
    applied_at DATETIME(6) NOT NULL,
    profile_snapshot JSON NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_applications_job_candidate UNIQUE (job_id, candidate_id),
    INDEX idx_applications_candidate_applied (candidate_id, applied_at DESC, id DESC),
    INDEX idx_applications_job_applied (job_id, applied_at DESC, id DESC),
    CONSTRAINT fk_applications_job FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE RESTRICT,
    CONSTRAINT fk_applications_candidate FOREIGN KEY (candidate_id) REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT chk_applications_status CHECK (
        status IN ('APPLIED', 'SCREENING', 'INTERVIEW', 'HIRED', 'REJECTED', 'WITHDRAWN')
    ),
    CONSTRAINT chk_applications_snapshot_object CHECK (JSON_TYPE(profile_snapshot) = 'OBJECT')
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4;

CREATE TABLE application_status_history (
    id BIGINT NOT NULL AUTO_INCREMENT,
    application_id BIGINT NOT NULL,
    actor_id BIGINT NOT NULL,
    old_status VARCHAR(16) COLLATE utf8mb4_0900_bin,
    new_status VARCHAR(16) COLLATE utf8mb4_0900_bin NOT NULL,
    changed_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_application_history_changed (application_id, changed_at, id),
    INDEX idx_application_history_actor (actor_id),
    CONSTRAINT fk_application_history_application FOREIGN KEY (application_id) REFERENCES applications (id) ON DELETE RESTRICT,
    CONSTRAINT fk_application_history_actor FOREIGN KEY (actor_id) REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT chk_application_history_old_status CHECK (
        old_status IN ('APPLIED', 'SCREENING', 'INTERVIEW', 'HIRED', 'REJECTED', 'WITHDRAWN')
    ),
    CONSTRAINT chk_application_history_new_status CHECK (
        new_status IN ('APPLIED', 'SCREENING', 'INTERVIEW', 'HIRED', 'REJECTED', 'WITHDRAWN')
    ),
    CONSTRAINT chk_application_history_status_change CHECK (
        (old_status IS NULL AND new_status = 'APPLIED')
        OR (old_status IS NOT NULL AND new_status <> 'APPLIED' AND old_status <> new_status)
    )
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4;
