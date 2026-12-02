import { SoundObservation } from "../../src/features/sound/domain/models";
import { SoundRepository } from "../../src/features/sound/domain/repository";
import { SoundStore } from "../../src/features/sound/presentation/store";

const sample = (id = "one"): SoundObservation => ({
  id,
  place: "Sala",
  source: "home",
  context: "rest",
  perceivedIntensity: 2,
  observedAt: "2026-12-02T10:00:00.000Z",
  note: "",
  experiments: [
    {
      id: `e-${id}`,
      action: "Cerrar puerta",
      plannedFor: "2026-12-03T10:00:00.000Z",
      outcome: "better",
    },
  ],
});
class MemoryRepository implements SoundRepository {
  values = new Map<string, SoundObservation>();
  fail = false;
  async list() {
    if (this.fail) throw new Error("fallo de prueba");
    return [...this.values.values()];
  }
  async save(value: SoundObservation) {
    if (this.fail) throw new Error("fallo de prueba");
    this.values.set(value.id, value);
    return value;
  }
  async remove(id: string) {
    if (this.fail) throw new Error("fallo de prueba");
    this.values.delete(id);
  }
}
describe("SoundStore", () => {
  it("carga, guarda, ordena y elimina", async () => {
    const repo = new MemoryRepository();
    repo.values.set("one", sample());
    const store = new SoundStore(repo);
    await store.refresh();
    expect(store.sorted()[0].id).toBe("one");
    expect(await store.save(sample("two"))).toBe(true);
    expect(store.betterCount()).toBe(2);
    expect(await store.remove("one")).toBe(true);
    expect(store.byId("one")).toBeUndefined();
  });
  it("notifica y expone errores", async () => {
    const repo = new MemoryRepository();
    repo.fail = true;
    const store = new SoundStore(repo);
    const listener = jest.fn();
    store.subscribe(listener);
    await store.refresh();
    expect(store.error).toContain("fallo de prueba");
    expect(store.loading).toBe(false);
    expect(listener).toHaveBeenCalled();
  });
});
