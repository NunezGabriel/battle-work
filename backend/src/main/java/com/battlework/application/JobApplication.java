package com.battlework.application;

import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.SortedMap;
import java.util.TreeMap;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapKeyColumn;
import jakarta.persistence.MapKeyEnumerated;
import jakarta.persistence.Table;

@Entity
@Table(name = "applications")
public class JobApplication {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, updatable = false)
	private Long userId;

	@Column(nullable = false)
	private String company;

	@Column(nullable = false)
	private String position;

	private String jobUrl;
	private String location;
	private String salary;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private ApplicationStatus status;

	@ElementCollection
	@CollectionTable(name = "application_stages", joinColumns = @JoinColumn(name = "application_id"))
	@MapKeyColumn(name = "status")
	@MapKeyEnumerated(EnumType.STRING)
	@Column(name = "reached_on", nullable = false)
	private Map<ApplicationStatus, LocalDate> stages = new HashMap<>();

	/** Dia en que el proceso termino sin contratacion; null mientras sigue en pie. */
	private LocalDate discardedOn;

	@Column(nullable = false)
	private Instant createdAt;

	@Column(nullable = false)
	private Instant updatedAt;

	protected JobApplication() {
	}

	public JobApplication(Long userId, ApplicationDetails details, ApplicationStatus status, LocalDate reachedOn) {
		this.userId = userId;
		this.createdAt = Instant.now();
		updateDetails(details);
		moveTo(status, reachedOn);
	}

	public void updateDetails(ApplicationDetails details) {
		this.company = details.company().strip();
		this.position = details.position().strip();
		this.jobUrl = details.jobUrl();
		this.location = details.location();
		this.salary = details.salary();
		this.updatedAt = Instant.now();
	}

	/**
	 * Lleva la postulacion a una fase. Al retroceder se descartan las fechas de las fases posteriores,
	 * para que la linea de tiempo y las metricas reflejen solo lo que de verdad paso.
	 */
	public void moveTo(ApplicationStatus target, LocalDate reachedOn) {
		if (discardedOn != null) {
			throw new IllegalStateException("Retoma la postulación antes de cambiarle la fase.");
		}
		boolean beforePreviousStage = stages.entrySet().stream()
				.anyMatch(stage -> stage.getKey().compareTo(target) < 0 && stage.getValue().isAfter(reachedOn));
		if (beforePreviousStage) {
			throw new IllegalArgumentException("La fecha no puede ser anterior a la de la fase previa.");
		}
		for (ApplicationStatus stage : ApplicationStatus.values()) {
			if (stage.compareTo(target) > 0) {
				stages.remove(stage);
			}
		}
		stages.put(target, reachedOn);
		this.status = target;
		this.updatedAt = Instant.now();
	}

	/** Cierra el proceso. La fase no se toca: queda como registro de hasta donde llego. */
	public void discard(LocalDate date) {
		if (stages.values().stream().anyMatch(reachedOn -> reachedOn.isAfter(date))) {
			throw new IllegalArgumentException("La fecha no puede ser anterior a la de la última fase.");
		}
		this.discardedOn = date;
		this.updatedAt = Instant.now();
	}

	/** Vuelve a la fase en la que estaba cuando se descarto. */
	public void resume() {
		this.discardedOn = null;
		this.updatedAt = Instant.now();
	}

	public boolean isDiscarded() {
		return discardedOn != null;
	}

	/** Fechas por fase, en el orden del proceso. */
	public SortedMap<ApplicationStatus, LocalDate> getStages() {
		return new TreeMap<>(stages);
	}

	public Long getId() {
		return id;
	}

	public String getCompany() {
		return company;
	}

	public String getPosition() {
		return position;
	}

	public String getJobUrl() {
		return jobUrl;
	}

	public String getLocation() {
		return location;
	}

	public String getSalary() {
		return salary;
	}

	public ApplicationStatus getStatus() {
		return status;
	}

	public LocalDate getDiscardedOn() {
		return discardedOn;
	}

	public Instant getUpdatedAt() {
		return updatedAt;
	}
}
