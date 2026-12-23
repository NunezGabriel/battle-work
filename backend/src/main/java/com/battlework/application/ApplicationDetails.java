package com.battlework.application;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Datos editables de una postulacion (todo menos la fase). */
public record ApplicationDetails(
		@NotBlank(message = "Escribe el nombre de la empresa.") @Size(max = 120, message = "La empresa admite hasta 120 caracteres.") String company,
		@NotBlank(message = "Escribe el cargo.") @Size(max = 160, message = "El cargo admite hasta 160 caracteres.") String position,
		@Pattern(regexp = "^(https?://.+)?$", message = "El enlace debe empezar con http:// o https://.") @Size(max = 600, message = "El enlace es demasiado largo.") String jobUrl,
		@Size(max = 120, message = "La ubicación admite hasta 120 caracteres.") String location,
		@Size(max = 80, message = "El sueldo admite hasta 80 caracteres.") String salary) {
}
