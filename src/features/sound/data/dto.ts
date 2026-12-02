import { SoundObservation, validateObservation } from "../domain/models";

export interface SoundObservationDto {
  id: string;
  place: string;
  source: SoundObservation["source"];
  context: SoundObservation["context"];
  perceivedIntensity: SoundObservation["perceivedIntensity"];
  observedAt: string;
  note: string;
  experiments: SoundObservation["experiments"];
}

export const toDto = (value: SoundObservation): SoundObservationDto => ({
  ...validateObservation(value),
  experiments: value.experiments.map((item) => ({ ...item })),
});
export const fromDto = (value: SoundObservationDto): SoundObservation =>
  validateObservation({
    ...value,
    experiments: (value.experiments ?? []).map((item) => ({ ...item })),
  });
