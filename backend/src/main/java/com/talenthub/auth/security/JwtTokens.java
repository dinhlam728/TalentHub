package com.talenthub.auth.security;

import com.talenthub.auth.persistence.UserAccount;
import java.time.Duration;
import java.time.Instant;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Component;

@Component
public class JwtTokens {

    static final String ISSUER = "talenthub";
    static final MacAlgorithm ALGORITHM = MacAlgorithm.HS256;
    private static final Duration ACCESS_TOKEN_LIFETIME = Duration.ofHours(1);

    private final JwtEncoder encoder;

    JwtTokens(JwtEncoder encoder) {
        this.encoder = encoder;
    }

    public TokenResponse issue(UserAccount account) {
        Instant now = Instant.now();
        var claims = JwtClaimsSet.builder()
                .issuer(ISSUER)
                .subject(account.id().toString())
                .issuedAt(now)
                .expiresAt(now.plus(ACCESS_TOKEN_LIFETIME))
                .claim("role", account.role().name())
                .build();
        String token = encoder.encode(JwtEncoderParameters.from(JwsHeader.with(ALGORITHM).build(), claims))
                .getTokenValue();
        return new TokenResponse(token, "Bearer", ACCESS_TOKEN_LIFETIME.toSeconds());
    }

    public record TokenResponse(String accessToken, String tokenType, long expiresIn) {
    }
}
