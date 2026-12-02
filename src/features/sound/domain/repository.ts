import { SoundObservation } from "./models";

export interface SoundRepository {
  list(): Promise<SoundObservation[]>;
  save(value: SoundObservation): Promise<SoundObservation>;
  remove(id: string): Promise<void>;
}
