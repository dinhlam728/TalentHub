package com.talenthub.auth.api;

import com.talenthub.auth.persistence.AccountRole;
import com.talenthub.auth.persistence.UserAccount;
import com.talenthub.auth.security.JwtTokens;
import com.talenthub.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
class AuthController {

    private final AuthService auth;

    AuthController(AuthService auth) {
        this.auth = auth;
    }

    @PostMapping("/auth/register")
    @ResponseStatus(HttpStatus.CREATED)
    AccountResponse register(@Valid @RequestBody AuthRequests.Register request) {
        return AccountResponse.from(auth.register(request.email(), request.password()));
    }

    @PostMapping("/auth/login")
    ResponseEntity<JwtTokens.TokenResponse> login(@Valid @RequestBody AuthRequests.Login request) {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(auth.login(request.email(), request.password()));
    }

    @GetMapping("/me")
    AccountResponse me(@AuthenticationPrincipal Jwt jwt) {
        return AccountResponse.from(auth.currentUser(jwt.getSubject()));
    }

    record AccountResponse(Long id, String email, AccountRole role) {
        static AccountResponse from(UserAccount account) {
            return new AccountResponse(account.id(), account.email(), account.role());
        }
    }
}
