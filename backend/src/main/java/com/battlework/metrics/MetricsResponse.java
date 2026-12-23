package com.battlework.metrics;

import java.util.List;

import com.battlework.application.ApplicationStatus;

/**
 * @param averageProgress avance promedio, de 0 (todas en la mira) a 100 (todas contratado); null sin postulaciones.
 *                        Las descartadas cuentan en la fase a la que llegaron
 * @param responseRate    % de las enviadas que recibieron respuesta; null si aun no hay enviadas
 * @param interviewRate   % de las enviadas que llegaron a entrevista; null si aun no hay enviadas
 */
public record MetricsResponse(int total, Double averageProgress, ApplicationStatus closestStage, Integer responseRate,
		Integer interviewRate, int offers, int discarded, List<StageMetrics> stages) {

	/**
	 * @param reached     postulaciones que llegaron a esta fase o la pasaron
	 * @param current     postulaciones que estan ahora en esta fase, sin las descartadas
	 * @param averageDays dias promedio en la fase antes de pasar a otra; null si ninguna ha salido de ella
	 */
	public record StageMetrics(ApplicationStatus status, int reached, int current, Double averageDays) {
	}
}
