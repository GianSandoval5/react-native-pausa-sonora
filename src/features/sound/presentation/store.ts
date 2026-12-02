import { SoundObservation } from "../domain/models";
import { SoundRepository } from "../domain/repository";

export type Listener = () => void;
export class SoundStore {
  observations: SoundObservation[] = [];
  loading = false;
  error?: string;
  private listeners = new Set<Listener>();
  constructor(private readonly repository: SoundRepository) {}
  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  private emit() {
    this.listeners.forEach((listener) => listener());
  }
  byId(id: string) {
    return this.observations.find((item) => item.id === id);
  }
  sorted() {
    return [...this.observations].sort((a, b) =>
      b.observedAt.localeCompare(a.observedAt),
    );
  }
  completedExperiments() {
    return this.observations.flatMap((observation) =>
      observation.experiments
        .filter((item) => item.outcome)
        .map((experiment) => ({ observation, experiment })),
    );
  }
  betterCount() {
    return this.completedExperiments().filter(
      ({ experiment }) => experiment.outcome === "better",
    ).length;
  }
  async refresh() {
    await this.run(async () => {
      this.observations = await this.repository.list();
    });
  }
  async save(value: SoundObservation) {
    let ok = false;
    await this.run(async () => {
      const saved = await this.repository.save(value);
      const next = this.observations.filter((item) => item.id !== saved.id);
      this.observations = [...next, saved];
      ok = true;
    });
    return ok;
  }
  async remove(id: string) {
    let ok = false;
    await this.run(async () => {
      await this.repository.remove(id);
      this.observations = this.observations.filter((item) => item.id !== id);
      ok = true;
    });
    return ok;
  }
  private async run(operation: () => Promise<void>) {
    if (this.loading) return;
    this.loading = true;
    this.error = undefined;
    this.emit();
    try {
      await operation();
    } catch (error) {
      this.error = error instanceof Error ? error.message : "Error inesperado";
    } finally {
      this.loading = false;
      this.emit();
    }
  }
}
