export type SoundContext = "focus" | "rest" | "conversation" | "other";
export type SoundSource =
  "traffic" | "neighbors" | "home" | "construction" | "other";
export type ExperimentOutcome = "better" | "same" | "worse";

export interface QuietExperiment {
  id: string;
  action: string;
  plannedFor: string;
  outcome?: ExperimentOutcome;
  note?: string;
}

export interface SoundObservation {
  id: string;
  place: string;
  source: SoundSource;
  context: SoundContext;
  perceivedIntensity: 1 | 2 | 3 | 4 | 5;
  observedAt: string;
  note: string;
  experiments: QuietExperiment[];
}

export function validateObservation(value: SoundObservation): SoundObservation {
  if (
    !value.id.trim() ||
    !value.place.trim() ||
    value.place.length > 80 ||
    value.note.length > 240
  )
    throw new Error("Observación inválida");
  if (
    value.perceivedIntensity < 1 ||
    value.perceivedIntensity > 5 ||
    Number.isNaN(Date.parse(value.observedAt))
  )
    throw new Error("Intensidad o fecha inválida");
  const ids = new Set<string>();
  for (const item of value.experiments) {
    if (
      !item.id.trim() ||
      !item.action.trim() ||
      item.action.length > 120 ||
      Number.isNaN(Date.parse(item.plannedFor))
    )
      throw new Error("Experimento inválido");
    if (ids.has(item.id)) throw new Error("Experimentos duplicados");
    ids.add(item.id);
  }
  return value;
}

export function upsertExperiment(
  observation: SoundObservation,
  experiment: QuietExperiment,
): SoundObservation {
  const next = observation.experiments.filter(
    (item) => item.id !== experiment.id,
  );
  return validateObservation({
    ...observation,
    experiments: [...next, experiment],
  });
}

export function closeExperiment(
  observation: SoundObservation,
  id: string,
  outcome: ExperimentOutcome,
  note: string,
): SoundObservation {
  if (!observation.experiments.some((item) => item.id === id))
    throw new Error("El experimento ya no existe");
  return validateObservation({
    ...observation,
    experiments: observation.experiments.map((item) =>
      item.id === id ? { ...item, outcome, note: note.trim() } : item,
    ),
  });
}

export function sourceLabel(value: SoundSource): string {
  return {
    traffic: "Tránsito",
    neighbors: "Vecindario",
    home: "Hogar",
    construction: "Obra",
    other: "Otro",
  }[value];
}

export function contextLabel(value: SoundContext): string {
  return {
    focus: "Concentración",
    rest: "Descanso",
    conversation: "Conversación",
    other: "Otro",
  }[value];
}
