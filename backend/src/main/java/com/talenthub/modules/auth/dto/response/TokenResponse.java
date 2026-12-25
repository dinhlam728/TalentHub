package com.talenthub.modules.auth.dto.response;

public record TokenResponse(String accessToken, String tokenType, long expiresIn) {
}
