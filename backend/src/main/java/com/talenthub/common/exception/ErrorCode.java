package com.talenthub.common.exception;

import com.talenthub.common.api.ApiError;
import java.util.Map;
import org.springframework.http.HttpStatus;

public enum ErrorCode {
    INVALID_REQUEST(HttpStatus.BAD_REQUEST, "A valid JSON request body is required."),
    VALIDATION_ERROR(HttpStatus.BAD_REQUEST, "Request validation failed."),
    INVALID_CREDENTIALS(HttpStatus.UNAUTHORIZED, "Email or password is incorrect."),
    INVALID_TOKEN(HttpStatus.UNAUTHORIZED, "Access token does not identify an account."),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "A valid access token is required."),
    FORBIDDEN(HttpStatus.FORBIDDEN, "You do not have permission for this request."),
    EMAIL_ALREADY_REGISTERED(HttpStatus.CONFLICT, "Email is already registered.");

    private final HttpStatus status;
    private final String message;

    ErrorCode(HttpStatus status, String message) {
        this.status = status;
        this.message = message;
    }

    public HttpStatus status() {
        return status;
    }

    public String message() {
        return message;
    }

    public ApiError toBody() {
        return toBody(Map.of());
    }

    public ApiError toBody(Map<String, String> fieldErrors) {
        return new ApiError(name(), message, fieldErrors);
    }
}
