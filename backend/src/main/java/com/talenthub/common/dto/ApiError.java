package com.talenthub.common.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.Map;

public record ApiError(
        String code,
        String message,
        @JsonInclude(JsonInclude.Include.NON_EMPTY) Map<String, String> fieldErrors
) {
}
