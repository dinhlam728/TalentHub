package com.talenthub.modules.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.talenthub.modules.application.repository.ApplicationStatusHistoryRepository;
import com.talenthub.modules.application.repository.JobApplicationRepository;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.UUID;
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

@SpringBootTest(properties = {"RECRUITER_EMAIL=", "RECRUITER_PASSWORD="})
@AutoConfigureMockMvc
@Transactional
class ApplicationTransitionTests {

    private static final String WITHDRAW = "/api/v1/me/applications/{id}/withdraw";
    private static final String CHANGE = "/api/v1/recruiter/applications/{id}/status";
    private static final List<String> ACTIVE = List.of("APPLIED", "SCREENING", "INTERVIEW");
    private static final List<String> TERMINAL = List.of("HIRED", "REJECTED", "WITHDRAWN");

    @Autowired
    private MockMvc mvc;
    @Autowired
    private JdbcTemplate jdbc;
    @Autowired
    private JobApplicationRepository applications;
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
    void recruiterCanAdvanceOneStageAtATimeAndRecordEachEventForAClosedJob() throws Exception {
        var fixture = fixture("APPLIED");
        for (String target : List.of("SCREENING", "INTERVIEW", "HIRED")) {
            change(fixture, target).andExpect(status().isOk())
                    .andExpect(jsonPath("$.id").value(fixture.application()))
                    .andExpect(jsonPath("$.jobId").value(fixture.job()))
                    .andExpect(jsonPath("$.appliedAt").isNotEmpty())
                    .andExpect(jsonPath("$.status").value(target));
        }
        applications.flush();
        assertThat(currentStatus(fixture)).isEqualTo("HIRED");
        assertThat(transitions(fixture, fixture.recruiter()))
                .containsExactly("APPLIED->SCREENING", "SCREENING->INTERVIEW", "INTERVIEW->HIRED");
    }

    @Test
    void candidateCanWithdrawAndRecruiterCanRejectFromEachActiveStatus() throws Exception {
        for (String oldStatus : ACTIVE) {
            var withdrawn = fixture(oldStatus);
            withdraw(withdrawn).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("WITHDRAWN"));
            applications.flush();
            assertThat(currentStatus(withdrawn)).isEqualTo("WITHDRAWN");
            assertThat(transitions(withdrawn, withdrawn.candidate())).containsExactly(oldStatus + "->WITHDRAWN");

            var rejected = fixture(oldStatus);
            change(rejected, "REJECTED").andExpect(status().isOk()).andExpect(jsonPath("$.status").value("REJECTED"));
            applications.flush();
            assertThat(currentStatus(rejected)).isEqualTo("REJECTED");
            assertThat(transitions(rejected, rejected.recruiter())).containsExactly(oldStatus + "->REJECTED");
        }
    }

    @Test
    void invalidMovesLeaveTheStatusAndHistoryUnchanged() throws Exception {
        var screening = fixture("SCREENING");
        for (String invalid : List.of("APPLIED", "SCREENING", "HIRED", "WITHDRAWN")) {
            change(screening, invalid).andExpect(status().isConflict())
                    .andExpect(jsonPath("$.code").value("INVALID_APPLICATION_STATE"));
        }
        assertThat(currentStatus(screening)).isEqualTo("SCREENING");
        assertThat(historyCount(screening)).isEqualTo(1);

        for (String terminal : TERMINAL) {
            var fixture = fixture(terminal);
            withdraw(fixture).andExpect(status().isConflict())
                    .andExpect(jsonPath("$.code").value("INVALID_APPLICATION_STATE"));
            change(fixture, "REJECTED").andExpect(status().isConflict());
            assertThat(currentStatus(fixture)).isEqualTo(terminal);
            assertThat(historyCount(fixture)).isEqualTo(1);
        }
    }

    @Test
    void checksRoleAndOwnershipForBothEndpoints() throws Exception {
        var fixture = fixture("APPLIED");
        mvc.perform(post(WITHDRAW, fixture.application())).andExpect(status().isUnauthorized());
        mvc.perform(patch(CHANGE, fixture.application()).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"SCREENING\"}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(post(WITHDRAW, fixture.application()).with(actor(fixture.recruiter(), "RECRUITER")))
                .andExpect(status().isForbidden());
        mvc.perform(post(WITHDRAW, fixture.application()).with(actor(fixture.recruiter(), "CANDIDATE")))
                .andExpect(status().isForbidden());
        mvc.perform(patch(CHANGE, fixture.application()).with(actor(fixture.candidate(), "CANDIDATE"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"SCREENING\"}"))
                .andExpect(status().isForbidden());
        mvc.perform(patch(CHANGE, fixture.application()).with(actor(fixture.candidate(), "RECRUITER"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"SCREENING\"}"))
                .andExpect(status().isForbidden());

        mvc.perform(post(WITHDRAW, fixture.application()).with(actor(account("CANDIDATE"), "CANDIDATE")))
                .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("APPLICATION_NOT_FOUND"));
        mvc.perform(patch(CHANGE, fixture.application()).with(actor(account("RECRUITER"), "RECRUITER"))
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"SCREENING\"}"))
                .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("APPLICATION_NOT_FOUND"));
        assertThat(currentStatus(fixture)).isEqualTo("APPLIED");
        assertThat(historyCount(fixture)).isEqualTo(1);
    }

    @Test
    void recruiterMustSendAKnownStatusName() throws Exception {
        var fixture = fixture("APPLIED");
        for (String body : List.of("{}", "{\"status\":\"UNKNOWN\"}", "{\"status\":1}")) {
            mvc.perform(patch(CHANGE, fixture.application()).with(actor(fixture.recruiter(), "RECRUITER"))
                            .contentType(MediaType.APPLICATION_JSON).content(body))
                    .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.status").exists());
        }
        assertThat(historyCount(fixture)).isEqualTo(1);
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void concurrentRejectAndWithdrawProduceOnlyOneTerminalEvent() throws Exception {
        var fixture = fixture("SCREENING");
        var start = new CyclicBarrier(2);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var candidate = executor.submit(() -> {
                start.await(10, TimeUnit.SECONDS);
                return withdraw(fixture).andReturn().getResponse().getStatus();
            });
            var recruiter = executor.submit(() -> {
                start.await(10, TimeUnit.SECONDS);
                return change(fixture, "REJECTED").andReturn().getResponse().getStatus();
            });
            int withdrawal = candidate.get(15, TimeUnit.SECONDS);
            assertThat(new int[]{withdrawal, recruiter.get(15, TimeUnit.SECONDS)}).containsExactlyInAnyOrder(200, 409);
            String finalStatus = withdrawal == 200 ? "WITHDRAWN" : "REJECTED";
            long actor = withdrawal == 200 ? fixture.candidate() : fixture.recruiter();
            assertThat(currentStatus(fixture)).isEqualTo(finalStatus);
            assertThat(transitions(fixture, actor)).containsExactly("SCREENING->" + finalStatus);
            assertThat(historyCount(fixture)).isEqualTo(2);
        } finally {
            clean(fixture);
        }
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void concurrentRecruiterHireAndRejectProduceOnlyOneTerminalEvent() throws Exception {
        var fixture = fixture("INTERVIEW");
        var start = new CyclicBarrier(2);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var hired = executor.submit(() -> {
                start.await(10, TimeUnit.SECONDS);
                return change(fixture, "HIRED").andReturn().getResponse().getStatus();
            });
            var rejected = executor.submit(() -> {
                start.await(10, TimeUnit.SECONDS);
                return change(fixture, "REJECTED").andReturn().getResponse().getStatus();
            });
            int hiredStatus = hired.get(15, TimeUnit.SECONDS);
            int rejectedStatus = rejected.get(15, TimeUnit.SECONDS);
            assertThat(new int[]{hiredStatus, rejectedStatus}).containsExactlyInAnyOrder(200, 409);
            String finalStatus = hiredStatus == 200 ? "HIRED" : "REJECTED";
            assertThat(currentStatus(fixture)).isEqualTo(finalStatus);
            assertThat(transitions(fixture, fixture.recruiter())).containsExactly("INTERVIEW->" + finalStatus);
            assertThat(historyCount(fixture)).isEqualTo(2);
        } finally {
            clean(fixture);
        }
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void concurrentRecruiterScreeningAndRejectSerializeConsistently() throws Exception {
        var fixture = fixture("APPLIED");
        var start = new CyclicBarrier(2);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var screening = executor.submit(() -> {
                start.await(10, TimeUnit.SECONDS);
                return change(fixture, "SCREENING").andReturn().getResponse().getStatus();
            });
            var rejected = executor.submit(() -> {
                start.await(10, TimeUnit.SECONDS);
                return change(fixture, "REJECTED").andReturn().getResponse().getStatus();
            });
            int screeningStatus = screening.get(15, TimeUnit.SECONDS);
            int rejectedStatus = rejected.get(15, TimeUnit.SECONDS);
            assertThat(rejectedStatus).isEqualTo(200);
            assertThat(screeningStatus).isIn(200, 409);
            assertThat(currentStatus(fixture)).isEqualTo("REJECTED");
            if (screeningStatus == 409) {
                assertThat(transitions(fixture, fixture.recruiter())).containsExactly("APPLIED->REJECTED");
                assertThat(historyCount(fixture)).isEqualTo(2);
            } else {
                // Row locking serialized SCREENING before REJECTED, both of which are valid transitions.
                assertThat(transitions(fixture, fixture.recruiter()))
                        .containsExactly("APPLIED->SCREENING", "SCREENING->REJECTED");
                assertThat(historyCount(fixture)).isEqualTo(3);
            }
        } finally {
            clean(fixture);
        }
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void rollsBackAStatusUpdateWhenHistoryCannotBeWritten() {
        var fixture = fixture("APPLIED");
        try {
            doAnswer(invocation -> {
                applications.flush();
                assertThat(currentStatus(fixture)).isEqualTo("SCREENING");
                throw new DataIntegrityViolationException("Synthetic transition history failure");
            }).when(history).save(any());
            assertThatThrownBy(() -> change(fixture, "SCREENING"))
                    .hasRootCauseInstanceOf(DataIntegrityViolationException.class)
                    .hasStackTraceContaining("Synthetic transition history failure");
            assertThat(currentStatus(fixture)).isEqualTo("APPLIED");
            assertThat(historyCount(fixture)).isEqualTo(1);
        } finally {
            clean(fixture);
        }
    }

    private ResultActions withdraw(Fixture fixture) throws Exception {
        return mvc.perform(post(WITHDRAW, fixture.application()).with(actor(fixture.candidate(), "CANDIDATE")));
    }

    private ResultActions change(Fixture fixture, String target) throws Exception {
        return mvc.perform(patch(CHANGE, fixture.application()).with(actor(fixture.recruiter(), "RECRUITER"))
                .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"" + target + "\"}"));
    }

    private List<String> transitions(Fixture fixture, long actor) {
        return jdbc.queryForList("""
                SELECT CONCAT(old_status, '->', new_status) FROM application_status_history
                WHERE application_id = ? AND actor_id = ? AND old_status IS NOT NULL ORDER BY changed_at, id
                """, String.class, fixture.application(), actor);
    }

    private String currentStatus(Fixture fixture) {
        return jdbc.queryForObject("SELECT status FROM applications WHERE id = ?", String.class, fixture.application());
    }

    private int historyCount(Fixture fixture) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM application_status_history WHERE application_id = ?",
                Integer.class, fixture.application());
    }

    private Fixture fixture(String state) {
        long candidate = account("CANDIDATE");
        long recruiter = account("RECRUITER");
        String title = "Closed round " + UUID.randomUUID();
        jdbc.update("""
                INSERT INTO jobs (recruiter_id,title,description,requirements,location,experience_level,employment_type,
                                  status,deadline_at,published_at,created_at,updated_at)
                VALUES (?,?,'Build APIs','Java','Da Nang','ENTRY_LEVEL','FULL_TIME','CLOSED',
                        UTC_TIMESTAMP(6),UTC_TIMESTAMP(6),UTC_TIMESTAMP(6),UTC_TIMESTAMP(6))
                """, recruiter, title);
        long job = jdbc.queryForObject("SELECT id FROM jobs WHERE title = ?", Long.class, title);
        jdbc.update("""
                INSERT INTO applications (job_id,candidate_id,status,applied_at,profile_snapshot)
                VALUES (?,?,?,UTC_TIMESTAMP(6),JSON_OBJECT('skills',JSON_ARRAY()))
                """, job, candidate, state);
        long application = jdbc.queryForObject("SELECT id FROM applications WHERE job_id = ? AND candidate_id = ?",
                Long.class, job, candidate);
        jdbc.update("""
                INSERT INTO application_status_history (application_id,actor_id,new_status,changed_at)
                SELECT id,candidate_id,'APPLIED',applied_at FROM applications WHERE id = ?
                """, application);
        return new Fixture(candidate, recruiter, job, application);
    }

    private long account(String role) {
        String email = UUID.randomUUID() + "@example.test";
        jdbc.update("""
                INSERT INTO users (email,password_hash,role,created_at,updated_at)
                VALUES (?,'synthetic-test-hash',?,UTC_TIMESTAMP(6),UTC_TIMESTAMP(6))
                """, email, role);
        return jdbc.queryForObject("SELECT id FROM users WHERE email = ?", Long.class, email);
    }

    private void clean(Fixture fixture) {
        jdbc.update("DELETE FROM application_status_history WHERE application_id = ?", fixture.application());
        jdbc.update("DELETE FROM applications WHERE id = ?", fixture.application());
        jdbc.update("DELETE FROM jobs WHERE id = ?", fixture.job());
        jdbc.update("DELETE FROM users WHERE id IN (?, ?)", fixture.candidate(), fixture.recruiter());
    }

    private static RequestPostProcessor actor(long id, String role) {
        return jwt().jwt(token -> token.subject(Long.toString(id)))
                .authorities(new SimpleGrantedAuthority("ROLE_" + role));
    }

    private record Fixture(long candidate, long recruiter, long job, long application) {
    }
}
