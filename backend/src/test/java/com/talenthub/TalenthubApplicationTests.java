package com.talenthub;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest(properties = {"RECRUITER_EMAIL=", "RECRUITER_PASSWORD="})
@AutoConfigureMockMvc
@Transactional
class TalenthubApplicationTests {

    private static final String TEST_PASSWORD = "Synthetic test password";

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private JdbcTemplate jdbc;
    @Autowired
    private PasswordEncoder passwords;
    @Autowired
    private JwtEncoder tokenEncoder;

    @DynamicPropertySource
    static void jwtSecret(DynamicPropertyRegistry properties) {
        byte[] key = new byte[32];
        new SecureRandom().nextBytes(key);
        String encoded = Base64.getEncoder().encodeToString(key);
        properties.add("talenthub.auth.jwt-secret", () -> encoded);
    }

    @Test
    void contextLoads() {
    }

    @Test
    void registersCandidateThenReturnsThatAccountFromBearerToken() throws Exception {
        String email = testEmail();
        var registration = send("/auth/register", Map.of(
                "email", " " + email.toUpperCase(Locale.ROOT) + " ",
                "password", TEST_PASSWORD,
                "role", "RECRUITER"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("CANDIDATE"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist())
                .andReturn();

        long createdId = json.readTree(registration.getResponse().getContentAsString()).get("id").asLong();
        String hash = jdbc.queryForObject("SELECT password_hash FROM users WHERE id = ?", String.class, createdId);
        assertThat(hash).isNotEqualTo(TEST_PASSWORD);
        assertThat(passwords.matches(TEST_PASSWORD, hash)).isTrue();

        mvc.perform(get("/api/v1/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + login(email)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(createdId))
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("CANDIDATE"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void rejectsDuplicateEmailEvenWithDifferentCasing() throws Exception {
        String email = testEmail();
        register(email).andExpect(status().isCreated());
        register(email.toUpperCase(Locale.ROOT))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_ALREADY_REGISTERED"));
    }

    @Test
    void returnsFieldErrorsForInvalidRegistration() throws Exception {
        send("/auth/register", Map.of("email", "not-an-email", "password", "short"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    @Test
    void returnsTheApiErrorForMalformedJson() throws Exception {
        mvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"))
                .andExpect(jsonPath("$.message").value("A valid JSON request body is required."))
                .andExpect(jsonPath("$.fieldErrors").doesNotExist());
    }

    @Test
    void returnsTheApiErrorForUnsupportedMediaType() throws Exception {
        mvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.TEXT_PLAIN)
                        .content("email=test@example.test"))
                .andExpect(status().isUnsupportedMediaType())
                .andExpect(jsonPath("$.code").value("UNSUPPORTED_MEDIA_TYPE"))
                .andExpect(jsonPath("$.message").isNotEmpty())
                .andExpect(jsonPath("$.fieldErrors").doesNotExist());
    }

    @Test
    void returnsTheSameLoginErrorForWrongPasswordAndUnknownEmail() throws Exception {
        String email = testEmail();
        register(email).andExpect(status().isCreated());
        for (String submittedEmail : new String[]{email, testEmail()}) {
            send("/auth/login", Map.of("email", submittedEmail, "password", "Different test password"))
                    .andExpect(status().isUnauthorized())
                    .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"))
                    .andExpect(jsonPath("$.message").value("Email or password is incorrect."));
        }
    }

    @Test
    void rejectsMissingAndInvalidBearerTokens() throws Exception {
        mvc.perform(get("/api/v1/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().string(HttpHeaders.WWW_AUTHENTICATE, startsWith("Bearer")))
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
        mvc.perform(get("/api/v1/me").header(HttpHeaders.AUTHORIZATION, "Bearer malformed-token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void returnsTheApiErrorForAnAuthenticatedRoleWithoutAccess() throws Exception {
        mvc.perform(get("/api/v1/me").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_OTHER"))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"))
                .andExpect(jsonPath("$.message").value("You do not have permission for this request."))
                .andExpect(jsonPath("$.fieldErrors").doesNotExist());
    }

    @Test
    void rejectsAnExpiredSignedToken() throws Exception {
        Instant now = Instant.now();
        var claims = JwtClaimsSet.builder()
                .issuer("talenthub")
                .subject("1")
                .claim("role", "CANDIDATE")
                .issuedAt(now.minusSeconds(600))
                .expiresAt(now.minusSeconds(120))
                .build();
        String expired = tokenEncoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();

        mvc.perform(get("/api/v1/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + expired))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void signsInAProvisionedRecruiter() throws Exception {
        String email = testEmail();
        jdbc.update("""
                INSERT INTO users (email, password_hash, role, created_at, updated_at)
                VALUES (?, ?, 'RECRUITER', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6))
                """, email, passwords.encode(TEST_PASSWORD));

        mvc.perform(get("/api/v1/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + login(email)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("RECRUITER"));
    }

    private ResultActions register(String email) throws Exception {
        return send("/auth/register", Map.of("email", email, "password", TEST_PASSWORD));
    }

    private String login(String email) throws Exception {
        var result = send("/auth/login", Map.of("email", email, "password", TEST_PASSWORD))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "no-store"))
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresIn").value(3600))
                .andReturn();
        return json.readTree(result.getResponse().getContentAsString()).get("accessToken").asText();
    }

    private ResultActions send(String path, Map<String, String> body) throws Exception {
        return mvc.perform(post("/api/v1" + path)
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsBytes(body)));
    }

    private static String testEmail() {
        return UUID.randomUUID() + "@example.test";
    }
}
