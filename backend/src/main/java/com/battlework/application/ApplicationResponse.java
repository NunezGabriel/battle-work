package com.battlework.application;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public record ApplicationResponse(Long id, String company, String position, String jobUrl, String location,
		String salary, ApplicationStatus status, LocalDate discardedOn, Map<ApplicationStatus, LocalDate> stages,
		List<NoteResponse> notes) {

	static ApplicationResponse from(JobApplication application, List<Note> notes) {
		return new ApplicationResponse(application.getId(), application.getCompany(), application.getPosition(),
				application.getJobUrl(), application.getLocation(), application.getSalary(), application.getStatus(),
				application.getDiscardedOn(), application.getStages(), notes.stream().map(NoteResponse::from).toList());
	}
}
