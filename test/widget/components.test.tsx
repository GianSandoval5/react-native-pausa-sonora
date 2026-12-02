import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { SoundRepository } from "../../src/features/sound/domain/repository";
import { SoundObservation } from "../../src/features/sound/domain/models";
import { SoundApp } from "../../src/features/sound/presentation/SoundApp";
import { SoundStore } from "../../src/features/sound/presentation/store";

class MemoryRepository implements SoundRepository {
  values: SoundObservation[] = [];
  async list() {
    return this.values;
  }
  async save(value: SoundObservation) {
    this.values = [
      ...this.values.filter((item) => item.id !== value.id),
      value,
    ];
    return value;
  }
  async remove(id: string) {
    this.values = this.values.filter((item) => item.id !== id);
  }
}
describe("flujos críticos", () => {
  it("muestra vacío y valida nueva observación", async () => {
    const store = new SoundStore(new MemoryRepository());
    const ui = render(<SoundApp store={store} endpoint="http://local" />);
    await waitFor(() => expect(ui.getByText("Observa sin medir")).toBeTruthy());
    fireEvent.press(ui.getByText("Nueva observación"));
    fireEvent.press(ui.getByText("Guardar observación"));
    expect(ui.getByText("Indica el lugar.")).toBeTruthy();
  });
  it("abre el detalle desde la lista", async () => {
    const repo = new MemoryRepository();
    repo.values = [
      {
        id: "one",
        place: "Escritorio",
        source: "traffic",
        context: "focus",
        perceivedIntensity: 4,
        observedAt: "2026-12-02T10:00:00.000Z",
        note: "demo",
        experiments: [],
      },
    ];
    const ui = render(
      <SoundApp store={new SoundStore(repo)} endpoint="http://local" />,
    );
    await waitFor(() => expect(ui.getByText("Escritorio")).toBeTruthy());
    fireEvent.press(ui.getByLabelText("Abrir observación en Escritorio"));
    expect(ui.getByText("Intensidad percibida, no decibelios")).toBeTruthy();
  });
});
