package com.talenthub.modules.auth.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import jakarta.validation.Validator;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(properties = {"RECRUITER_EMAIL=", "RECRUITER_PASSWORD="})
@Transactional
class RecruiterProvisioningTests {

    private static final String TEST_PASSWORD = "Synthetic test password";

    @Autowired
    private Validator validator;
    @Autowired
    private AuthService auth;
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
    void rejectsPartialRecruiterConfiguration() {
        var provisioning = new RecruiterProvisioning();
        var args = new DefaultApplicationArguments();

        assertThatThrownBy(() -> provisioning.seedRecruiter(testEmail(), "", validator, auth).run(args))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("recruiter email");
        assertThatThrownBy(() -> provisioning.seedRecruiter("", TEST_PASSWORD, validator, auth).run(args))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("recruiter email");
    }

    @Test
    void failsWhenConfiguredRecruiterEmailBelongsToACandidate() {
        String email = testEmail();
        auth.register(email, TEST_PASSWORD);
        var provisioning = new RecruiterProvisioning();
        var args = new DefaultApplicationArguments();

        assertThatThrownBy(() -> provisioning.seedRecruiter(email, TEST_PASSWORD, validator, auth).run(args))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("candidate");
        assertThat(jdbc.queryForObject("SELECT role FROM users WHERE email = ?", String.class, email))
                .isEqualTo("CANDIDATE");
    }

    private static String testEmail() {
        return UUID.randomUUID() + "@example.test";
    }
}
