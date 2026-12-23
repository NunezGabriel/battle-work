package com.battlework.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
		@NotBlank(message = "Escribe tu nombre.") @Size(max = 80, message = "El nombre admite hasta 80 caracteres.") String name,
		@NotBlank(message = "Escribe tu correo.") @Email(message = "Ese correo no parece válido.") @Size(max = 160, message = "El correo es demasiado largo.") String email,
		@NotNull(message = "Escribe una contraseña.") @Size(min = 8, max = 72, message = "La contraseña debe tener entre 8 y 72 caracteres.") String password) {
}
