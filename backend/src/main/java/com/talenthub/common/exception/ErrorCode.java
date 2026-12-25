package com.talenthub.common.exception;

import com.talenthub.common.dto.ApiError;
import java.util.Map;
import org.springframework.http.HttpStatus;

public enum ErrorCode {
    INVALID_REQUEST(HttpStatus.BAD_REQUEST, "A valid JSON request body is required."),
    VALIDATION_ERROR(HttpStatus.BAD_REQUEST, "Request validation failed."),
    UNSUPPORTED_MEDIA_TYPE(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Use application/json for the request body."),
    INVALID_CREDENTIALS(HttpStatus.UNAUTHORIZED, "Email or password is incorrect."),
    INVALID_TOKEN(HttpStatus.UNAUTHORIZED, "Access token does not identify an account."),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "A valid access token is required."),
    FORBIDDEN(HttpStatus.FORBIDDEN, "You do not have permission for this request."),
    JOB_NOT_FOUND(HttpStatus.NOT_FOUND, "Job was not found."),
    PROFILE_NOT_FOUND(HttpStatus.NOT_FOUND, "Candidate profile was not found."),
    APPLICATION_NOT_FOUND(HttpStatus.NOT_FOUND, "Application was not found."),
    JOB_NOT_READY(HttpStatus.CONFLICT, "Job is not ready to publish."),
    INVALID_JOB_STATE(HttpStatus.CONFLICT, "The current job status does not allow this action."),
    INVALID_APPLICATION_STATE(HttpStatus.CONFLICT, "The current application status does not allow this transition."),
    JOB_NOT_ACCEPTING_APPLICATIONS(HttpStatus.CONFLICT, "This job is no longer accepting applications."),
    PROFILE_INCOMPLETE(HttpStatus.CONFLICT, "Complete your profile before applying."),
    ALREADY_APPLIED(HttpStatus.CONFLICT, "You have already applied to this job."),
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
