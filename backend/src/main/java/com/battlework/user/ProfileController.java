package com.battlework.user;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

	private final UserRepository users;

	public ProfileController(UserRepository users) {
		this.users = users;
	}

	@GetMapping
	public ProfileResponse get(@CurrentUserId Long userId) {
		return ProfileResponse.from(find(userId));
	}

	@PutMapping
	@Transactional
	public ProfileResponse update(@CurrentUserId Long userId, @Valid @RequestBody ProfileRequest request) {
		User user = find(userId);
		user.updateProfile(request);
		return ProfileResponse.from(user);
	}

	private User find(Long userId) {
		// Token valido de una cuenta que ya no existe: se trata como sesion vencida.
		return users.findById(userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Vuelve a iniciar sesión."));
	}
}
