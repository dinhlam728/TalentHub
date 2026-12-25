package com.talenthub.modules.job;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(properties = {"RECRUITER_EMAIL=", "RECRUITER_PASSWORD="})
@AutoConfigureMockMvc
@Transactional
class JobManagementTests {

    private static final String OWNED = "/api/v1/recruiter/jobs";
    private static final String PUBLIC = "/api/v1/jobs";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private JdbcTemplate jdbc;

    @DynamicPropertySource
    static void jwtSecret(DynamicPropertyRegistry properties) {
        byte[] key = new byte[32];
        new SecureRandom().nextBytes(key);
        String encoded = Base64.getEncoder().encodeToString(key);
        properties.add("talenthub.auth.jwt-secret", () -> encoded);
    }

    @Test
    void recruiterCreatesEditsPublishesAndClosesAJob() throws Exception {
        long recruiter = account("RECRUITER");
        long job = createDraft(recruiter, Map.of("title", "Draft developer"));
        mvc.perform(get(PUBLIC + "/" + job)).andExpect(status().isNotFound());

        mvc.perform(patch(OWNED + "/" + job).with(actor(recruiter, "RECRUITER"))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(readyDraft())))
                .andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Backend Developer"))
                .andExpect(jsonPath("$.status").value("DRAFT"));

        mvc.perform(post(OWNED + "/" + job + "/publish").with(actor(recruiter, "RECRUITER")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PUBLISHED"))
                .andExpect(jsonPath("$.publishedAt").isNotEmpty());

        mvc.perform(get(PUBLIC + "/" + job)).andExpect(status().isOk())
                .andExpect(jsonPath("$.jobId").value(job))
                .andExpect(jsonPath("$.description").value("Build Java APIs."));
        mvc.perform(patch(OWNED + "/" + job).with(actor(recruiter, "RECRUITER"))
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("INVALID_JOB_STATE"));

        mvc.perform(post(OWNED + "/" + job + "/close").with(actor(recruiter, "RECRUITER")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("CLOSED"))
                .andExpect(jsonPath("$.publishedAt").isNotEmpty());
        mvc.perform(get(PUBLIC + "/" + job)).andExpect(status().isNotFound());
        mvc.perform(post(OWNED + "/" + job + "/publish").with(actor(recruiter, "RECRUITER")))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("INVALID_JOB_STATE"));
    }

    @Test
    void restrictsRecruiterEndpointsAndDoesNotExposeAnotherRecruitersJob() throws Exception {
        long owner = account("RECRUITER");
        long other = account("RECRUITER");
        long candidate = account("CANDIDATE");
        long job = createDraft(owner, Map.of("title", "Owned draft", "recruiterId", other));

        assertThat(jdbc.queryForObject("SELECT recruiter_id FROM jobs WHERE id = ?", Long.class, job))
                .isEqualTo(owner);
        mvc.perform(get(OWNED)).andExpect(status().isUnauthorized());
        mvc.perform(get(OWNED).with(actor(candidate, "CANDIDATE"))).andExpect(status().isForbidden());
        mvc.perform(get(OWNED).with(actor(candidate, "RECRUITER"))).andExpect(status().isForbidden());
        mvc.perform(get(OWNED).with(actor(other, "RECRUITER"))).andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(0));
        mvc.perform(get(OWNED).with(actor(owner, "RECRUITER"))).andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].jobId").value(job));
        mvc.perform(get(OWNED + "/" + job).with(actor(other, "RECRUITER"))).andExpect(status().isNotFound());
        mvc.perform(patch(OWNED + "/" + job).with(actor(other, "RECRUITER"))
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isNotFound());
        for (String action : new String[]{"publish", "close"}) {
            mvc.perform(post(OWNED + "/" + job + "/" + action).with(actor(other, "RECRUITER")))
                    .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("JOB_NOT_FOUND"));
        }
    }

    @Test
    void requiresPublishFieldsAndADeadlineInTheFuture() throws Exception {
        long recruiter = account("RECRUITER");
        long incomplete = createDraft(recruiter, Map.of("title", "Incomplete"));
        mvc.perform(post(OWNED + "/" + incomplete + "/close").with(actor(recruiter, "RECRUITER")))
                .andExpect(status().isConflict());
        mvc.perform(post(OWNED + "/" + incomplete + "/publish").with(actor(recruiter, "RECRUITER")))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("JOB_NOT_READY"))
                .andExpect(jsonPath("$.fieldErrors.description").exists())
                .andExpect(jsonPath("$.fieldErrors.deadlineAt").exists());

        var expired = new HashMap<>(readyDraft());
        expired.put("deadlineAt", Instant.now().minusSeconds(3600).toString());
        long expiredDraft = createDraft(recruiter, expired);
        mvc.perform(post(OWNED + "/" + expiredDraft + "/publish").with(actor(recruiter, "RECRUITER")))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.fieldErrors.deadlineAt").exists());
    }

    @Test
    void patchPreservesOmittedFieldsAndValidatesSalaryAgainstTheStoredDraft() throws Exception {
        long recruiter = account("RECRUITER");
        long job = createDraft(recruiter, Map.of("title", "Draft", "description", "Original",
                "location", "Da Nang", "salaryMin", 1000, "salaryMax", 2000));
        mvc.perform(patch(OWNED + "/" + job).with(actor(recruiter, "RECRUITER"))
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"title":"Updated","location":null}
                                """))
                .andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Updated"))
                .andExpect(jsonPath("$.description").value("Original"))
                .andExpect(jsonPath("$.location").doesNotExist());

        mvc.perform(patch(OWNED + "/" + job).with(actor(recruiter, "RECRUITER"))
                        .contentType(MediaType.APPLICATION_JSON).content("""
                                {"salaryMax":999}
                                """))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.salaryMax").exists());
        mvc.perform(get(OWNED + "/" + job).with(actor(recruiter, "RECRUITER")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.salaryMax").value(2000));
    }

    @Test
    void filtersAndPaginatesOnlyOpenPublishedJobsWithAStableOrder() throws Exception {
        long recruiter = account("RECRUITER");
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC).truncatedTo(ChronoUnit.MICROS);
        String keyword = "search-" + UUID.randomUUID() + "%";
        long first = insertVisibleFixture(recruiter, keyword + " Alpha", "Da Nang", "ENTRY_LEVEL", "FULL_TIME",
                "PUBLISHED", now, now.plusDays(1));
        long second = insertVisibleFixture(recruiter, keyword + " Beta", "Da Nang", "ENTRY_LEVEL", "FULL_TIME",
                "PUBLISHED", now, now.plusDays(1));
        long expired = insertVisibleFixture(recruiter, keyword + " Expired", "Da Nang", "ENTRY_LEVEL", "FULL_TIME",
                "PUBLISHED", now.minusDays(2), now.minusDays(1));
        insertVisibleFixture(recruiter, keyword + " Closed", "Da Nang", "ENTRY_LEVEL", "FULL_TIME",
                "CLOSED", now, now.plusDays(1));
        insertVisibleFixture(recruiter, keyword + " Remote", "Ha Noi", "ENTRY_LEVEL", "FULL_TIME",
                "PUBLISHED", now, now.plusDays(1));
        insertVisibleFixture(recruiter, keyword + " Senior", "Da Nang", "SENIOR", "FULL_TIME",
                "PUBLISHED", now, now.plusDays(1));
        insertVisibleFixture(recruiter, keyword + " Part-time", "Da Nang", "ENTRY_LEVEL", "PART_TIME",
                "PUBLISHED", now, now.plusDays(1));
        insertVisibleFixture(recruiter, keyword.replace("%", "x") + " Wildcard", "Da Nang", "ENTRY_LEVEL", "FULL_TIME",
                "PUBLISHED", now, now.plusDays(1));
        createDraft(recruiter, Map.of("title", keyword + " Draft"));

        for (int page = 0; page < 2; page++) {
            mvc.perform(get(PUBLIC).param("q", keyword).param("location", "da nang")
                            .param("experienceLevel", "ENTRY_LEVEL").param("employmentType", "FULL_TIME")
                            .param("size", "1").param("page", Integer.toString(page)))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.totalItems").value(2))
                    .andExpect(jsonPath("$.totalPages").value(2)).andExpect(jsonPath("$.page").value(page))
                    .andExpect(jsonPath("$.size").value(1))
                    .andExpect(jsonPath("$.items[0].jobId").value(page == 0 ? second : first));
        }
        mvc.perform(get(PUBLIC).param("q", keyword).param("location", "Da Nang")
                        .param("experienceLevel", "ENTRY_LEVEL").param("employmentType", "FULL_TIME")
                        .param("sort", "title,asc"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items[0].jobId").value(first));
        mvc.perform(get(PUBLIC + "/" + expired)).andExpect(status().isNotFound());
    }

    @Test
    void rejectsInvalidPaginationSortAndFilterParameters() throws Exception {
        mvc.perform(get(PUBLIC).param("page", "-1").param("size", "101"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.page").exists())
                .andExpect(jsonPath("$.fieldErrors.size").exists());
        mvc.perform(get(PUBLIC).param("sort", "recruiterId,desc"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.sort").exists());
        mvc.perform(get(PUBLIC).param("employmentType", "UNKNOWN"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.employmentType").exists());
        mvc.perform(get(PUBLIC).param("page", "2147483647").param("size", "20"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.page").exists());
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void onlyOneConcurrentPublishCanTransitionTheDraft() throws Exception {
        long recruiter = account("RECRUITER");
        try {
            long job = createDraft(recruiter, readyDraft());
            var start = new CyclicBarrier(2);
            Callable<Integer> publish = () -> {
                start.await(10, TimeUnit.SECONDS);
                return mvc.perform(post(OWNED + "/" + job + "/publish").with(actor(recruiter, "RECRUITER")))
                        .andReturn().getResponse().getStatus();
            };
            try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
                var first = executor.submit(publish);
                var second = executor.submit(publish);
                assertThat(new int[]{first.get(15, TimeUnit.SECONDS), second.get(15, TimeUnit.SECONDS)})
                        .containsExactlyInAnyOrder(200, 409);
            }
        } finally {
            jdbc.update("DELETE FROM jobs WHERE recruiter_id = ?", recruiter);
            jdbc.update("DELETE FROM users WHERE id = ?", recruiter);
        }
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void onlyOneConcurrentCloseCanTransitionAPublishedJob() throws Exception {
        long recruiter = account("RECRUITER");
        try {
            long job = createDraft(recruiter, readyDraft());
            mvc.perform(post(OWNED + "/" + job + "/publish").with(actor(recruiter, "RECRUITER")))
                    .andExpect(status().isOk());
            var start = new CyclicBarrier(2);
            Callable<Integer> close = () -> {
                start.await(10, TimeUnit.SECONDS);
                return mvc.perform(post(OWNED + "/" + job + "/close").with(actor(recruiter, "RECRUITER")))
                        .andReturn().getResponse().getStatus();
            };
            try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
                var first = executor.submit(close);
                var second = executor.submit(close);
                assertThat(new int[]{first.get(15, TimeUnit.SECONDS), second.get(15, TimeUnit.SECONDS)})
                        .containsExactlyInAnyOrder(200, 409);
                assertThat(jdbc.queryForObject("SELECT status FROM jobs WHERE id = ?", String.class, job))
                        .isEqualTo("CLOSED");
            }
        } finally {
            jdbc.update("DELETE FROM jobs WHERE recruiter_id = ?", recruiter);
            jdbc.update("DELETE FROM users WHERE id = ?", recruiter);
        }
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void concurrentEditAndPublishLeaveAConsistentPublishedJob() throws Exception {
        long recruiter = account("RECRUITER");
        try {
            long job = createDraft(recruiter, readyDraft());
            var start = new CyclicBarrier(2);
            Callable<Integer> edit = () -> {
                start.await(10, TimeUnit.SECONDS);
                return mvc.perform(patch(OWNED + "/" + job).with(actor(recruiter, "RECRUITER"))
                                .contentType(MediaType.APPLICATION_JSON)
                                .content("{\"title\":\"Updated Before Publish\"}"))
                        .andReturn().getResponse().getStatus();
            };
            Callable<Integer> publish = () -> {
                start.await(10, TimeUnit.SECONDS);
                return mvc.perform(post(OWNED + "/" + job + "/publish").with(actor(recruiter, "RECRUITER")))
                        .andReturn().getResponse().getStatus();
            };
            try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
                var editResult = executor.submit(edit);
                var publishResult = executor.submit(publish);
                int editStatus = editResult.get(15, TimeUnit.SECONDS);
                int publishStatus = publishResult.get(15, TimeUnit.SECONDS);
                assertThat(publishStatus).isEqualTo(200);
                assertThat(editStatus).isIn(200, 409);
                assertThat(jdbc.queryForObject("SELECT status FROM jobs WHERE id = ?", String.class, job))
                        .isEqualTo("PUBLISHED");
                String expectedTitle = editStatus == 200 ? "Updated Before Publish" : "Backend Developer";
                assertThat(jdbc.queryForObject("SELECT title FROM jobs WHERE id = ?", String.class, job))
                        .isEqualTo(expectedTitle);
            }
        } finally {
            jdbc.update("DELETE FROM jobs WHERE recruiter_id = ?", recruiter);
            jdbc.update("DELETE FROM users WHERE id = ?", recruiter);
        }
    }

    private Map<String, Object> readyDraft() {
        return Map.of("title", "Backend Developer", "description", "Build Java APIs.",
                "requirements", "Spring experience", "location", "Da Nang",
                "experienceLevel", "ENTRY_LEVEL", "employmentType", "FULL_TIME",
                "deadlineAt", Instant.now().plusSeconds(86400).toString());
    }

    private long createDraft(long recruiter, Map<String, Object> data) throws Exception {
        var response = mvc.perform(post(OWNED).with(actor(recruiter, "RECRUITER"))
                        .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsBytes(data)))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("DRAFT")).andReturn();
        return json.readTree(response.getResponse().getContentAsString()).get("jobId").asLong();
    }

    private long account(String role) {
        String email = UUID.randomUUID() + "@example.test";
        jdbc.update("""
                INSERT INTO users (email, password_hash, role, created_at, updated_at)
                VALUES (?, 'synthetic-test-hash', ?, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6))
                """, email, role);
        return jdbc.queryForObject("SELECT id FROM users WHERE email = ?", Long.class, email);
    }

    private long insertVisibleFixture(long recruiter, String title, String location, String level, String type,
                                      String state, LocalDateTime published, LocalDateTime deadline) {
        jdbc.update("""
                INSERT INTO jobs (recruiter_id,title,description,requirements,location,experience_level,
                                  employment_type,status,deadline_at,published_at,created_at,updated_at)
                VALUES (?,?,'Fixture description','Fixture requirements',?,?,?,?,?,?,?,?)
                """, recruiter, title, location, level, type, state, deadline, published, published, published);
        return jdbc.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
    }

    private static RequestPostProcessor actor(long account, String role) {
        return jwt().jwt(token -> token.subject(Long.toString(account)))
                .authorities(new SimpleGrantedAuthority("ROLE_" + role));
    }
}
