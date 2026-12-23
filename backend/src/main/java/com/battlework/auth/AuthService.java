package com.battlework.auth;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Locale;

import com.battlework.config.JwtProperties;
import com.battlework.user.ProfileResponse;
import com.battlework.user.User;
import com.battlework.user.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

	private static final int BCRYPT_MAX_BYTES = 72;

	private final UserRepository users;
	private final PasswordEncoder passwords;
	private final JwtEncoder jwt;
	private final JwtProperties jwtProperties;

	public AuthService(UserRepository users, PasswordEncoder passwords, JwtEncoder jwt, JwtProperties jwtProperties) {
		this.users = users;
		this.passwords = passwords;
		this.jwt = jwt;
		this.jwtProperties = jwtProperties;
	}

	public AuthResponse register(RegisterRequest request) {
		String email = normalize(request.email());
		if (request.password().getBytes(StandardCharsets.UTF_8).length > BCRYPT_MAX_BYTES) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña es demasiado larga.");
		}
		if (users.existsByEmail(email)) {
			throw emailTaken();
		}
		try {
			User user = users.save(new User(request.name().strip(), email, passwords.encode(request.password())));
			return session(user);
		}
		catch (DataIntegrityViolationException ex) {
			// Dos registros simultaneos con el mismo correo: gana el primero.
			throw emailTaken();
		}
	}

	public AuthResponse login(LoginRequest request) {
		return users.findByEmail(normalize(request.email()))
				.filter(user -> passwords.matches(request.password(), user.getPasswordHash()))
				.map(this::session)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED,
						"El correo o la contraseña no coinciden."));
	}

	private AuthResponse session(User user) {
		Instant now = Instant.now();
		var claims = JwtClaimsSet.builder()
				.subject(user.getId().toString())
				.issuedAt(now)
				.expiresAt(now.plus(jwtProperties.duration()))
				.build();
		var header = JwsHeader.with(MacAlgorithm.HS256).build();
		String token = jwt.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
		return new AuthResponse(token, ProfileResponse.from(user));
	}

	private static String normalize(String email) {
		return email.strip().toLowerCase(Locale.ROOT);
	}

	private static ResponseStatusException emailTaken() {
		return new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese correo.");
	}
}
