# Sustituir MobileLab por un backend de producción

`App.tsx` inyecta `MobileLabSoundRepository` mediante el contrato `SoundRepository`. No hay servicio alojado, autenticación ni cuenta conectada.

1. Implementa el mismo contrato con HTTPS y un DTO versionado.
2. Añade autenticación real, autorización por recurso, cifrado, revocación y borrado de cuenta.
3. Define migraciones, conflictos, idempotencia, retención mínima y telemetría con consentimiento.
4. Prueba 401/403/409/429/5xx, reintentos y sincronización antes de admitir datos personales.
5. Conserva MobileLab para desarrollo, CI y pruebas contractuales.

No apuntes `EXPO_PUBLIC_MOBILELAB_URL` a Internet: MobileLab es un sandbox, no un backend productivo.
