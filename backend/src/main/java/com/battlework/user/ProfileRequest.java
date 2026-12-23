package com.battlework.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ProfileRequest(
		@NotBlank(message = "Escribe tu nombre.") @Size(max = 80, message = "El nombre admite hasta 80 caracteres.") String name,
		@Size(max = 120, message = "El cargo admite hasta 120 caracteres.") String targetRole,
		@Size(max = 120, message = "La ubicación admite hasta 120 caracteres.") String location,
		@Pattern(regexp = "^(https?://.+)?$", message = "El enlace de LinkedIn debe empezar con http:// o https://.") @Size(max = 300, message = "El enlace es demasiado largo.") String linkedinUrl,
		@Pattern(regexp = "^(https?://.+)?$", message = "El enlace del portafolio debe empezar con http:// o https://.") @Size(max = 300, message = "El enlace es demasiado largo.") String portfolioUrl,
		@Size(max = 1000, message = "La descripción admite hasta 1000 caracteres.") String about) {
}
