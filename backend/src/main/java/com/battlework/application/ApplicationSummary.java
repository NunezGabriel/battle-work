package com.battlework.application;

import java.time.Instant;
import java.time.LocalDate;

public record ApplicationSummary(Long id, String company, String position, ApplicationStatus status,
		LocalDate discardedOn, Instant updatedAt) {

	static ApplicationSummary from(JobApplication application) {
		return new ApplicationSummary(application.getId(), application.getCompany(), application.getPosition(),
				application.getStatus(), application.getDiscardedOn(), application.getUpdatedAt());
	}
}
