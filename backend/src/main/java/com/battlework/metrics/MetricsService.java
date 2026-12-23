package com.battlework.metrics;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.OptionalDouble;

import com.battlework.application.ApplicationStatus;
import com.battlework.application.JobApplication;
import com.battlework.application.JobApplicationRepository;
import com.battlework.metrics.MetricsResponse.StageMetrics;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MetricsService {

	private static final ApplicationStatus[] STAGES = ApplicationStatus.values();
	private static final int LAST_STAGE = STAGES.length - 1;

	private final JobApplicationRepository applications;

	public MetricsService(JobApplicationRepository applications) {
		this.applications = applications;
	}

	@Transactional(readOnly = true)
	public MetricsResponse forUser(Long userId) {
		return calculate(applications.findWithStagesByUserId(userId));
	}

	static MetricsResponse calculate(List<JobApplication> applications) {
		OptionalDouble averageStage = applications.stream().mapToInt(a -> a.getStatus().ordinal()).average();
		Map<ApplicationStatus, List<Long>> days = daysPerStage(applications);

		List<StageMetrics> stages = Arrays.stream(STAGES)
				.map(stage -> new StageMetrics(stage,
						reached(applications, stage),
						(int) applications.stream().filter(a -> a.getStatus() == stage && !a.isDiscarded()).count(),
						average(days.getOrDefault(stage, List.of()))))
				.toList();

		int sent = reached(applications, ApplicationStatus.ENVIADA);
		return new MetricsResponse(
				applications.size(),
				averageStage.isPresent() ? round(averageStage.getAsDouble() / LAST_STAGE * 100) : null,
				averageStage.isPresent() ? STAGES[(int) Math.round(averageStage.getAsDouble())] : null,
				percentage(reached(applications, ApplicationStatus.RESPONDIDA), sent),
				percentage(reached(applications, ApplicationStatus.PRIMERA_ENTREVISTA), sent),
				reached(applications, ApplicationStatus.ACEPTADO),
				(int) applications.stream().filter(JobApplication::isDiscarded).count(),
				stages);
	}

	private static int reached(List<JobApplication> applications, ApplicationStatus stage) {
		return (int) applications.stream().filter(a -> a.getStatus().hasReached(stage)).count();
	}

	/** Dias entre cada fase registrada y la siguiente; si se salto una fase, el tiempo cuenta para la anterior. */
	private static Map<ApplicationStatus, List<Long>> daysPerStage(List<JobApplication> applications) {
		Map<ApplicationStatus, List<Long>> days = new EnumMap<>(ApplicationStatus.class);
		for (JobApplication application : applications) {
			ApplicationStatus previous = null;
			LocalDate since = null;
			for (var stage : application.getStages().entrySet()) {
				if (previous != null) {
					days.computeIfAbsent(previous, s -> new ArrayList<>())
							.add(ChronoUnit.DAYS.between(since, stage.getValue()));
				}
				previous = stage.getKey();
				since = stage.getValue();
			}
		}
		return days;
	}

	private static Double average(List<Long> values) {
		OptionalDouble average = values.stream().mapToLong(Long::longValue).average();
		return average.isPresent() ? round(average.getAsDouble()) : null;
	}

	private static Integer percentage(int part, int whole) {
		return whole == 0 ? null : Math.round(part * 100f / whole);
	}

	private static double round(double value) {
		return Math.round(value * 10) / 10.0;
	}
}
