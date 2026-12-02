import { fromDto, toDto } from "../../src/features/sound/data/dto";
import {
  DataFailure,
  MobileLabSoundRepository,
} from "../../src/features/sound/data/mobilelabRepository";
import { SoundObservation } from "../../src/features/sound/domain/models";

const sample = (): SoundObservation => ({
  id: "one/1",
  place: "Sala",
  source: "home",
  context: "conversation",
  perceivedIntensity: 2,
  observedAt: "2026-12-02T10:00:00.000Z",
  note: "demo",
  experiments: [
    {
      id: "e",
      action: "Cerrar puerta",
      plannedFor: "2026-12-03T10:00:00.000Z",
      outcome: "better",
      note: "ok",
    },
  ],
});
const response = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
describe("DTO y adaptador", () => {
  it("serializa ida y vuelta", () =>
    expect(fromDto(toDto(sample()))).toEqual(sample()));
  it("usa GET y PUT con id codificado", async () => {
    const seen: string[] = [];
    const client = jest.fn(
      async (url: string | URL | Request, init?: RequestInit) => {
        seen.push(`${init?.method ?? "GET"} ${String(url)}`);
        return response(
          init?.body ? JSON.parse(String(init.body)) : [toDto(sample())],
        );
      },
    ) as typeof fetch;
    const repo = new MobileLabSoundRepository("http://local", client);
    expect((await repo.list())[0].place).toBe("Sala");
    expect((await repo.save(sample())).id).toBe("one/1");
    expect(seen[1]).toContain("one%2F1");
  });
  it("mapea HTTP inválido", async () => {
    const client = jest.fn(async () => response({}, 503)) as typeof fetch;
    await expect(
      new MobileLabSoundRepository("http://local", client).list(),
    ).rejects.toBeInstanceOf(DataFailure);
  });
  it("mapea JSON incompatible", async () => {
    const client = jest.fn(async () => response({})) as typeof fetch;
    await expect(
      new MobileLabSoundRepository("http://local", client).list(),
    ).rejects.toThrow("datos no válidos");
  });
  it("mapea error de red y confirmación inválida", async () => {
    const network = jest.fn(async () => {
      throw new TypeError("offline");
    }) as typeof fetch;
    await expect(
      new MobileLabSoundRepository("http://local", network).list(),
    ).rejects.toThrow("conectar");
    const bad = jest.fn(async () => response({})) as typeof fetch;
    await expect(
      new MobileLabSoundRepository("http://local", bad).save(sample()),
    ).rejects.toThrow("no confirmó");
  });
});
