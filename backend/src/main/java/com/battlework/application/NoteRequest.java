package com.battlework.application;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record NoteRequest(
		@NotBlank(message = "La anotación está vacía.") @Size(max = 4000, message = "La anotación admite hasta 4000 caracteres.") String content) {
}
