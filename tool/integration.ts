import { MobileLabSoundRepository } from "../src/features/sound/data/mobilelabRepository";
import {
  SoundObservation,
  upsertExperiment,
  closeExperiment,
} from "../src/features/sound/domain/models";

const [base, phase] = process.argv.slice(2);
const repo = new MobileLabSoundRepository(base);
async function main() {
  const id = "integration-sound-observation";
  if (phase === "write") {
    const source: SoundObservation = {
      id,
      place: "Sandbox integration",
      source: "home",
      context: "focus",
      perceivedIntensity: 3,
      observedAt: "2026-12-02T10:00:00.000Z",
      note: "synthetic",
      experiments: [],
    };
    const withExperiment = upsertExperiment(source, {
      id: "exp",
      action: "Mover escritorio",
      plannedFor: "2026-12-03T10:00:00.000Z",
    });
    const saved = await repo.save(
      closeExperiment(withExperiment, "exp", "better", "synthetic result"),
    );
    if (saved.experiments[0].outcome !== "better")
      throw new Error("write failed");
  } else {
    const saved = (await repo.list()).find((item) => item.id === id);
    if (!saved || saved.experiments[0].note !== "synthetic result")
      throw new Error("restart persistence failed");
    await repo.remove(id);
    if ((await repo.list()).some((item) => item.id === id))
      throw new Error("delete failed");
  }
}
void main();
