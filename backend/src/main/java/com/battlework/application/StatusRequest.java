package com.battlework.application;

import java.time.LocalDate;

import jakarta.validation.constraints.NotNull;

public record StatusRequest(
		@NotNull(message = "Elige una fase.") ApplicationStatus status,
		@NotNull(message = "Indica la fecha.") LocalDate reachedOn) {
}
