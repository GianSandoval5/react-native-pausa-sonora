import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  closeExperiment,
  contextLabel,
  ExperimentOutcome,
  QuietExperiment,
  SoundContext,
  SoundObservation,
  SoundSource,
  sourceLabel,
  upsertExperiment,
} from "../domain/models";
import { SoundStore } from "./store";

type Screen =
  | { name: "home" }
  | { name: "observationForm"; id?: string }
  | { name: "detail"; id: string }
  | { name: "experimentForm"; id: string }
  | { name: "closeExperiment"; observationId: string; experimentId: string }
  | { name: "patterns" };
const colors = {
  ink: "#17324D",
  blue: "#3976A8",
  mist: "#EEF5F7",
  paper: "#FAF7F0",
  coral: "#E76F51",
  sage: "#4B8B72",
  white: "#FFFFFF",
  muted: "#607080",
};
const sources: SoundSource[] = [
  "traffic",
  "neighbors",
  "home",
  "construction",
  "other",
];
const contexts: SoundContext[] = ["focus", "rest", "conversation", "other"];

export function SoundApp({
  store,
  endpoint,
}: {
  store: SoundStore;
  endpoint: string;
}) {
  const [, render] = useState(0);
  const [stack, setStack] = useState<Screen[]>([{ name: "home" }]);
  const screen = stack[stack.length - 1];
  useEffect(() => store.subscribe(() => render((value) => value + 1)), [store]);
  useEffect(() => {
    void store.refresh();
  }, [store]);
  const push = (next: Screen) => setStack((value) => [...value, next]);
  const back = () =>
    setStack((value) => (value.length > 1 ? value.slice(0, -1) : value));
  const home = () => setStack([{ name: "home" }]);
  return (
    <SafeAreaView style={styles.safe}>
      {screen.name === "home" && (
        <Home store={store} endpoint={endpoint} push={push} />
      )}
      {screen.name === "observationForm" && (
        <ObservationForm
          initial={screen.id ? store.byId(screen.id) : undefined}
          onBack={back}
          onSave={async (value) => {
            if (await store.save(value)) home();
          }}
        />
      )}
      {screen.name === "detail" && (
        <Detail
          store={store}
          id={screen.id}
          push={push}
          onBack={back}
          onDeleted={home}
        />
      )}
      {screen.name === "experimentForm" && (
        <ExperimentForm
          observation={store.byId(screen.id)}
          onBack={back}
          onSave={async (value) => {
            const observation = store.byId(screen.id);
            if (
              observation &&
              (await store.save(upsertExperiment(observation, value)))
            )
              back();
          }}
        />
      )}
      {screen.name === "closeExperiment" && (
        <CloseExperiment
          observation={store.byId(screen.observationId)}
          experimentId={screen.experimentId}
          onBack={back}
          onSave={async (outcome, note) => {
            const observation = store.byId(screen.observationId);
            if (
              observation &&
              (await store.save(
                closeExperiment(
                  observation,
                  screen.experimentId,
                  outcome,
                  note,
                ),
              ))
            )
              back();
          }}
        />
      )}
      {screen.name === "patterns" && <Patterns store={store} onBack={back} />}
    </SafeAreaView>
  );
}

function Header({
  title,
  onBack,
  action,
}: {
  title: string;
  onBack?: () => void;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      {onBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          onPress={onBack}
          style={styles.back}
        >
          <Text style={styles.backText}>‹</Text>
        </Pressable>
      )}
      <Text style={styles.headerTitle}>{title}</Text>
      {action ?? <View style={styles.headerSpace} />}
    </View>
  );
}
function Button({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        secondary && styles.buttonSecondary,
        disabled && styles.disabled,
      ]}
    >
      <Text
        style={[styles.buttonText, secondary && styles.buttonSecondaryText]}
      >
        {label}
      </Text>
    </Pressable>
  );
}
function Chip<T extends string>({
  value,
  selected,
  label,
  onPress,
}: {
  value: T;
  selected: boolean;
  label: string;
  onPress: (value: T) => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={() => onPress(value)}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}
function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  keyboardType = "default",
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: "default" | "numeric";
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        keyboardType={keyboardType}
        style={[styles.input, multiline && styles.multiline]}
      />
    </View>
  );
}
function Empty({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>◌</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      {action}
    </View>
  );
}

function Home({
  store,
  endpoint,
  push,
}: {
  store: SoundStore;
  endpoint: string;
  push: (screen: Screen) => void;
}) {
  const { width } = useWindowDimensions();
  const observations = store.sorted();
  return (
    <View style={styles.flex}>
      <Header
        title="Pausa Sonora"
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ver patrones"
            onPress={() => push({ name: "patterns" })}
          >
            <Text style={styles.headerAction}>Patrones</Text>
          </Pressable>
        }
      />
      {store.loading && observations.length === 0 ? (
        <ActivityIndicator
          accessibilityLabel="Cargando observaciones"
          style={styles.loader}
          color={colors.blue}
        />
      ) : store.error && observations.length === 0 ? (
        <Empty
          title="No pudimos abrir tu bitácora"
          body={`${store.error}\n${endpoint}`}
          action={
            <Button label="Reintentar" onPress={() => void store.refresh()} />
          }
        />
      ) : observations.length === 0 ? (
        <Empty
          title="Observa sin medir"
          body="Registra cómo percibes un ambiente y prueba un cambio pequeño. La app no mide decibelios ni diagnostica efectos."
          action={
            <Button
              label="Nueva observación"
              onPress={() => push({ name: "observationForm" })}
            />
          }
        />
      ) : (
        <ScrollView
          contentContainerStyle={[styles.content, width > 700 && styles.wide]}
        >
          <Text style={styles.hero}>Tus ambientes, con contexto</Text>
          <Text style={styles.subtitle}>
            Percepción personal, no sonómetro. Busca patrones antes de decidir
            un cambio.
          </Text>
          {store.error && (
            <View style={styles.banner}>
              <Text style={styles.bannerText}>{store.error}</Text>
              <Pressable onPress={() => void store.refresh()}>
                <Text style={styles.link}>Reintentar</Text>
              </Pressable>
            </View>
          )}
          {observations.map((item) => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Abrir observación en ${item.place}`}
              key={item.id}
              onPress={() => push({ name: "detail", id: item.id })}
              style={styles.card}
            >
              <View style={styles.rowBetween}>
                <View style={styles.flex}>
                  <Text style={styles.cardTitle}>{item.place}</Text>
                  <Text style={styles.meta}>
                    {sourceLabel(item.source)} · {contextLabel(item.context)}
                  </Text>
                </View>
                <View style={styles.intensity}>
                  <Text style={styles.intensityValue}>
                    {item.perceivedIntensity}/5
                  </Text>
                  <Text style={styles.intensityLabel}>percibida</Text>
                </View>
              </View>
              <Text style={styles.cardFoot}>
                {item.experiments.length} experimentos ·{" "}
                {dateText(item.observedAt)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Nueva observación"
        onPress={() => push({ name: "observationForm" })}
        style={styles.fab}
      >
        <Text style={styles.fabText}>＋</Text>
      </Pressable>
    </View>
  );
}

function ObservationForm({
  initial,
  onBack,
  onSave,
}: {
  initial?: SoundObservation;
  onBack: () => void;
  onSave: (value: SoundObservation) => Promise<void>;
}) {
  const [place, setPlace] = useState(initial?.place ?? "");
  const [source, setSource] = useState<SoundSource>(
    initial?.source ?? "traffic",
  );
  const [context, setContext] = useState<SoundContext>(
    initial?.context ?? "focus",
  );
  const [intensity, setIntensity] = useState(initial?.perceivedIntensity ?? 3);
  const [note, setNote] = useState(initial?.note ?? "");
  const [error, setError] = useState("");
  const save = async () => {
    if (!place.trim()) {
      setError("Indica el lugar.");
      return;
    }
    setError("");
    await onSave({
      id: initial?.id ?? `${Date.now()}`,
      place: place.trim(),
      source,
      context,
      perceivedIntensity: intensity as 1 | 2 | 3 | 4 | 5,
      observedAt: initial?.observedAt ?? new Date().toISOString(),
      note: note.trim(),
      experiments: initial?.experiments ?? [],
    });
  };
  return (
    <View style={styles.flex}>
      <Header
        title={initial ? "Editar observación" : "Nueva observación"}
        onBack={onBack}
      />
      <ScrollView contentContainerStyle={styles.form}>
        <Text style={styles.hero}>Describe el momento</Text>
        <Field
          label="Lugar"
          value={place}
          onChangeText={setPlace}
          placeholder="Ej. escritorio junto a la ventana"
        />
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <Text style={styles.label}>Fuente percibida</Text>
        <View style={styles.chips}>
          {sources.map((value) => (
            <Chip
              key={value}
              value={value}
              selected={source === value}
              label={sourceLabel(value)}
              onPress={setSource}
            />
          ))}
        </View>
        <Text style={styles.label}>Contexto</Text>
        <View style={styles.chips}>
          {contexts.map((value) => (
            <Chip
              key={value}
              value={value}
              selected={context === value}
              label={contextLabel(value)}
              onPress={setContext}
            />
          ))}
        </View>
        <Text style={styles.label}>Intensidad percibida: {intensity}/5</Text>
        <View style={styles.chips}>
          {[1, 2, 3, 4, 5].map((value) => (
            <Chip
              key={value}
              value={`${value}`}
              selected={intensity === value}
              label={`${value}`}
              onPress={() => setIntensity(value as 1 | 2 | 3 | 4 | 5)}
            />
          ))}
        </View>
        <Field
          label="Nota opcional"
          value={note}
          onChangeText={setNote}
          multiline
          placeholder="¿Qué estabas haciendo?"
        />
        <Button label="Guardar observación" onPress={() => void save()} />
      </ScrollView>
    </View>
  );
}

function Detail({
  store,
  id,
  push,
  onBack,
  onDeleted,
}: {
  store: SoundStore;
  id: string;
  push: (screen: Screen) => void;
  onBack: () => void;
  onDeleted: () => void;
}) {
  const item = store.byId(id);
  if (!item)
    return (
      <View style={styles.flex}>
        <Header title="Detalle" onBack={onBack} />
        <Empty
          title="Observación no disponible"
          body="Actualiza la bitácora e inténtalo nuevamente."
        />
      </View>
    );
  const remove = () =>
    Alert.alert(
      "¿Eliminar observación?",
      "También se eliminarán sus experimentos.",
      [
        { text: "Cancelar" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            if (await store.remove(id)) onDeleted();
          },
        },
      ],
    );
  return (
    <View style={styles.flex}>
      <Header
        title="Detalle"
        onBack={onBack}
        action={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Editar observación"
            onPress={() => push({ name: "observationForm", id })}
          >
            <Text style={styles.headerAction}>Editar</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.hero}>{item.place}</Text>
        <Text style={styles.subtitle}>
          {sourceLabel(item.source)} · {contextLabel(item.context)} ·{" "}
          {dateText(item.observedAt)}
        </Text>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>{item.perceivedIntensity}/5</Text>
          <Text style={styles.metricLabel}>
            Intensidad percibida, no decibelios
          </Text>
        </View>
        {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Experimentos tranquilos</Text>
          <Pressable onPress={() => push({ name: "experimentForm", id })}>
            <Text style={styles.link}>Agregar</Text>
          </Pressable>
        </View>
        {item.experiments.length === 0 ? (
          <Empty
            title="Aún no probaste un cambio"
            body="Define una acción reversible: mover el lugar, cerrar una puerta o cambiar el horario."
          />
        ) : (
          item.experiments.map((experiment) => (
            <View key={experiment.id} style={styles.card}>
              <Text style={styles.cardTitle}>{experiment.action}</Text>
              <Text style={styles.meta}>
                {dateText(experiment.plannedFor)} ·{" "}
                {outcomeText(experiment.outcome)}
              </Text>
              {experiment.note ? (
                <Text style={styles.cardFoot}>{experiment.note}</Text>
              ) : null}
              {!experiment.outcome && (
                <Button
                  label="Registrar resultado"
                  secondary
                  onPress={() =>
                    push({
                      name: "closeExperiment",
                      observationId: id,
                      experimentId: experiment.id,
                    })
                  }
                />
              )}
            </View>
          ))
        )}
        <Button label="Eliminar observación" secondary onPress={remove} />
      </ScrollView>
    </View>
  );
}

function ExperimentForm({
  observation,
  onBack,
  onSave,
}: {
  observation?: SoundObservation;
  onBack: () => void;
  onSave: (value: QuietExperiment) => Promise<void>;
}) {
  const [action, setAction] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");
  if (!observation)
    return (
      <View style={styles.flex}>
        <Header title="Experimento" onBack={onBack} />
        <Empty title="Observación no disponible" body="Vuelve a la bitácora." />
      </View>
    );
  const save = async () => {
    if (!action.trim() || Number.isNaN(Date.parse(date))) {
      setError("Completa una acción y fecha válidas.");
      return;
    }
    await onSave({
      id: `${Date.now()}`,
      action: action.trim(),
      plannedFor: new Date(`${date}T12:00:00`).toISOString(),
    });
  };
  return (
    <View style={styles.flex}>
      <Header title="Nuevo experimento" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.form}>
        <Text style={styles.hero}>Prueba un cambio pequeño</Text>
        <Text style={styles.subtitle}>
          Debe ser seguro, reversible y observable. No hagas obras ni manipules
          fuentes peligrosas.
        </Text>
        <Field
          label="Acción"
          value={action}
          onChangeText={setAction}
          placeholder="Ej. mover el escritorio por una tarde"
        />
        <Field label="Fecha (AAAA-MM-DD)" value={date} onChangeText={setDate} />
        {error ? (
          <Text accessibilityRole="alert" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <Button label="Guardar experimento" onPress={() => void save()} />
      </ScrollView>
    </View>
  );
}

function CloseExperiment({
  observation,
  experimentId,
  onBack,
  onSave,
}: {
  observation?: SoundObservation;
  experimentId: string;
  onBack: () => void;
  onSave: (outcome: ExperimentOutcome, note: string) => Promise<void>;
}) {
  const experiment = observation?.experiments.find(
    (item) => item.id === experimentId,
  );
  const [outcome, setOutcome] = useState<ExperimentOutcome>("better");
  const [note, setNote] = useState("");
  if (!experiment)
    return (
      <View style={styles.flex}>
        <Header title="Resultado" onBack={onBack} />
        <Empty title="Experimento no disponible" body="Vuelve al detalle." />
      </View>
    );
  return (
    <View style={styles.flex}>
      <Header title="Registrar resultado" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.form}>
        <Text style={styles.hero}>{experiment.action}</Text>
        <Text style={styles.label}>¿Cómo se percibió el ambiente?</Text>
        <View style={styles.chips}>
          {(["better", "same", "worse"] as ExperimentOutcome[]).map((value) => (
            <Chip
              key={value}
              value={value}
              selected={outcome === value}
              label={outcomeText(value)}
              onPress={setOutcome}
            />
          ))}
        </View>
        <Field
          label="Nota opcional"
          value={note}
          onChangeText={setNote}
          multiline
          placeholder="¿Qué cambió en ese contexto?"
        />
        <Button
          label="Guardar resultado"
          onPress={() => void onSave(outcome, note)}
        />
      </ScrollView>
    </View>
  );
}

function Patterns({
  store,
  onBack,
}: {
  store: SoundStore;
  onBack: () => void;
}) {
  const completed = store.completedExperiments();
  const sourceCounts = useMemo(
    () =>
      sources
        .map((source) => ({
          source,
          count: store.observations.filter((item) => item.source === source)
            .length,
        }))
        .filter((item) => item.count > 0)
        .sort((a, b) => b.count - a.count),
    [store.observations],
  );
  return (
    <View style={styles.flex}>
      <Header title="Patrones" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.hero}>Aprender sin prometer precisión</Text>
        <Text style={styles.subtitle}>
          Conteos de tus registros. No son mediciones acústicas ni evidencia
          clínica.
        </Text>
        <View style={styles.metricsRow}>
          <View style={styles.metricSmall}>
            <Text style={styles.metricSmallValue}>
              {store.observations.length}
            </Text>
            <Text>observaciones</Text>
          </View>
          <View style={styles.metricSmall}>
            <Text style={styles.metricSmallValue}>{store.betterCount()}</Text>
            <Text>cambios mejores</Text>
          </View>
        </View>
        <Text style={styles.sectionTitle}>Fuentes registradas</Text>
        {sourceCounts.length === 0 ? (
          <Empty
            title="Sin patrones todavía"
            body="Registra observaciones para comparar contextos."
          />
        ) : (
          sourceCounts.map(({ source, count }) => (
            <View key={source} style={styles.patternRow}>
              <Text style={styles.cardTitle}>{sourceLabel(source)}</Text>
              <Text style={styles.patternCount}>{count}</Text>
            </View>
          ))
        )}
        <Text style={styles.sectionTitle}>Resultados recientes</Text>
        {completed
          .slice(-5)
          .reverse()
          .map(({ observation, experiment }) => (
            <View key={experiment.id} style={styles.card}>
              <Text style={styles.cardTitle}>{experiment.action}</Text>
              <Text style={styles.meta}>
                {observation.place} · {outcomeText(experiment.outcome)}
              </Text>
            </View>
          ))}
      </ScrollView>
    </View>
  );
}

const dateText = (value: string) =>
  new Date(value).toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
const outcomeText = (value?: ExperimentOutcome) =>
  value === "better"
    ? "Mejor"
    : value === "same"
      ? "Igual"
      : value === "worse"
        ? "Peor"
        : "Pendiente";

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  header: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: "#DDE7EA",
  },
  headerTitle: { fontSize: 21, fontWeight: "800", color: colors.ink },
  headerAction: { color: colors.blue, fontWeight: "800", padding: 10 },
  headerSpace: { width: 48 },
  back: { width: 48, minHeight: 48, justifyContent: "center" },
  backText: { fontSize: 38, color: colors.ink },
  loader: { flex: 1 },
  content: { padding: 20, paddingBottom: 110, gap: 13 },
  wide: { maxWidth: 760, width: "100%", alignSelf: "center" },
  form: { padding: 20, paddingBottom: 60, gap: 17 },
  hero: { fontSize: 29, fontWeight: "900", color: colors.ink, lineHeight: 34 },
  subtitle: { fontSize: 16, color: colors.muted, lineHeight: 23 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 17,
    gap: 8,
    borderWidth: 1,
    borderColor: "#DDE7EA",
  },
  cardTitle: { fontSize: 18, fontWeight: "800", color: colors.ink },
  meta: { color: colors.muted },
  cardFoot: { color: colors.ink, marginTop: 4 },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  intensity: {
    backgroundColor: colors.mist,
    borderRadius: 14,
    padding: 10,
    alignItems: "center",
  },
  intensityValue: { fontSize: 19, fontWeight: "900", color: colors.blue },
  intensityLabel: { fontSize: 11, color: colors.muted },
  fab: {
    position: "absolute",
    right: 22,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.coral,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
  },
  fabText: { color: colors.white, fontSize: 31 },
  empty: {
    flex: 1,
    padding: 28,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  emptyIcon: { fontSize: 52, color: colors.blue },
  emptyTitle: {
    fontSize: 23,
    fontWeight: "900",
    textAlign: "center",
    color: colors.ink,
  },
  emptyBody: {
    fontSize: 16,
    lineHeight: 23,
    textAlign: "center",
    color: colors.muted,
    marginBottom: 8,
  },
  button: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    marginTop: 8,
  },
  buttonText: { color: colors.white, fontWeight: "800", fontSize: 16 },
  buttonSecondary: {
    backgroundColor: colors.mist,
    borderWidth: 1,
    borderColor: "#C8D8DE",
  },
  buttonSecondaryText: { color: colors.ink },
  disabled: { opacity: 0.5 },
  field: { gap: 7 },
  label: { fontWeight: "800", color: colors.ink, fontSize: 15 },
  input: {
    minHeight: 50,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#C8D8DE",
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    color: colors.ink,
  },
  multiline: { minHeight: 94, paddingTop: 13, textAlignVertical: "top" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderRadius: 18,
    paddingVertical: 10,
    paddingHorizontal: 13,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: "#C8D8DE",
  },
  chipSelected: { backgroundColor: colors.blue, borderColor: colors.blue },
  chipText: { color: colors.ink, fontWeight: "700" },
  chipTextSelected: { color: colors.white },
  error: { color: "#A33A2A", fontWeight: "700" },
  banner: { backgroundColor: "#FFF0EC", borderRadius: 13, padding: 14, gap: 6 },
  bannerText: { color: "#7A2F24" },
  link: { color: colors.blue, fontWeight: "900", paddingVertical: 4 },
  metric: { backgroundColor: colors.mist, borderRadius: 18, padding: 20 },
  metricValue: { fontSize: 34, fontWeight: "900", color: colors.blue },
  metricLabel: { color: colors.muted },
  note: { fontSize: 16, lineHeight: 23, color: colors.ink },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: colors.ink,
    marginTop: 12,
  },
  metricsRow: { flexDirection: "row", gap: 12 },
  metricSmall: {
    flex: 1,
    backgroundColor: colors.white,
    padding: 17,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#DDE7EA",
  },
  metricSmallValue: { fontSize: 31, fontWeight: "900", color: colors.sage },
  patternRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: colors.white,
    padding: 16,
    borderRadius: 14,
  },
  patternCount: { fontWeight: "900", fontSize: 19, color: colors.blue },
});
