package com.battlework.application;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record CreateApplicationRequest(
		@NotNull(message = "Faltan los datos de la postulación.") @Valid ApplicationDetails details,
		@NotNull(message = "Falta la fase inicial.") @Valid StatusRequest stage) {
}
