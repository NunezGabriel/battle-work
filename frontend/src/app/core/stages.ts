export type StageKey =
  | 'EN_LA_MIRA'
  | 'ENVIADA'
  | 'RESPONDIDA'
  | 'PRIMERA_ENTREVISTA'
  | 'ENTREVISTA_TECNICA'
  | 'ACEPTADO'
  | 'CONTRATADO';

export interface Stage {
  key: StageKey;
  label: string;
}

/** Fases en el orden del proceso, el mismo que usa el backend. */
export const STAGES: readonly Stage[] = [
  { key: 'EN_LA_MIRA', label: 'En la mira' },
  { key: 'ENVIADA', label: 'Enviada' },
  { key: 'RESPONDIDA', label: 'Respondida' },
  { key: 'PRIMERA_ENTREVISTA', label: 'Primera entrevista' },
  { key: 'ENTREVISTA_TECNICA', label: 'Entrevista técnica' },
  { key: 'ACEPTADO', label: 'Aceptado' },
  { key: 'CONTRATADO', label: 'Contratado' },
];

/** Estado aparte de la línea: el proceso terminó, y la postulación conserva la fase a la que llegó. */
export const DISCARDED = 'DESCARTADA';

export type StateKey = StageKey | typeof DISCARDED;

/** Lo que se muestra como estado: la fase o, si el proceso terminó, "Descartada". */
export function stateOf(application: { status: StageKey; discardedOn: string | null }): StateKey {
  return application.discardedOn ? DISCARDED : application.status;
}

export function stageIndex(key: StageKey): number {
  return STAGES.findIndex((stage) => stage.key === key);
}

export function stateLabel(key: StateKey): string {
  return key === DISCARDED ? 'Descartada' : STAGES[stageIndex(key)].label;
}
