package com.battlework.application;

import java.util.List;

import com.battlework.user.CurrentUserId;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

	private final ApplicationService service;

	public ApplicationController(ApplicationService service) {
		this.service = service;
	}

	@GetMapping
	public List<ApplicationSummary> list(@CurrentUserId Long userId) {
		return service.list(userId);
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public ApplicationResponse create(@CurrentUserId Long userId,
			@Valid @RequestBody CreateApplicationRequest request) {
		return service.create(userId, request);
	}

	@GetMapping("/{id}")
	public ApplicationResponse get(@CurrentUserId Long userId, @PathVariable Long id) {
		return service.get(userId, id);
	}

	@PutMapping("/{id}")
	public ApplicationResponse update(@CurrentUserId Long userId, @PathVariable Long id,
			@Valid @RequestBody ApplicationDetails details) {
		return service.update(userId, id, details);
	}

	@PatchMapping("/{id}/status")
	public ApplicationResponse changeStatus(@CurrentUserId Long userId, @PathVariable Long id,
			@Valid @RequestBody StatusRequest request) {
		return service.changeStatus(userId, id, request);
	}

	@PutMapping("/{id}/discard")
	public ApplicationResponse discard(@CurrentUserId Long userId, @PathVariable Long id,
			@Valid @RequestBody DiscardRequest request) {
		return service.discard(userId, id, request);
	}

	@DeleteMapping("/{id}/discard")
	public ApplicationResponse resume(@CurrentUserId Long userId, @PathVariable Long id) {
		return service.resume(userId, id);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@CurrentUserId Long userId, @PathVariable Long id) {
		service.delete(userId, id);
	}

	@PostMapping("/{id}/notes")
	@ResponseStatus(HttpStatus.CREATED)
	public NoteResponse addNote(@CurrentUserId Long userId, @PathVariable Long id,
			@Valid @RequestBody NoteRequest request) {
		return service.addNote(userId, id, request);
	}

	@PutMapping("/{id}/notes/{noteId}")
	public NoteResponse updateNote(@CurrentUserId Long userId, @PathVariable Long id, @PathVariable Long noteId,
			@Valid @RequestBody NoteRequest request) {
		return service.updateNote(userId, id, noteId, request);
	}

	@DeleteMapping("/{id}/notes/{noteId}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void deleteNote(@CurrentUserId Long userId, @PathVariable Long id, @PathVariable Long noteId) {
		service.deleteNote(userId, id, noteId);
	}
}
