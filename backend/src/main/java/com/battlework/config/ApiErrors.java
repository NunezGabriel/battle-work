package com.battlework.config;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/** Devuelve todos los errores como ProblemDetail; los de validacion incluyen el detalle por campo. */
@RestControllerAdvice
public class ApiErrors extends ResponseEntityExceptionHandler {

	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		Map<String, String> fields = new LinkedHashMap<>();
		ex.getBindingResult().getFieldErrors()
				.forEach(e -> fields.putIfAbsent(e.getField(), e.getDefaultMessage()));
		var body = ex.getBody();
		body.setDetail(fields.values().stream().findFirst().orElse("Revisa los datos enviados."));
		body.setProperty("fields", fields);
		return handleExceptionInternal(ex, body, headers, status, request);
	}
}
