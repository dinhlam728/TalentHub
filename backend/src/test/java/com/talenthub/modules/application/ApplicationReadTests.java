package com.talenthub.modules.application;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(properties = {"RECRUITER_EMAIL=", "RECRUITER_PASSWORD="})
@AutoConfigureMockMvc
@Transactional
class ApplicationReadTests {

    private static final String MINE = "/api/v1/me/applications";
    private static final String RECRUITER = "/api/v1/recruiter/applications";
    private static final LocalDateTime APPLIED_AT = LocalDateTime.of(2026, 12, 16, 9, 30);

    @Autowired
    private JdbcTemplate jdbc;
    @Autowired
    private MockMvc mvc;

    @DynamicPropertySource
    static void jwtSecret(DynamicPropertyRegistry properties) {
        byte[] key = new byte[32];
        new SecureRandom().nextBytes(key);
        String encoded = Base64.getEncoder().encodeToString(key);
        properties.add("talenthub.auth.jwt-secret", () -> encoded);
    }

    @Test
    void candidateListIsScopedAndUsesStablePagination() throws Exception {
        long candidate = account("CANDIDATE");
        long another = account("CANDIDATE");
        long recruiter = account("RECRUITER");
        long firstJob = closedJob(recruiter);
        long first = application(firstJob, candidate, "APPLIED");
        long laterId = application(closedJob(recruiter), candidate, "REJECTED");
        application(firstJob, another, "SCREENING");
        var owner = actor(candidate, "CANDIDATE");

        mvc.perform(get(MINE).with(owner).param("candidateId", Long.toString(another)).param("size", "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.page").value(0))
                .andExpect(jsonPath("$.size").value(1)).andExpect(jsonPath("$.totalItems").value(2))
                .andExpect(jsonPath("$.totalPages").value(2)).andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].id").value(laterId))
                .andExpect(jsonPath("$.items[0].status").value("REJECTED"))
                .andExpect(jsonPath("$.items[0].appliedAt").value("2026-12-16T09:30:00Z"))
                .andExpect(jsonPath("$.items[0].profileSnapshot").doesNotExist())
                .andExpect(jsonPath("$.items[0].history").doesNotExist());
        mvc.perform(get(MINE).with(owner).param("page", "1").param("size", "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items[0].id").value(first));
        mvc.perform(get(MINE).with(owner).param("page", "2").param("size", "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items").isEmpty())
                .andExpect(jsonPath("$.totalItems").value(2));
    }

    @Test
    void recruiterFiltersByOwnJobAndStatusBeforePagination() throws Exception {
        long recruiter = account("RECRUITER");
        long anotherRecruiter = account("RECRUITER");
        long firstCandidate = account("CANDIDATE");
        long secondCandidate = account("CANDIDATE");
        long firstJob = closedJob(recruiter);
        long secondJob = closedJob(recruiter);
        long otherJob = closedJob(anotherRecruiter);
        application(firstJob, firstCandidate, "APPLIED");
        long matching = application(firstJob, secondCandidate, "SCREENING");
        long matchingStatusOnly = application(secondJob, firstCandidate, "SCREENING");
        application(otherJob, firstCandidate, "SCREENING");
        var owner = actor(recruiter, "RECRUITER");

        mvc.perform(get(RECRUITER).with(owner).param("size", "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalItems").value(3))
                .andExpect(jsonPath("$.items[0].id").value(matchingStatusOnly));
        mvc.perform(get(RECRUITER).with(owner).param("jobId", Long.toString(firstJob)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalItems").value(2));
        mvc.perform(get(RECRUITER).with(owner).param("status", "SCREENING").param("size", "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalItems").value(2))
                .andExpect(jsonPath("$.items[0].id").value(matchingStatusOnly));
        mvc.perform(get(RECRUITER).with(owner).param("jobId", Long.toString(firstJob)).param("status", "SCREENING"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalItems").value(1))
                .andExpect(jsonPath("$.items[0].id").value(matching))
                .andExpect(jsonPath("$.items[0].profileSnapshot").doesNotExist());
        mvc.perform(get(RECRUITER).with(owner).param("jobId", Long.toString(otherJob)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalItems").value(0))
                .andExpect(jsonPath("$.items").isEmpty());
    }

    @Test
    void listsTheTitleOfAClosedJobAndOnlySharesTheSubmittedNameWithTheRecruiter() throws Exception {
        long candidate = account("CANDIDATE");
        long recruiter = account("RECRUITER");
        long job = closedJob(recruiter);
        long application = application(job, candidate, "APPLIED");
        String jobTitle = jdbc.queryForObject("SELECT title FROM jobs WHERE id = ?", String.class, job);
        String submittedName = "Nguyễn \"An\"";
        jdbc.update("UPDATE applications SET profile_snapshot = JSON_SET(profile_snapshot, '$.fullName', ?) WHERE id = ?",
                submittedName, application);
        jdbc.update("""
                INSERT INTO candidate_profiles (user_id,full_name,created_at,updated_at)
                VALUES (?,'Changed profile name',UTC_TIMESTAMP(6),UTC_TIMESTAMP(6))
                """, candidate);

        mvc.perform(get(MINE).with(actor(candidate, "CANDIDATE")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items[0].id").value(application))
                .andExpect(jsonPath("$.items[0].jobTitle").value(jobTitle))
                .andExpect(jsonPath("$.items[0].candidateName").doesNotHaveJsonPath());
        mvc.perform(get(RECRUITER).with(actor(recruiter, "RECRUITER")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items[0].id").value(application))
                .andExpect(jsonPath("$.items[0].jobTitle").value(jobTitle))
                .andExpect(jsonPath("$.items[0].candidateName").value(submittedName))
                .andExpect(jsonPath("$.items[0].profileSnapshot").doesNotHaveJsonPath());
    }

    @Test
    void ownerAndJobOwnerCanReadTheSnapshotAndOrderedHistoryAfterTheJobCloses() throws Exception {
        long candidate = account("CANDIDATE");
        long recruiter = account("RECRUITER");
        long job = closedJob(recruiter);
        String jobTitle = jdbc.queryForObject("SELECT title FROM jobs WHERE id = ?", String.class, job);
        long id = application(job, candidate, "INTERVIEW");
        long initial = event(id, candidate, null, "APPLIED", APPLIED_AT);
        long latest = event(id, recruiter, "SCREENING", "INTERVIEW", APPLIED_AT.plusMinutes(1));
        long middle = event(id, recruiter, "APPLIED", "SCREENING", APPLIED_AT);

        for (var route : new String[]{MINE, RECRUITER}) {
            var reader = route.equals(MINE) ? actor(candidate, "CANDIDATE") : actor(recruiter, "RECRUITER");
            mvc.perform(get(route + "/{id}", id).with(reader))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.id").value(id))
                    .andExpect(jsonPath("$.jobId").value(job))
                    .andExpect(jsonPath("$.jobTitle").value(jobTitle))
                    .andExpect(jsonPath("$.status").value("INTERVIEW"))
                    .andExpect(jsonPath("$.profileSnapshot.fullName").value("Saved candidate"))
                    .andExpect(jsonPath("$.profileSnapshot.cvUrl").value("https://example.test/submitted.pdf"))
                    .andExpect(jsonPath("$.profileSnapshot.skills[0]").value("Java"))
                    .andExpect(jsonPath("$.history.length()").value(3))
                    .andExpect(jsonPath("$.history[0].id").value(initial))
                    .andExpect(jsonPath("$.history[0].actorId").value(candidate))
                    .andExpect(jsonPath("$.history[0].oldStatus").isEmpty())
                    .andExpect(jsonPath("$.history[0].newStatus").value("APPLIED"))
                    .andExpect(jsonPath("$.history[1].id").value(middle))
                    .andExpect(jsonPath("$.history[1].oldStatus").value("APPLIED"))
                    .andExpect(jsonPath("$.history[1].newStatus").value("SCREENING"))
                    .andExpect(jsonPath("$.history[2].id").value(latest))
                    .andExpect(jsonPath("$.history[2].changedAt").value("2026-12-16T09:31:00Z"));
        }
    }

    @Test
    void detailReturnsTheSameNotFoundErrorForForeignAndMissingApplications() throws Exception {
        long recruiter = account("RECRUITER");
        long candidate = account("CANDIDATE");
        var otherCandidate = actor(account("CANDIDATE"), "CANDIDATE");
        var otherRecruiter = actor(account("RECRUITER"), "RECRUITER");
        long id = application(closedJob(recruiter), candidate, "APPLIED");

        for (long requested : new long[]{id, Long.MAX_VALUE}) {
            mvc.perform(get(MINE + "/{id}", requested).with(otherCandidate))
                    .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("APPLICATION_NOT_FOUND"));
            mvc.perform(get(RECRUITER + "/{id}", requested).with(otherRecruiter))
                    .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("APPLICATION_NOT_FOUND"));
        }
    }

    @Test
    void requiresAnAuthenticatedAccountWithTheMatchingRole() throws Exception {
        long recruiterId = account("RECRUITER");
        var recruiter = actor(recruiterId, "RECRUITER");
        var candidate = actor(account("CANDIDATE"), "CANDIDATE");
        for (String path : new String[]{MINE, MINE + "/1"}) {
            mvc.perform(get(path)).andExpect(status().isUnauthorized());
            mvc.perform(get(path).with(recruiter)).andExpect(status().isForbidden());
        }
        for (String path : new String[]{RECRUITER, RECRUITER + "/1"}) {
            mvc.perform(get(path)).andExpect(status().isUnauthorized());
            mvc.perform(get(path).with(candidate)).andExpect(status().isForbidden());
        }
        mvc.perform(get(MINE).with(actor(recruiterId, "CANDIDATE"))).andExpect(status().isForbidden());
    }

    @Test
    void rejectsInvalidFiltersAndPageBounds() throws Exception {
        var recruiter = actor(account("RECRUITER"), "RECRUITER");
        var candidate = actor(account("CANDIDATE"), "CANDIDATE");
        mvc.perform(get(RECRUITER).with(recruiter).param("jobId", "0").param("size", "101"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.jobId").exists())
                .andExpect(jsonPath("$.fieldErrors.size").exists());
        mvc.perform(get(RECRUITER).with(recruiter).param("status", "UNKNOWN"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.status").exists());
        mvc.perform(get(MINE).with(candidate).param("page", "-1"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.page").exists());
        mvc.perform(get(MINE).with(candidate).param("page", "2147483647"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.page").exists());
    }

    private long account(String role) {
        String email = UUID.randomUUID() + "@example.test";
        jdbc.update("""
                INSERT INTO users (email, password_hash, role, created_at, updated_at)
                VALUES (?, 'synthetic-test-hash', ?, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6))
                """, email, role);
        return jdbc.queryForObject("SELECT id FROM users WHERE email = ?", Long.class, email);
    }

    private long closedJob(long recruiter) {
        String title = "Past recruiting round " + UUID.randomUUID();
        jdbc.update("""
                INSERT INTO jobs (recruiter_id,title,description,requirements,location,experience_level,
                                  employment_type,status,deadline_at,published_at,created_at,updated_at)
                VALUES (?,?,'Build APIs','Java','Da Nang','ENTRY_LEVEL','FULL_TIME','CLOSED',
                        UTC_TIMESTAMP(6),UTC_TIMESTAMP(6),UTC_TIMESTAMP(6),UTC_TIMESTAMP(6))
                """, recruiter, title);
        return jdbc.queryForObject("SELECT id FROM jobs WHERE title = ?", Long.class, title);
    }

    private long application(long job, long candidate, String status) {
        jdbc.update("""
                INSERT INTO applications (job_id,candidate_id,status,applied_at,profile_snapshot)
                VALUES (?,?,?,?,JSON_OBJECT('fullName','Saved candidate','cvUrl','https://example.test/submitted.pdf',
                                            'skills',JSON_ARRAY('Java')))
                """, job, candidate, status, APPLIED_AT);
        return jdbc.queryForObject("SELECT id FROM applications WHERE job_id = ? AND candidate_id = ?",
                Long.class, job, candidate);
    }

    private long event(long application, long actor, String before, String after, LocalDateTime time) {
        var keys = new GeneratedKeyHolder();
        jdbc.update(connection -> {
            var statement = connection.prepareStatement("""
                    INSERT INTO application_status_history (application_id,actor_id,old_status,new_status,changed_at)
                    VALUES (?,?,?,?,?)
                    """, new String[]{"id"});
            statement.setLong(1, application);
            statement.setLong(2, actor);
            statement.setString(3, before);
            statement.setString(4, after);
            statement.setObject(5, time);
            return statement;
        }, keys);
        return keys.getKey().longValue();
    }

    private static RequestPostProcessor actor(long id, String role) {
        return jwt().jwt(token -> token.subject(Long.toString(id)))
                .authorities(new SimpleGrantedAuthority("ROLE_" + role));
    }
}
