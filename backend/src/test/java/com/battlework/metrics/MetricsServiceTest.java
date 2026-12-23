package com.battlework.metrics;

import static com.battlework.application.ApplicationStatus.CONTRATADO;
import static com.battlework.application.ApplicationStatus.EN_LA_MIRA;
import static com.battlework.application.ApplicationStatus.ENVIADA;
import static com.battlework.application.ApplicationStatus.PRIMERA_ENTREVISTA;
import static com.battlework.application.ApplicationStatus.RESPONDIDA;
import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.List;

import com.battlework.application.ApplicationDetails;
import com.battlework.application.ApplicationStatus;
import com.battlework.application.JobApplication;
import org.junit.jupiter.api.Test;

class MetricsServiceTest {

	private static final LocalDate DAY_1 = LocalDate.of(2026, 12, 1);

	@Test
	void withoutApplicationsThereAreNoAverages() {
		MetricsResponse metrics = MetricsService.calculate(List.of());

		assertThat(metrics.total()).isZero();
		assertThat(metrics.averageProgress()).isNull();
		assertThat(metrics.closestStage()).isNull();
		assertThat(metrics.responseRate()).isNull();
		assertThat(metrics.stages()).hasSize(7).allMatch(s -> s.reached() == 0 && s.averageDays() == null);
	}

	@Test
	void averagesTheProgressAndCountsHowFarEachOneGot() {
		// Posiciones 0, 1, 3 y 6 de 6: promedio 2.5 -> 41.7 %.
		MetricsResponse metrics = MetricsService.calculate(List.of(
				at(EN_LA_MIRA), at(ENVIADA), at(PRIMERA_ENTREVISTA), at(CONTRATADO)));

		assertThat(metrics.averageProgress()).isEqualTo(41.7);
		assertThat(metrics.closestStage()).isEqualTo(PRIMERA_ENTREVISTA);
		assertThat(metrics.stages()).extracting(MetricsResponse.StageMetrics::reached)
				.containsExactly(4, 3, 2, 2, 1, 1, 1);
		assertThat(metrics.stages()).extracting(MetricsResponse.StageMetrics::current)
				.containsExactly(1, 1, 0, 1, 0, 0, 1);
		assertThat(metrics.responseRate()).isEqualTo(67);
		assertThat(metrics.interviewRate()).isEqualTo(67);
		assertThat(metrics.offers()).isEqualTo(1);
	}

	@Test
	void averagesTheDaysSpentInEachStageBeforeMovingOn() {
		JobApplication first = at(ENVIADA);
		first.moveTo(RESPONDIDA, DAY_1.plusDays(4));
		JobApplication second = at(ENVIADA);
		second.moveTo(PRIMERA_ENTREVISTA, DAY_1.plusDays(9));

		MetricsResponse metrics = MetricsService.calculate(List.of(first, second));

		assertThat(metrics.stages().get(ENVIADA.ordinal()).averageDays()).isEqualTo(6.5);
		assertThat(metrics.stages().get(RESPONDIDA.ordinal()).averageDays()).isNull();
	}

	@Test
	void discardedOnesCountInTheStageTheyReachedButAreNotThereNow() {
		JobApplication discarded = at(PRIMERA_ENTREVISTA);
		discarded.discard(DAY_1.plusDays(3));

		MetricsResponse metrics = MetricsService.calculate(List.of(at(PRIMERA_ENTREVISTA), discarded));

		assertThat(metrics.averageProgress()).isEqualTo(50.0);
		assertThat(metrics.discarded()).isEqualTo(1);
		var interview = metrics.stages().get(PRIMERA_ENTREVISTA.ordinal());
		assertThat(interview.reached()).isEqualTo(2);
		assertThat(interview.current()).isEqualTo(1);
	}

	private static JobApplication at(ApplicationStatus status) {
		return new JobApplication(1L, new ApplicationDetails("Empresa", "Cargo", null, null, null), status, DAY_1);
	}
}
