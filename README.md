<!-- mobile-factory:hero -->
<div align="center">
  <h1>Pausa Sonora</h1>
  <p>Bitácora privada de percepción sonora y experimentos contextuales con Expo y MobileLab SQLite.</p>
  <p>
    <a href="https://github.com/GianSandoval5/react-native-pausa-sonora/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/GianSandoval5/react-native-pausa-sonora/actions/workflows/ci.yml/badge.svg?branch=main"></a>
    <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-245e57?style=flat-square"></a>
    <img alt="Framework" src="https://img.shields.io/badge/framework-React%20Native-245e57?style=flat-square">
  </p>
  <p><a href="CONTRIBUTING.md">Contribuir</a> · <a href="CODE_OF_CONDUCT.md">Código de conducta</a> · <a href="SECURITY.md">Seguridad</a> · <a href="LICENSE">Licencia</a></p>
</div>

<div align="center">

# 🌿 Pausa Sonora

**Observa el contexto. Prueba un cambio. Aprende del resultado.**

[![Expo](https://img.shields.io/badge/Expo-57-000020?logo=expo)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.86.3-61DAFB?logo=react)](https://reactnative.dev)
[![CI](https://github.com/GianSandoval5/react-native-pausa-sonora/actions/workflows/ci.yml/badge.svg)](https://github.com/GianSandoval5/react-native-pausa-sonora/actions/workflows/ci.yml)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-4B8B72.svg)](LICENSE)

[Funciones](#funcionalidades) · [Instalación](#instalación-desde-cero) · [MobileLab](#mobilelab-data-api) · [Arquitectura](#arquitectura) · [Pruebas](#calidad-y-pruebas) · [Seguridad](SECURITY.md)

</div>

Pausa Sonora es una bitácora privada para registrar cómo se percibe un ambiente sonoro durante una actividad, probar cambios pequeños y comparar resultados. No usa el micrófono, no mide decibelios, no diagnostica efectos en la salud y no sustituye una evaluación acústica profesional.

La idea responde a la relevancia del ruido ambiental documentada por la [Organización Mundial de la Salud](https://www.who.int/europe/publications/i/item/9789289053563) y el informe [Environmental noise in Europe 2025](https://www.eea.europa.eu/en/analysis/publications/environmental-noise-in-europe-2025), sin convertir recomendaciones poblacionales en mediciones personales ficticias.

## Funcionalidades

- Tablero adaptable con carga, vacío, error, reintento y observaciones ordenadas.
- Registro validado de lugar, fuente percibida, contexto, intensidad subjetiva y nota.
- Detalle y edición de cada observación.
- Experimentos seguros y reversibles, con fecha y acción concreta.
- Cierre del experimento como mejor, igual o peor, más una nota contextual.
- Patrones locales por fuente y resultados, sin puntuaciones clínicas.
- CRUD persistente en SQLite local mediante HTTP y [MobileLab](https://github.com/GianSandoval5/MobileLab).

## Pantallas

La versión 1.0 contiene seis pantallas: inicio, formulario de observación, detalle, formulario de experimento, resultado y patrones. La pieza gráfica de difusión representa estos flujos; no se presenta como captura de un dispositivo real.

## Stack y versiones verificadas

| Componente | Versión |
|---|---|
| Expo | 57.0.33 |
| React Native | 0.86.3 |
| React | 19.2.3 |
| TypeScript | 6.0.3, modo estricto |
| MobileLab | 1.1.0 |
| Node | 22 en CI |

Expo SDK 57 usa React Native 0.86 y permite exportar el bundle Android con Metro. El resultado de `expo export` es un **bundle JavaScript**, no un APK nativo.

## Instalación desde cero

Requiere Node 22, npm, Expo y MobileLab 1.1.0.

```bash
git clone https://github.com/GianSandoval5/react-native-pausa-sonora.git
cd react-native-pausa-sonora
npm ci
mobilelab start --headless
npm run android
```

Instala el CLI desde los [Releases oficiales de MobileLab](https://github.com/GianSandoval5/MobileLab/releases), verifica su checksum y comprueba `mobilelab --version`. El proceso local debe seguir ejecutándose mientras usas la app.

## MobileLab Data API

`mobilelab.yaml` configura el proceso local y `mobilelab/data.yaml` declara únicamente `/api/sound-observations`. La app usa `GET`, `PUT` y `DELETE` HTTP normales. Los SDK de eventos de MobileLab son opcionales y no son clientes de base de datos.

| Entorno | URL base |
|---|---|
| Android Emulator | `http://10.0.2.2:4566` |
| iOS Simulator / web local | `http://127.0.0.1:4566` |
| Dispositivo físico | `http://IP_DE_TU_EQUIPO:4566` |

Configura una URL sin editar código:

```bash
EXPO_PUBLIC_MOBILELAB_URL=http://192.168.1.20:4566 npm run android
```

MobileLab es un **sandbox de desarrollo y CI**, no un servicio alojado. No requiere cuentas, pero tampoco ofrece seguridad de producción. Las semillas están marcadas como sintéticas; `.db`, `.db-*`, `.state.json`, claves y datos reales están excluidos.

## Calidad y pruebas

```bash
npx prettier --check App.tsx src test tool
npm run typecheck
npx expo install --check
npx jest --ci --coverage --runInBand
npx expo export --platform android
python3 scripts/verify_mobilelab.py
```

La última prueba compila el adaptador TypeScript, levanta MobileLab en un directorio temporal, ejecuta CRUD real, reinicia el servicio y comprueba que observación, experimento y resultado persistieron en SQLite. Las pruebas Jest normales usan HTTP simulado y no necesitan backend.

## Arquitectura

```text
src/features/sound/
├── domain/        # modelos, reglas y contrato SoundRepository
├── data/          # DTO y adaptador HTTP MobileLab inyectable
└── presentation/  # store observable y seis pantallas
```

`App.tsx` realiza la inyección. Consulta [integración remota](docs/integracion-remota.md) para sustituir el sandbox por un backend real sin acoplar dominio ni interfaz.

## Límites reales

- No mide presión sonora, frecuencia, dosis, exposición ni decibelios.
- No utiliza ubicación, micrófono, cuentas ni sincronización entre dispositivos.
- Necesita MobileLab ejecutándose durante desarrollo.
- Los patrones son conteos de percepción personal, no evidencia médica, legal o acústica.
- No se generó APK; CI valida un bundle Android de Expo/Metro.

## Hoja de ruta

- Exportación manual de registros sin identificadores personales.
- Recordatorios locales opcionales para revisar experimentos.
- Comparación por franja horaria con accesibilidad reforzada.

## Comunidad y licencia

Consulta [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), [SECURITY.md](SECURITY.md), [CHANGELOG.md](CHANGELOG.md) y [avisos de terceros](THIRD_PARTY_NOTICES.md). El código original se distribuye bajo licencia [MIT](LICENSE).

Creado por **Gian Sandoval — Arquitecto Mobile**.

- GitHub: https://github.com/GianSandoval5
- LinkedIn: https://www.linkedin.com/in/giansandoval/
- Web: https://giansandoval.com

Si Pausa Sonora te resulta útil, deja una ⭐ para ayudar a que otras personas la encuentren.


## Conecta con Gian Sandoval

Si este proyecto te sirve, deja una ⭐ en el repositorio para apoyar la serie de proyectos abiertos.

- GitHub: https://github.com/GianSandoval5
- LinkedIn: https://www.linkedin.com/in/giansandoval/
- Web: https://giansandoval.com

**Gian Sandoval — Arquitecto Mobile**
