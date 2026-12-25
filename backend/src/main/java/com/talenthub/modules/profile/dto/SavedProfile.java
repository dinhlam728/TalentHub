package com.talenthub.modules.profile.dto;

import com.talenthub.modules.profile.dto.response.ProfileResponse;

public record SavedProfile(ProfileResponse profile, boolean created) {
}
