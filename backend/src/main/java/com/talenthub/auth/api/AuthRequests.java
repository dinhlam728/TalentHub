package com.talenthub.auth.api;

import com.talenthub.auth.service.AuthService;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

final class AuthRequests {

    private AuthRequests() {
    }

    record Register(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 15, max = 128) String password
    ) {
        Register {
            email = AuthService.normalizeEmail(email);
        }
    }

    record Login(
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(max = 128) String password
    ) {
        Login {
            email = AuthService.normalizeEmail(email);
        }
    }
}
