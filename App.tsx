import React from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MobileLabSoundRepository } from "./src/features/sound/data/mobilelabRepository";
import { SoundApp } from "./src/features/sound/presentation/SoundApp";
import { SoundStore } from "./src/features/sound/presentation/store";

const endpoint =
  process.env.EXPO_PUBLIC_MOBILELAB_URL ||
  (Platform.OS === "android"
    ? "http://10.0.2.2:4566"
    : "http://127.0.0.1:4566");
const store = new SoundStore(new MobileLabSoundRepository(endpoint));

export default function App() {
  return (
    <SafeAreaProvider>
      <SoundApp store={store} endpoint={endpoint} />
    </SafeAreaProvider>
  );
}
