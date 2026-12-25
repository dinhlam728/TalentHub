package com.talenthub.common.validation;

import com.talenthub.common.exception.ApiException;
import com.talenthub.common.exception.ErrorCode;
import java.util.Map;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

public final class PageRequests {

    private PageRequests() {
    }

    public static PageRequest of(int page, int size, Sort sort) {
        var request = PageRequest.of(page, size, sort);
        if (request.getOffset() > Integer.MAX_VALUE) {
            throw new ApiException(ErrorCode.VALIDATION_ERROR, Map.of("page", "Page offset is too large."));
        }
        return request;
    }
}
