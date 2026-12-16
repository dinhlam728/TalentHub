CREATE TABLE jobs (
    id BIGINT NOT NULL AUTO_INCREMENT,
    recruiter_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    requirements TEXT,
    required_skills TEXT,
    location VARCHAR(150),
    experience_level VARCHAR(24) COLLATE utf8mb4_0900_bin,
    employment_type VARCHAR(24) COLLATE utf8mb4_0900_bin,
    salary_min DECIMAL(15,0),
    salary_max DECIMAL(15,0),
    status VARCHAR(16) COLLATE utf8mb4_0900_bin NOT NULL DEFAULT 'DRAFT',
    deadline_at DATETIME(6),
    published_at DATETIME(6),
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    INDEX idx_jobs_recruiter_updated (recruiter_id, updated_at DESC, id DESC),
    INDEX idx_jobs_status_published (status, published_at DESC, id DESC),
    CONSTRAINT fk_jobs_recruiter FOREIGN KEY (recruiter_id) REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT chk_jobs_experience_level CHECK (experience_level IN ('ENTRY_LEVEL', 'MID_LEVEL', 'SENIOR')),
    CONSTRAINT chk_jobs_employment_type CHECK (employment_type IN ('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP')),
    CONSTRAINT chk_jobs_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'CLOSED')),
    CONSTRAINT chk_jobs_salary CHECK (
        (salary_min IS NULL OR salary_min >= 0)
        AND (salary_max IS NULL OR salary_max >= 0)
        AND (salary_min IS NULL OR salary_max IS NULL OR salary_min <= salary_max)
    ),
    CONSTRAINT chk_jobs_publish_fields CHECK (
        (status = 'DRAFT' AND published_at IS NULL)
        OR (
            status IN ('PUBLISHED', 'CLOSED')
            AND description IS NOT NULL
            AND requirements IS NOT NULL
            AND location IS NOT NULL
            AND experience_level IS NOT NULL
            AND employment_type IS NOT NULL
            AND deadline_at IS NOT NULL
            AND published_at IS NOT NULL
        )
    )
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4;
