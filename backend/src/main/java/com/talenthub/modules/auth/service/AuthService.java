package com.talenthub.modules.auth.service;

import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import com.talenthub.modules.auth.dto.response.TokenResponse;
import com.talenthub.modules.auth.entity.AccountRole;
import com.talenthub.modules.auth.entity.UserAccount;
import com.talenthub.modules.auth.repository.UserAccountRepository;
import com.talenthub.modules.auth.security.JwtTokens;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Locale;
import java.util.UUID;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserAccountRepository accounts;
    private final PasswordEncoder passwords;
    private final JwtTokens tokens;
    private final String dummyHash;

    AuthService(UserAccountRepository accounts, PasswordEncoder passwords, JwtTokens tokens) {
        this.accounts = accounts;
        this.passwords = passwords;
        this.tokens = tokens;
        this.dummyHash = passwords.encode(UUID.randomUUID().toString());
    }

    public static String normalizeEmail(String email) {
        return email == null ? null : email.strip().toLowerCase(Locale.ROOT);
    }

    public UserAccount register(String email, String password) {
        return createAccount(email, password, AccountRole.CANDIDATE);
    }

    public TokenResponse login(String email, String password) {
        UserAccount account = accounts.findByEmail(email).orElse(null);
        // Keep the password verification work comparable when no account exists.
        String hash = account == null ? dummyHash : account.passwordHash();
        boolean matches = passwords.matches(password, hash);
        if (account == null || !matches) {
            throw new ApiException(ErrorCode.INVALID_CREDENTIALS);
        }
        return tokens.issue(account);
    }

    public UserAccount currentUser(String subject) {
        long userId;
        try {
            userId = Long.parseLong(subject);
        } catch (NumberFormatException exception) {
            throw invalidToken();
        }
        return accounts.findById(userId).orElseThrow(AuthService::invalidToken);
    }

    void ensureRecruiter(String email, String password) {
        UserAccount existing = accounts.findByEmail(email).orElse(null);
        if (existing == null) {
            try {
                createAccount(email, password, AccountRole.RECRUITER);
                return;
            } catch (ApiException duplicateEmail) {
                existing = accounts.findByEmail(email).orElseThrow(() -> duplicateEmail);
            }
        }
        if (existing.role() != AccountRole.RECRUITER) {
            throw new IllegalStateException("The configured recruiter email belongs to a candidate account.");
        }
    }

    private UserAccount createAccount(String email, String password, AccountRole role) {
        String passwordHash = passwords.encode(password);
        var account = new UserAccount(email, passwordHash, role, LocalDateTime.now(ZoneOffset.UTC));
        try {
            return accounts.saveAndFlush(account);
        } catch (DataIntegrityViolationException exception) {
            if (exception.getMostSpecificCause() instanceof SQLException sqlException
                    && sqlException.getErrorCode() == 1062) {
                // The only supplied unique value on this insert is the email.
                throw new ApiException(ErrorCode.EMAIL_ALREADY_REGISTERED);
            }
            throw exception;
        }
    }

    private static ApiException invalidToken() {
        return new ApiException(ErrorCode.INVALID_TOKEN);
    }
}
