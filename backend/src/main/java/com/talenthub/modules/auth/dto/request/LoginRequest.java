package com.talenthub.modules.auth.dto.request;

import com.talenthub.modules.auth.service.AuthService;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(max = 128) String password
) {
    public LoginRequest {
        email = AuthService.normalizeEmail(email);
    }
}
