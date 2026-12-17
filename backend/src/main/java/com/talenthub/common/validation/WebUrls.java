package com.talenthub.common.validation;

import java.net.URI;

public final class WebUrls {

    private WebUrls() {
    }

    public static boolean isValid(String value, boolean httpsOnly) {
        if (value == null) {
            return false;
        }
        try {
            URI uri = URI.create(value);
            boolean allowedScheme = "https".equalsIgnoreCase(uri.getScheme())
                    || (!httpsOnly && "http".equalsIgnoreCase(uri.getScheme()));
            return allowedScheme && uri.getHost() != null && uri.getRawUserInfo() == null && uri.getPort() <= 65535;
        } catch (IllegalArgumentException exception) {
            return false;
        }
    }
}
