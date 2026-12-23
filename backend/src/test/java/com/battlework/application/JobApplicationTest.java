package com.battlework.application;

import static com.battlework.application.ApplicationStatus.EN_LA_MIRA;
import static com.battlework.application.ApplicationStatus.ENVIADA;
import static com.battlework.application.ApplicationStatus.PRIMERA_ENTREVISTA;
import static com.battlework.application.ApplicationStatus.RESPONDIDA;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

import java.time.LocalDate;

import org.junit.jupiter.api.Test;

class JobApplicationTest {

	private static final LocalDate DAY_1 = LocalDate.of(2026, 12, 1);

	private final JobApplication application = new JobApplication(1L,
			new ApplicationDetails("Stark", "Backend", null, null, null), EN_LA_MIRA, DAY_1);

	@Test
	void advancingKeepsTheDateOfEachStage() {
		application.moveTo(ENVIADA, DAY_1.plusDays(2));
		application.moveTo(PRIMERA_ENTREVISTA, DAY_1.plusDays(9));

		assertThat(application.getStatus()).isEqualTo(PRIMERA_ENTREVISTA);
		assertThat(application.getStages()).containsExactly(
				java.util.Map.entry(EN_LA_MIRA, DAY_1),
				java.util.Map.entry(ENVIADA, DAY_1.plusDays(2)),
				java.util.Map.entry(PRIMERA_ENTREVISTA, DAY_1.plusDays(9)));
	}

	@Test
	void goingBackDropsTheLaterStages() {
		application.moveTo(ENVIADA, DAY_1.plusDays(2));
		application.moveTo(RESPONDIDA, DAY_1.plusDays(5));
		application.moveTo(ENVIADA, DAY_1.plusDays(3));

		assertThat(application.getStatus()).isEqualTo(ENVIADA);
		assertThat(application.getStages()).containsOnlyKeys(EN_LA_MIRA, ENVIADA)
				.containsEntry(ENVIADA, DAY_1.plusDays(3));
	}

	@Test
	void rejectsADateBeforeThePreviousStageAndChangesNothing() {
		application.moveTo(ENVIADA, DAY_1.plusDays(2));

		assertThatIllegalArgumentException().isThrownBy(() -> application.moveTo(RESPONDIDA, DAY_1.plusDays(1)));

		assertThat(application.getStatus()).isEqualTo(ENVIADA);
		assertThat(application.getStages()).containsOnlyKeys(EN_LA_MIRA, ENVIADA);
	}

	@Test
	void discardingKeepsTheStageItReachedAndResumingContinuesFromThere() {
		application.moveTo(ENVIADA, DAY_1.plusDays(2));

		application.discard(DAY_1.plusDays(10));
		assertThat(application.isDiscarded()).isTrue();
		assertThat(application.getStatus()).isEqualTo(ENVIADA);
		assertThatIllegalStateException().isThrownBy(() -> application.moveTo(RESPONDIDA, DAY_1.plusDays(11)));

		application.resume();
		application.moveTo(RESPONDIDA, DAY_1.plusDays(11));
		assertThat(application.isDiscarded()).isFalse();
		assertThat(application.getStages()).containsOnlyKeys(EN_LA_MIRA, ENVIADA, RESPONDIDA);
	}

	@Test
	void cannotBeDiscardedBeforeItsLastStage() {
		application.moveTo(ENVIADA, DAY_1.plusDays(2));

		assertThatIllegalArgumentException().isThrownBy(() -> application.discard(DAY_1.plusDays(1)));
		assertThat(application.isDiscarded()).isFalse();
	}
}
