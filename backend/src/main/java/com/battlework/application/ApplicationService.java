package com.battlework.application;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Comparator;
import java.util.List;
import java.util.function.Consumer;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Toda consulta filtra por el usuario: una postulacion ajena responde igual que una que no existe. */
@Service
@Transactional
public class ApplicationService {

	/** Las mas avanzadas primero (a igual fase, las movidas hace menos) y las descartadas al final. */
	private static final Comparator<JobApplication> MOST_ADVANCED_FIRST = Comparator
			.comparing(JobApplication::isDiscarded)
			.thenComparing(Comparator.comparing(JobApplication::getStatus)
					.thenComparing(JobApplication::getUpdatedAt)
					.reversed());

	private final JobApplicationRepository applications;
	private final NoteRepository notes;

	public ApplicationService(JobApplicationRepository applications, NoteRepository notes) {
		this.applications = applications;
		this.notes = notes;
	}

	@Transactional(readOnly = true)
	public List<ApplicationSummary> list(Long userId) {
		return applications.findByUserId(userId).stream()
				.sorted(MOST_ADVANCED_FIRST)
				.map(ApplicationSummary::from)
				.toList();
	}

	@Transactional(readOnly = true)
	public ApplicationResponse get(Long userId, Long id) {
		return response(find(userId, id));
	}

	public ApplicationResponse create(Long userId, CreateApplicationRequest request) {
		LocalDate reachedOn = notInTheFuture(request.stage().reachedOn());
		var application = new JobApplication(userId, request.details(), request.stage().status(), reachedOn);
		return response(applications.save(application));
	}

	public ApplicationResponse update(Long userId, Long id, ApplicationDetails details) {
		JobApplication application = find(userId, id);
		application.updateDetails(details);
		return response(application);
	}

	public ApplicationResponse changeStatus(Long userId, Long id, StatusRequest request) {
		LocalDate reachedOn = notInTheFuture(request.reachedOn());
		return change(userId, id, application -> application.moveTo(request.status(), reachedOn));
	}

	public ApplicationResponse discard(Long userId, Long id, DiscardRequest request) {
		LocalDate discardedOn = notInTheFuture(request.discardedOn());
		return change(userId, id, application -> application.discard(discardedOn));
	}

	public ApplicationResponse resume(Long userId, Long id) {
		return change(userId, id, JobApplication::resume);
	}

	public void delete(Long userId, Long id) {
		applications.delete(find(userId, id));
	}

	public NoteResponse addNote(Long userId, Long id, NoteRequest request) {
		return NoteResponse.from(notes.save(new Note(find(userId, id).getId(), request.content())));
	}

	public NoteResponse updateNote(Long userId, Long id, Long noteId, NoteRequest request) {
		Note note = findNote(userId, id, noteId);
		note.rewrite(request.content());
		return NoteResponse.from(note);
	}

	public void deleteNote(Long userId, Long id, Long noteId) {
		notes.delete(findNote(userId, id, noteId));
	}

	/** Aplica un cambio de estado y traduce a HTTP las reglas que no se cumplan. */
	private ApplicationResponse change(Long userId, Long id, Consumer<JobApplication> action) {
		JobApplication application = find(userId, id);
		try {
			action.accept(application);
		}
		catch (IllegalArgumentException ex) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, ex.getMessage());
		}
		catch (IllegalStateException ex) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, ex.getMessage());
		}
		return response(application);
	}

	private ApplicationResponse response(JobApplication application) {
		return ApplicationResponse.from(application,
				notes.findByApplicationIdOrderByCreatedAtDesc(application.getId()));
	}

	private JobApplication find(Long userId, Long id) {
		return applications.findByIdAndUserId(id, userId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Esa postulación no existe."));
	}

	private Note findNote(Long userId, Long id, Long noteId) {
		return notes.findByIdAndApplicationId(noteId, find(userId, id).getId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Esa anotación no existe."));
	}

	private static LocalDate notInTheFuture(LocalDate date) {
		// El servidor corre en UTC: se tolera un dia por los husos horarios que van adelantados.
		if (date.isAfter(LocalDate.now(ZoneOffset.UTC).plusDays(1))) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La fecha no puede estar en el futuro.");
		}
		return date;
	}
}
