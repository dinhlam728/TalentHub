package com.talenthub.common.exception;

import com.talenthub.common.dto.ApiError;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
class GlobalExceptionHandler {

    @ExceptionHandler(ApiException.class)
    ResponseEntity<ApiError> apiError(ApiException exception) {
        ErrorCode error = exception.errorCode();
        return ResponseEntity.status(error.status()).body(error.toBody(exception.fieldErrors()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ApiError> invalidInput(MethodArgumentNotValidException exception) {
        Map<String, String> fields = new LinkedHashMap<>();
        for (var error : exception.getBindingResult().getFieldErrors()) {
            fields.putIfAbsent(error.getField(), error.getDefaultMessage());
        }
        ErrorCode error = ErrorCode.VALIDATION_ERROR;
        return ResponseEntity.status(error.status()).body(error.toBody(fields));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<ApiError> invalidBody() {
        ErrorCode error = ErrorCode.INVALID_REQUEST;
        return ResponseEntity.status(error.status()).body(error.toBody());
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    ResponseEntity<ApiError> unsupportedMediaType() {
        ErrorCode error = ErrorCode.UNSUPPORTED_MEDIA_TYPE;
        return ResponseEntity.status(error.status()).body(error.toBody());
    }

    @ExceptionHandler(HandlerMethodValidationException.class)
    ResponseEntity<ApiError> invalidParameters(HandlerMethodValidationException exception) {
        Map<String, String> fields = new LinkedHashMap<>();
        for (var result : exception.getParameterValidationResults()) {
            String parameter = result.getMethodParameter().getParameterName();
            if (parameter != null && !result.getResolvableErrors().isEmpty()) {
                fields.putIfAbsent(parameter, result.getResolvableErrors().getFirst().getDefaultMessage());
            }
        }
        ErrorCode error = ErrorCode.VALIDATION_ERROR;
        return ResponseEntity.status(error.status()).body(error.toBody(fields));
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    ResponseEntity<ApiError> invalidParameterType(MethodArgumentTypeMismatchException exception) {
        ErrorCode error = ErrorCode.VALIDATION_ERROR;
        return ResponseEntity.status(error.status())
                .body(error.toBody(Map.of(exception.getName(), "Invalid value.")));
    }
}
