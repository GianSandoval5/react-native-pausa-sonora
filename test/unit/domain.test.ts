import {
  closeExperiment,
  SoundObservation,
  upsertExperiment,
  validateObservation,
} from "../../src/features/sound/domain/models";

const sample = (): SoundObservation => ({
  id: "one",
  place: "Escritorio",
  source: "traffic",
  context: "focus",
  perceivedIntensity: 3,
  observedAt: "2026-12-02T10:00:00.000Z",
  note: "",
  experiments: [],
});
describe("reglas de dominio", () => {
  it("valida una observación", () =>
    expect(validateObservation(sample()).place).toBe("Escritorio"));
  it("rechaza lugar vacío e intensidad fuera de rango", () => {
    expect(() => validateObservation({ ...sample(), place: "" })).toThrow();
    expect(() =>
      validateObservation({ ...sample(), perceivedIntensity: 7 as never }),
    ).toThrow();
  });
  it("agrega y actualiza un experimento", () => {
    const first = upsertExperiment(sample(), {
      id: "e1",
      action: "Mover mesa",
      plannedFor: "2026-12-03T10:00:00.000Z",
    });
    const next = upsertExperiment(first, {
      ...first.experiments[0],
      action: "Cerrar puerta",
    });
    expect(next.experiments).toHaveLength(1);
    expect(next.experiments[0].action).toBe("Cerrar puerta");
  });
  it("cierra un experimento", () => {
    const value = upsertExperiment(sample(), {
      id: "e1",
      action: "Mover mesa",
      plannedFor: "2026-12-03T10:00:00.000Z",
    });
    expect(
      closeExperiment(value, "e1", "better", "más claro").experiments[0],
    ).toMatchObject({ outcome: "better", note: "más claro" });
  });
  it("rechaza cierre inexistente y duplicados", () => {
    expect(() => closeExperiment(sample(), "x", "same", "")).toThrow();
    const experiment = {
      id: "e1",
      action: "Mover",
      plannedFor: "2026-12-03T10:00:00.000Z",
    };
    expect(() =>
      validateObservation({
        ...sample(),
        experiments: [experiment, experiment],
      }),
    ).toThrow("duplicados");
  });
});
