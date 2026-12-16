package com.talenthub.common.exception;

import java.util.Map;

public final class ApiException extends RuntimeException {

    private final ErrorCode errorCode;
    private final Map<String, String> fieldErrors;

    public ApiException(ErrorCode errorCode) {
        this(errorCode, Map.of());
    }

    public ApiException(ErrorCode errorCode, Map<String, String> fieldErrors) {
        super(errorCode.message());
        this.errorCode = errorCode;
        this.fieldErrors = Map.copyOf(fieldErrors);
    }

    ErrorCode errorCode() {
        return errorCode;
    }

    Map<String, String> fieldErrors() {
        return fieldErrors;
    }
}
