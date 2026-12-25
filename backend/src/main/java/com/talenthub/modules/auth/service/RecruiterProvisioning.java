package com.talenthub.modules.auth.service;

import jakarta.validation.Validator;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class RecruiterProvisioning {

    @Bean
    ApplicationRunner seedRecruiter(
            @Value("${RECRUITER_EMAIL:}") String email,
            @Value("${RECRUITER_PASSWORD:}") String password,
            Validator validator,
            AuthService auth
    ) {
        return args -> {
            if (email.isEmpty() && password.isEmpty()) {
                return;
            }
            var credentials = new RecruiterCredentials(AuthService.normalizeEmail(email), password);
            if (!validator.validate(credentials).isEmpty()) {
                throw new IllegalStateException("Configure a valid recruiter email and a password of 15–128 characters.");
            }
            auth.ensureRecruiter(credentials.email(), credentials.password());
        };
    }

    private record RecruiterCredentials(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 15, max = 128) String password
    ) {
    }
}
