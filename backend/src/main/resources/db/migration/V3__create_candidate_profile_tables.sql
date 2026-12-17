CREATE TABLE candidate_profiles (
    user_id BIGINT NOT NULL,
    full_name VARCHAR(120),
    contact_email VARCHAR(254),
    professional_title VARCHAR(120),
    phone VARCHAR(32),
    summary TEXT,
    experience TEXT,
    education TEXT,
    cv_url VARCHAR(2048),
    portfolio_url VARCHAR(2048),
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (user_id),
    CONSTRAINT fk_candidate_profiles_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4;

CREATE TABLE skills (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) COLLATE utf8mb4_0900_as_ci NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_skills_name UNIQUE (name)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4;

CREATE TABLE candidate_skills (
    profile_id BIGINT NOT NULL,
    skill_id BIGINT NOT NULL,
    PRIMARY KEY (profile_id, skill_id),
    INDEX idx_candidate_skills_skill (skill_id),
    CONSTRAINT fk_candidate_skills_profile FOREIGN KEY (profile_id) REFERENCES candidate_profiles (user_id),
    CONSTRAINT fk_candidate_skills_skill FOREIGN KEY (skill_id) REFERENCES skills (id)
) ENGINE = InnoDB DEFAULT CHARACTER SET = utf8mb4;

INSERT INTO skills (name) VALUES
    ('Java'),
    ('JavaScript'),
    ('TypeScript'),
    ('SQL'),
    ('Spring Boot'),
    ('React'),
    ('Git'),
    ('Software Testing');
