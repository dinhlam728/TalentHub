package com.talenthub.modules.application.dto.projection;

import com.talenthub.modules.application.entity.JobApplication;

public record ApplicationWithJobTitle(JobApplication application, String jobTitle) {
}
