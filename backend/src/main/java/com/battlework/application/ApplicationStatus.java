package com.battlework.application;

/** Fases de una postulacion, en el orden en que se avanza. */
public enum ApplicationStatus {
	EN_LA_MIRA,
	ENVIADA,
	RESPONDIDA,
	PRIMERA_ENTREVISTA,
	ENTREVISTA_TECNICA,
	ACEPTADO,
	CONTRATADO;

	public boolean hasReached(ApplicationStatus other) {
		return compareTo(other) >= 0;
	}
}
