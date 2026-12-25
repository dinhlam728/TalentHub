package com.talenthub.modules.profile;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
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
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(properties = {"RECRUITER_EMAIL=", "RECRUITER_PASSWORD="})
@AutoConfigureMockMvc
@Transactional
class CandidateProfileTests {

    private static final String PROFILE = "/api/v1/me/profile";
    private static final String SKILLS = "/api/v1/skills";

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
    void createsAndReadsAnIncompleteProfile() throws Exception {
        var candidate = candidate(account("CANDIDATE"));
        mvc.perform(get(PROFILE).with(candidate)).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("PROFILE_NOT_FOUND"));

        long java = skillId("Java");
        save(candidate, Map.of("fullName", "  Sample Candidate  ", "cvUrl", "https://example.test/cv.pdf",
                        "skillIds", List.of(java, java)))
                .andExpect(status().isCreated()).andExpect(header().string("Location", PROFILE))
                .andExpect(jsonPath("$.fullName").value("Sample Candidate"))
                .andExpect(jsonPath("$.contactEmail").isEmpty())
                .andExpect(jsonPath("$.skillIds.length()").value(1))
                .andExpect(jsonPath("$.createdAt").isNotEmpty());

        mvc.perform(get(PROFILE).with(candidate)).andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Sample Candidate"))
                .andExpect(jsonPath("$.cvUrl").value("https://example.test/cv.pdf"))
                .andExpect(jsonPath("$.skillIds[0]").value(java));
    }

    @Test
    void replacesTheProfileAndClearsOmittedFieldsAndSkills() throws Exception {
        long userId = account("CANDIDATE");
        var candidate = candidate(userId);
        long java = skillId("Java");
        long sql = skillId("SQL");
        save(candidate, Map.of("fullName", "Candidate", "summary", "Original summary",
                        "skillIds", List.of(java, sql)))
                .andExpect(status().isCreated());
        save(candidate, Map.of("contactEmail", "contact@example.test", "skillIds", List.of(sql)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.summary").isEmpty())
                .andExpect(jsonPath("$.fullName").isEmpty())
                .andExpect(jsonPath("$.skillIds.length()").value(1))
                .andExpect(jsonPath("$.skillIds[0]").value(sql));
        save(candidate, Map.of("skillIds", List.of())).andExpect(status().isOk())
                .andExpect(jsonPath("$.skillIds").isEmpty());
        mvc.perform(get(PROFILE).with(candidate)).andExpect(status().isOk())
                .andExpect(jsonPath("$.contactEmail").isEmpty()).andExpect(jsonPath("$.skillIds").isEmpty());
    }

    @Test
    void rejectsInvalidInputAndPreservesTheExistingProfile() throws Exception {
        var candidate = candidate(account("CANDIDATE"));
        long java = skillId("Java");
        save(candidate, Map.of("fullName", "Original", "skillIds", List.of(java)))
                .andExpect(status().isCreated());

        save(candidate, Map.of("fullName", "New value", "skillIds", List.of(java, Long.MAX_VALUE)))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.skillIds").exists());
        save(candidate, Map.of()).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.skillIds").exists());
        save(candidate, Map.of("contactEmail", "invalid email", "skillIds", List.of()))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.contactEmail").exists());
        save(candidate, Map.of("cvUrl", "http://example.test/cv", "skillIds", List.of()))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.cvUrl").exists());
        save(candidate, Map.of("portfolioUrl", "file:///portfolio", "skillIds", List.of()))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.portfolioUrl").exists());

        mvc.perform(get(PROFILE).with(candidate)).andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Original"))
                .andExpect(jsonPath("$.skillIds[0]").value(java));
    }

    @Test
    void requiresCandidateRoleAndUsesTheAuthenticatedId() throws Exception {
        long ownerId = account("CANDIDATE");
        long otherId = account("CANDIDATE");
        long recruiterId = account("RECRUITER");
        var recruiter = jwt().jwt(token -> token.subject(Long.toString(recruiterId)))
                .authorities(new SimpleGrantedAuthority("ROLE_RECRUITER"));
        mvc.perform(get(PROFILE)).andExpect(status().isUnauthorized());
        mvc.perform(get(SKILLS)).andExpect(status().isUnauthorized());
        mvc.perform(put(PROFILE).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get(PROFILE).with(recruiter)).andExpect(status().isForbidden());
        mvc.perform(get(SKILLS).with(recruiter)).andExpect(status().isForbidden());
        save(recruiter, Map.of("skillIds", List.of())).andExpect(status().isForbidden());
        mvc.perform(get(PROFILE).with(candidate(recruiterId))).andExpect(status().isForbidden());

        save(candidate(ownerId), Map.of("fullName", "Owner", "skillIds", List.of()))
                .andExpect(status().isCreated());
        mvc.perform(get(PROFILE).with(candidate(otherId)).param("userId", Long.toString(ownerId)))
                .andExpect(status().isNotFound());
        save(candidate(otherId), Map.of("userId", ownerId, "fullName", "Other", "skillIds", List.of()))
                .andExpect(status().isCreated());
        mvc.perform(get(PROFILE).with(candidate(ownerId))).andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Owner"));
    }

    @Test
    void listsTheSkillCatalogWithoutRequiringAProfile() throws Exception {
        var candidate = candidate(account("CANDIDATE"));
        mvc.perform(get(SKILLS).with(candidate)).andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].name").isNotEmpty())
                .andExpect(jsonPath("$.size").value(20));
        mvc.perform(get(SKILLS).with(candidate).param("size", "2").param("page", "1"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.items.length()").value(2))
                .andExpect(jsonPath("$.page").value(1));
        mvc.perform(get(SKILLS).with(candidate).param("size", "101"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.size").exists());
        mvc.perform(get(SKILLS).with(candidate).param("page", "2147483647"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.page").exists());
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void serializesConcurrentFirstSaves() throws Exception {
        long userId = account("CANDIDATE");
        long java = skillId("Java");
        long sql = skillId("SQL");
        var start = new CyclicBarrier(2);
        try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
            var first = executor.submit(() -> {
                start.await(10, TimeUnit.SECONDS);
                return save(candidate(userId), Map.of("fullName", "First", "skillIds", List.of(java)))
                        .andReturn().getResponse().getStatus();
            });
            var second = executor.submit(() -> {
                start.await(10, TimeUnit.SECONDS);
                return save(candidate(userId), Map.of("fullName", "Second", "skillIds", List.of(sql)))
                        .andReturn().getResponse().getStatus();
            });
            int firstStatus = first.get(15, TimeUnit.SECONDS);
            assertThat(new int[]{firstStatus, second.get(15, TimeUnit.SECONDS)})
                    .containsExactlyInAnyOrder(200, 201);
            mvc.perform(get(PROFILE).with(candidate(userId))).andExpect(status().isOk())
                    .andExpect(jsonPath("$.fullName").value(firstStatus == 200 ? "First" : "Second"))
                    .andExpect(jsonPath("$.skillIds.length()").value(1))
                    .andExpect(jsonPath("$.skillIds[0]").value(firstStatus == 200 ? java : sql));
        } finally {
            jdbc.update("DELETE FROM candidate_skills WHERE profile_id = ?", userId);
            jdbc.update("DELETE FROM candidate_profiles WHERE user_id = ?", userId);
            jdbc.update("DELETE FROM users WHERE id = ?", userId);
        }
    }

    private ResultActions save(RequestPostProcessor actor, Map<String, Object> input) throws Exception {
        return mvc.perform(put(PROFILE).with(actor).contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsBytes(input)));
    }

    private long account(String role) {
        String email = UUID.randomUUID() + "@example.test";
        jdbc.update("""
                INSERT INTO users (email, password_hash, role, created_at, updated_at)
                VALUES (?, 'synthetic-test-hash', ?, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6))
                """, email, role);
        return jdbc.queryForObject("SELECT id FROM users WHERE email = ?", Long.class, email);
    }

    private long skillId(String name) {
        return jdbc.queryForObject("SELECT id FROM skills WHERE name = ?", Long.class, name);
    }

    private static RequestPostProcessor candidate(long id) {
        return jwt().jwt(token -> token.subject(Long.toString(id)))
                .authorities(new SimpleGrantedAuthority("ROLE_CANDIDATE"));
    }
}
