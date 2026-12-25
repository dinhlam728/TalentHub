package com.talenthub.modules.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.talenthub.modules.application.repository.ApplicationStatusHistoryRepository;
import com.talenthub.modules.job.service.JobService;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(properties = {"RECRUITER_EMAIL=", "RECRUITER_PASSWORD="})
@AutoConfigureMockMvc
@Transactional
class ApplicationSubmissionTests {

    private static final String SUBMIT = "/api/v1/jobs/{jobId}/applications";
    private static final String CV = "https://example.test/new-cv.pdf?version=2";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JdbcTemplate jdbc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private JobService jobs;
    @Autowired
    private TransactionTemplate transactions;
    @MockitoSpyBean
    private ApplicationStatusHistoryRepository history;

    @DynamicPropertySource
    static void jwtSecret(DynamicPropertyRegistry properties) {
        byte[] key = new byte[32];
        new SecureRandom().nextBytes(key);
        String encoded = Base64.getEncoder().encodeToString(key);
        properties.add("talenthub.auth.jwt-secret", () -> encoded);
    }

    @Test
    void storesSubmittedCvAndSkillNamesInSnapshotAndRecordsTheInitialEvent() throws Exception {
        var fixture = fixture();
        long application = applicationId(submit(fixture, Map.of("cvUrl", CV, "candidateId", fixture.recruiter()))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.jobId").value(fixture.job()))
                .andExpect(jsonPath("$.status").value("APPLIED")).andExpect(jsonPath("$.appliedAt").isNotEmpty()));

        var snapshot = json.readTree(jdbc.queryForObject(
                "SELECT profile_snapshot FROM applications WHERE id = ?", String.class, application));
        assertThat(snapshot.get("fullName").asString()).isEqualTo("Sample Candidate");
        assertThat(snapshot.get("cvUrl").asString()).isEqualTo(CV);
        assertThat(snapshot.get("skills").get(0).asString()).isEqualTo("Java");
        assertThat(jdbc.queryForObject("""
                SELECT COUNT(*) FROM applications a JOIN application_status_history h ON h.application_id = a.id
                WHERE a.id = ? AND a.candidate_id = ? AND h.actor_id = a.candidate_id
                    AND h.old_status IS NULL AND h.new_status = 'APPLIED' AND h.changed_at = a.applied_at
                """, Integer.class, application, fixture.candidate())).isEqualTo(1);

        jdbc.update("UPDATE candidate_profiles SET full_name = 'Changed', cv_url = NULL WHERE user_id = ?",
                fixture.candidate());
        jdbc.update("DELETE FROM candidate_skills WHERE profile_id = ?", fixture.candidate());
        assertThat(json.readTree(jdbc.queryForObject("SELECT profile_snapshot FROM applications WHERE id = ?",
                String.class, application))).isEqualTo(snapshot);
    }

    @Test
    void trimsLeadingAndTrailingWhitespaceOnSubmittedCvUrl() throws Exception {
        var fixture = fixture();
        long application = applicationId(submit(fixture, Map.of("cvUrl", "  " + CV + "  "))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.jobId").value(fixture.job()))
                .andExpect(jsonPath("$.status").value("APPLIED")));

        var snapshot = json.readTree(jdbc.queryForObject(
                "SELECT profile_snapshot FROM applications WHERE id = ?", String.class, application));
        assertThat(snapshot.get("cvUrl").asString()).isEqualTo(CV);
    }

    @Test
    void requiresHttpsCvInEveryRequestEvenWhenTheProfileHasOne() throws Exception {
        var fixture = fixture();
        for (var invalid : new String[]{"", "   ", "http://example.test/cv.pdf", "https:///cv.pdf",
                "https://user:password@example.test/cv.pdf"}) {
            submit(fixture, Map.of("cvUrl", invalid)).andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.fieldErrors.cvUrl").exists());
        }
        submit(fixture, Map.of()).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.cvUrl").exists());
        assertThat(applicationCount(fixture)).isZero();
    }

    @Test
    void rejectsRepeatApplicationsEvenAfterWithdrawalOrRejectionAndAllowsAnotherRound() throws Exception {
        var fixture = fixture();
        long id = applicationId(submit(fixture, Map.of("cvUrl", CV)).andExpect(status().isCreated()));

        for (String previousStatus : new String[]{"APPLIED", "WITHDRAWN", "REJECTED"}) {
            jdbc.update("UPDATE applications SET status = ? WHERE id = ?", previousStatus, id);
            submit(fixture, Map.of("cvUrl", CV)).andExpect(status().isConflict())
                    .andExpect(jsonPath("$.code").value("ALREADY_APPLIED"));
        }
        long nextJob = job(fixture.recruiter(), "PUBLISHED", 2);
        mvc.perform(post(SUBMIT, nextJob).with(actor(fixture.candidate(), "CANDIDATE"))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(Map.of("cvUrl", CV))))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.jobId").value(nextJob));
        assertThat(applicationCount(fixture)).isEqualTo(1);
    }

    @Test
    void deniesUnavailableJobsAndIncompleteProfiles() throws Exception {
        var fixture = fixture();
        for (var state : new String[]{"DRAFT", "CLOSED", "PUBLISHED"}) {
            int daysLeft = state.equals("PUBLISHED") ? -1 : 2;
            var unavailable = new Fixture(fixture.candidate(), fixture.recruiter(), job(fixture.recruiter(), state, daysLeft));
            ResultActions response = submit(unavailable, Map.of("cvUrl", CV));
            if (state.equals("DRAFT")) {
                response.andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("JOB_NOT_FOUND"));
            } else {
                response.andExpect(status().isConflict())
                        .andExpect(jsonPath("$.code").value("JOB_NOT_ACCEPTING_APPLICATIONS"));
            }
            assertThat(applicationCount(unavailable)).isZero();
        }
        var missing = new Fixture(fixture.candidate(), fixture.recruiter(), Long.MAX_VALUE);
        submit(missing, Map.of("cvUrl", CV)).andExpect(status().isNotFound());
        var noProfile = new Fixture(account("CANDIDATE"), fixture.recruiter(), fixture.job());
        submit(noProfile, Map.of("cvUrl", CV)).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("PROFILE_INCOMPLETE"));
        jdbc.update("UPDATE candidate_profiles SET professional_title = NULL WHERE user_id = ?", fixture.candidate());
        submit(fixture, Map.of("cvUrl", CV)).andExpect(status().isConflict())
                .andExpect(jsonPath("$.fieldErrors.professionalTitle").exists());
        assertThat(applicationCount(fixture)).isZero();
    }

    @Test
    void permitsOnlyAnAuthenticatedCandidate() throws Exception {
        var fixture = fixture();
        String body = json.writeValueAsString(Map.of("cvUrl", CV));
        mvc.perform(post(SUBMIT, fixture.job()).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnauthorized());
        for (String role : new String[]{"RECRUITER", "CANDIDATE"}) {
            mvc.perform(post(SUBMIT, fixture.job()).with(actor(fixture.recruiter(), role))
                            .contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isForbidden());
        }
        assertThat(applicationCount(fixture)).isZero();
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void concurrentSubmissionsCreateOnlyOneApplicationAndHistoryEvent() throws Exception {
        var fixture = fixture();
        var start = new CyclicBarrier(2);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            Callable<Integer> submit = () -> {
                start.await(10, TimeUnit.SECONDS);
                return submit(fixture, Map.of("cvUrl", CV)).andReturn().getResponse().getStatus();
            };
            var first = executor.submit(submit);
            var second = executor.submit(submit);
            assertThat(new int[]{first.get(15, TimeUnit.SECONDS), second.get(15, TimeUnit.SECONDS)})
                    .containsExactlyInAnyOrder(201, 409);
            assertThat(applicationCount(fixture)).isEqualTo(1);
            assertThat(historyCount(fixture)).isEqualTo(1);
        } finally {
            clean(fixture);
        }
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void submissionAfterAConcurrentCloseWaitsForTheJobAndIsRejected() throws Exception {
        var fixture = fixture();
        var closedInTransaction = new CountDownLatch(1);
        var submitting = new CountDownLatch(1);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var close = executor.submit(() -> transactions.executeWithoutResult(transaction -> {
                jobs.close(fixture.recruiter(), fixture.job());
                closedInTransaction.countDown();
                await(submitting);
            }));
            var application = executor.submit(() -> {
                await(closedInTransaction);
                submitting.countDown();
                submit(fixture, Map.of("cvUrl", CV)).andExpect(status().isConflict())
                        .andExpect(jsonPath("$.code").value("JOB_NOT_ACCEPTING_APPLICATIONS"));
                return null;
            });
            close.get(15, TimeUnit.SECONDS);
            application.get(15, TimeUnit.SECONDS);
            assertThat(applicationCount(fixture)).isZero();
        } finally {
            clean(fixture);
        }
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void rollsBackTheApplicationWhenItsInitialHistoryCannotBeWritten() {
        var fixture = fixture();
        try {
            doThrow(new DataIntegrityViolationException("Synthetic audit write failure")).when(history).save(any());
            assertThatThrownBy(() -> submit(fixture, Map.of("cvUrl", CV)))
                    .hasRootCauseInstanceOf(DataIntegrityViolationException.class)
                    .hasStackTraceContaining("Synthetic audit write failure");
            assertThat(applicationCount(fixture)).isZero();
            assertThat(historyCount(fixture)).isZero();
        } finally {
            clean(fixture);
        }
    }

    private static void await(CountDownLatch latch) {
        try {
            assertThat(latch.await(10, TimeUnit.SECONDS)).isTrue();
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new AssertionError(exception);
        }
    }

    private long applicationId(ResultActions result) throws Exception {
        return json.readTree(result.andReturn().getResponse().getContentAsString()).get("id").asLong();
    }

    private ResultActions submit(Fixture fixture, Map<String, Object> request) throws Exception {
        return mvc.perform(post(SUBMIT, fixture.job()).with(actor(fixture.candidate(), "CANDIDATE"))
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(request)));
    }

    private int applicationCount(Fixture fixture) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM applications WHERE job_id = ? AND candidate_id = ?",
                Integer.class, fixture.job(), fixture.candidate());
    }

    private int historyCount(Fixture fixture) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM application_status_history WHERE actor_id = ?",
                Integer.class, fixture.candidate());
    }

    private Fixture fixture() {
        long candidate = account("CANDIDATE");
        long recruiter = account("RECRUITER");
        jdbc.update("""
                INSERT INTO candidate_profiles (user_id, full_name, contact_email, professional_title,
                                                cv_url, created_at, updated_at)
                VALUES (?, 'Sample Candidate', 'contact@example.test', 'Developer',
                        'https://example.test/old-cv.pdf', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6))
                """, candidate);
        jdbc.update("INSERT INTO candidate_skills (profile_id, skill_id) SELECT ?, id FROM skills WHERE name = 'Java'",
                candidate);
        return new Fixture(candidate, recruiter, job(recruiter, "PUBLISHED", 2));
    }

    private long account(String role) {
        String email = UUID.randomUUID() + "@example.test";
        jdbc.update("""
                INSERT INTO users (email, password_hash, role, created_at, updated_at)
                VALUES (?, 'synthetic-test-hash', ?, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6))
                """, email, role);
        return jdbc.queryForObject("SELECT id FROM users WHERE email = ?", Long.class, email);
    }

    private long job(long recruiter, String state, int daysLeft) {
        String title = "Recruiting round " + UUID.randomUUID();
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        jdbc.update("""
                INSERT INTO jobs (recruiter_id,title,description,requirements,location,experience_level,employment_type,
                                  status,deadline_at,published_at,created_at,updated_at)
                VALUES (?,?,'Build APIs','Java','Da Nang','ENTRY_LEVEL','FULL_TIME',?,?,?,?,?)
                """, recruiter, title, state, now.plusDays(daysLeft), state.equals("DRAFT") ? null : now, now, now);
        return jdbc.queryForObject("SELECT id FROM jobs WHERE title = ?", Long.class, title);
    }

    private void clean(Fixture fixture) {
        jdbc.update("DELETE FROM application_status_history WHERE actor_id = ?", fixture.candidate());
        jdbc.update("DELETE FROM applications WHERE candidate_id = ?", fixture.candidate());
        jdbc.update("DELETE FROM candidate_skills WHERE profile_id = ?", fixture.candidate());
        jdbc.update("DELETE FROM candidate_profiles WHERE user_id = ?", fixture.candidate());
        jdbc.update("DELETE FROM jobs WHERE id = ?", fixture.job());
        jdbc.update("DELETE FROM users WHERE id IN (?, ?)", fixture.candidate(), fixture.recruiter());
    }

    private static RequestPostProcessor actor(long id, String role) {
        return jwt().jwt(token -> token.subject(Long.toString(id)))
                .authorities(new SimpleGrantedAuthority("ROLE_" + role));
    }

    private record Fixture(long candidate, long recruiter, long job) {
    }
}
