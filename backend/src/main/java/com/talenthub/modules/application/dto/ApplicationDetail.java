package com.talenthub.modules.application.dto;

import com.talenthub.modules.application.entity.ApplicationStatusHistory;
import com.talenthub.modules.application.entity.JobApplication;
import java.util.List;

public record ApplicationDetail(JobApplication application, String jobTitle, List<ApplicationStatusHistory> history) {
}
