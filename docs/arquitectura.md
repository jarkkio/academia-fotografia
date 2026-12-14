# Arquitectura · ADR-001 (provisional)

Entrega vertical 0.1.0, exclusivamente DEV. PWA estática, navegador, ES modules, HTML/CSS nativos, IndexedDB, SVG y Service Worker. Node estándar para construir sin dependencias. Svelte/TypeScript/Vite se consideraron; para esta primera entrega se elige una base nativa para minimizar dependencia y garantizar build reproducible sin librerías. Reevaluar con la expansión de estados y el laboratorio. No se afirma aprobación definitiva de cambio de stack.

- src/content: lecciones, glosario, fuentes, rutas, equipo inicial.
- src/core/math.js: funciones puras; valores numéricos sin redondear en cálculo.
- src/core/storage.js: perfil local, esquema 1, importación validada.
- src/ui/labs.js: presentación de calculadoras y diagramas; no duplica ecuaciones.
- src/app.js: navegación hash, interfaz, progreso, búsqueda.
- scripts/build.js: ejecuta pruebas, genera dist, iconos y caché versionada.
- tests: casos deterministas. El resultado de la prueba matemática no certifica exactitud óptica real.
- DEV dev / PROD main; dos orígenes Pages independientes. No fusionar sin autorización.

## Offline y privacidad
Cacheo del contenido esencial tras primera visita con conexión. Recursos externos de referencia requieren red. Actualización de service worker sin skipWaiting deliberadamente: cerrar pestañas anteriores para activar versión. IndexedDB por origen; sin sincronización ni garantías frente a borrado del navegador. Respaldo JSON manual. No se envían fotografías ni credenciales. No activar servicios de pago. El repositorio es público: nunca guardar notas ni fotos privadas en Git.

## Riesgos
Fórmulas: pruebas por referencia + revisión externa; bloquear build si falla. Modelos físicos: supuestos visibles. Sobrecarga: capas. Pérdida de progreso: import/export, migración por esquema, error visible. Compatibilidad: QA real en Safari iOS, Android y escritorio pendiente. Rendimiento/accesibilidad: objetivos LCP <=2.5s y WCAG 2.2 AA no medidos aún. Licencias: SVG original; enlaces externos sin copiar imágenes. Equipo: no afirmar especificaciones sin verificar. Costo: vigilar límites gratuitos. Actualizaciones: verificar rollback, caché y migración en DEV antes de PROD. No hay puntuaciones FMEA inventadas.

## Criterios de salida
Pruebas matemáticas 100%; 0 errores críticos; navegación y persistencia verificadas; evaluación solo al responder correctamente; QA manual táctil y teclado; prueba offline tras instalación; importación dañada no altera datos; referencias y modelos revisados; autorización de propietario. Objetivo educativo >=90% se validará con evaluación de transferencia, no con el cuestionario inicial únicamente.
