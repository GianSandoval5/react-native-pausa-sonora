No todo ambiente incómodo necesita una cifra inventada: a veces primero necesitamos contexto.

Hoy presento **Pausa Sonora**, una app React Native con Expo para registrar cómo percibimos un ambiente durante una actividad, probar un cambio pequeño y comparar el resultado. Permite documentar lugar, fuente percibida, contexto e intensidad subjetiva; crear experimentos reversibles —como cambiar de espacio u horario— y cerrar cada prueba como mejor, igual o peor.

La decisión técnica más importante fue lo que la app **no** hace: no usa el micrófono, no mide decibelios y no ofrece conclusiones médicas. En arquitectura separé dominio, datos y presentación con un repositorio inyectable. El CRUD usa HTTP sobre MobileLab 1.1.0, con SQLite local, semillas sintéticas y una prueba que reinicia el servicio para validar persistencia real.

Código: https://github.com/GianSandoval5/react-native-pausa-sonora

¿Qué cambio pequeño te ayuda a recuperar concentración o descanso en un ambiente ruidoso?

Gian Sandoval / Arquitecto Mobile

#ReactNative #Expo #ArquitecturaMobile #MobileLab #OpenSource
