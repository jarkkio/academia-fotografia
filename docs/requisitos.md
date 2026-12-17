# Alcance y trazabilidad inicial

La especificación de 18 apartados del propietario es la línea base; no se eliminan requisitos por estar pendientes. Esta primera entrega no reemplaza el documento original. Nombre comercial pendiente.

| Bloque | Disponible en DEV 0.1.0 | Pendiente |
|---|---|---|
| Academia | 10 rutas visibles; 7 lecciones reales de fundamentos/exposición/matemáticas | resto del temario de 10 niveles |
| Laboratorio | exposición, equivalencia, inverso cuadrado, ND, número guía y distancia, profundidad de campo y ángulo | apertura visual, movimiento, ruido, focal, recorte, perspectiva, planos, ángulos, composición, histograma, rango dinámico, posición/potencia flash, equilibrio ambiente/flash, esquemas, dureza, temperatura, WB, CTO/CTB, modificadores, grading, máscaras, aspecto |
| Campo | 6 paneles de cálculo compartidos, glosario, consulta breve | NPF/regla 500, impresión, diagramador, EXIF, comparación, selector, diagnóstico, guías, equivalencia focal y potencia inversa |
| Mi equipo | inventario local y carga inicial sin validar | catálogo oficial y personalización con datos verificados |
| Aprendizaje | quiz con feedback, intentos, aprobaciones, notas, favoritos, última lección, búsqueda, práctica autorreportada, exportación/importación | diagnóstico, marcadores diferenciados, repaso espaciado, tarjetas, retos, itinerarios personalizados, evaluación práctica |
| UI/PWA | navegación responsive, tema claro/oscuro/auto, iconos, manifest, SW | pruebas de instalación y accesibilidad, mejora visual, descarga selectiva |
| QA | pruebas matemáticas en build | Playwright, axe, Lighthouse, matriz dispositivos, revisión pedagógica, licencias, seguridad, recuperación de datos, validación científica independiente |
| Entornos | dev/main, dos URLs Cloudflare configuradas por propietario | comprobar aislamiento, rollback, pipeline CI y protección efectiva antes de release |

## Temario macro preservado
1 Fundamentos: cámara, luz, óptica básica, sensores, formatos, RAW/JPEG, resolución, rango dinámico, obturación.
2 Exposición: apertura/DOF/bokeh, tiempo/movimiento, ISO/ruido, medición, modos, histogramas, compensación, bracketing, ETTR.
3 Matemáticas: stops y fracciones, EV/EV100, equivalencia, reciprocidad, escalas f/T, inverso cuadrado, número guía/potencia, DOF, hiperfocal, ND, logaritmos.
4 Óptica/enfoque: focal, ángulo, recorte, perspectiva, objetivos, distorsión, aberraciones, viñeteo, difracción, estabilización, AF/MF, seguimiento.
5 Lenguaje: todos los planos y ángulos definidos por propietario, comparaciones del mismo sujeto, composición, proporciones, narrativa y formatos.
6 Luz natural: dureza, tamaño aparente, intensidad, dirección, sombras, ventana, hora dorada/azul, reflectores, difusores, temperatura y WB.
7 Flash prioritario: directo/rebotado/remoto, disparadores, grupos/canales, TTL/manual/Multi, compensación, potencia, duración, reciclaje, sincronía/HSS/cortinillas, distancia, ambiente, grupos, ratios, errores y todos los modificadores.
8 Retrato: dirección, poses, expresión, vestuario, localizaciones, moodboards, color, consentimiento, diagramas de todos los esquemas originales.
9 Edición: RAW, curvas, niveles, HSL, grading, máscaras, retoque, ruido, enfoque, óptica, XMP, color/ICC, exportación, organización, respaldos y herramientas gratuitas.
10 Especializaciones: todos los géneros originales, portafolio, curaduría, estilo.

## DMADV y roadmap
Define: alcance anterior, usuario principiante y fotógrafo avanzado, costo cero, privacidad.
Measure: CTQ de exactitud, usabilidad, accesibilidad, aprendizaje y disponibilidad; métricas objetivo, no resultados.
Analyze: riesgos de simulación, almacenamiento, licencias, alcance y coste.
Design: primera vertical actual; siguiente prioridad flash, luz, matemáticas y composición visual.
Verify: matriz de pruebas por versión y revisión humana previa a release.
DMAIC tras liberación: observar problemas con consentimiento, analizar causas y controlar cambios. No telemetría externa por defecto.

Próximas entregas: ampliar fundamentos + flash y exposición; planos/ángulos y composición controlada; diagramador de iluminación; progreso avanzado; óptica/revelado/especialización; QA integral; producción solo con autorización.

## Incremento DEV 0.2.0
- 15 lecciones y 9 paneles: se añaden siete lecciones de flash y una de fracciones de stop; balance ambiente/flash, potencia requerida y factor de stop.
- Modelos ideales con supuestos visibles; sin simulación HSS/TTL ni especificaciones de equipo inferidas. Se conservan los IDs y esquema local 1.
- Pendientes: esquemas de iluminación, modificadores detallados, planos/ángulos, composición, catálogo verificado y validación visual/educativa multidispositivo. Ningún requisito se elimina.
- Incidencia Safari: usar raíz canónica sin redirecciones en caché; el usuario confirmó recuperación en navegación normal. Validación de futuras actualizaciones PWA aún pendiente.

## Incremento DEV 0.3.0
- 25 lecciones y 14 paneles: 10 planos, 11 ángulos o puntos de vista, composición y siete proporciones, diagramador con ocho presets y tamaño angular de fuente.
- Diagramas propios SVG. Los recortes no simulan cambios de perspectiva; los diagramas de ángulos muestran posiciones, no fotografías. Las sombras del laboratorio de dureza son ilustrativas.
- Los esquemas se ajustan mediante controles de posición, altura y distancia de las luces; arrastre directo, guardado/exportación de esquemas, comparativas fotográficas reales, presets adicionales, composición avanzada y modificadores exhaustivos quedan pendientes.
- Pruebas de geometría y trazabilidad agregadas al build. Conservado esquema de progreso 1; validación real en Safari/PWA, accesibilidad y pedagógica pendientes.
- Referencias nuevas: Nikon, Adobe, Tamron, University of Florida, Oxford University Press (resumen), Creative Hut y MPB. Sin código ni despliegues en main.

## DEV 0.4.0 · Cámara virtual
- Laboratorio → Cámara virtual. Escena sintética de rotor a 1 vuelta/s. Referencia temporal, dos retos sin impacto en progreso, histograma de salida, comparación y reinicio.
- Se reutiliza flashBalance para separar exposición y respuesta ISO. Desenfoque y grano ilustrativos, sin calibración de cámara. Referencia educativa https://cdn.cambridgeincolour.com/tutorials/camera-exposure.htm
- QA manual: f/2 a 1/500 s conserva el ambiente de f/4 a 1/125 s. Con estos últimos ajustes y flash a 1/4 a 2 m se espera 50 % de destello. Comparar, volver y reiniciar. Pendiente validar en Safari y dispositivos físicos.

## DEV 0.5.0 · Retrato y luz
- Laboratorio → Luz sobre tu foto. Copia local temporal en canvas sRGB hasta 800 px, ajuste general y máscara radial, original y recorte de canales. Sin persistencia, envío ni modificación del archivo. JPEG, PNG y WebP hasta 20 MB. HEIC y RAW pendientes.
- Laboratorio → Esquemas de iluminación. Arrastre en planta, orientación del modelo y órbita de cámara a 4 m. Los controles permiten ajustes con teclado. Los esquemas recuperan la geometría inicial al seleccionarlos. Pendientes guardado de planos, posiciones libres de cámara/modelo y validación táctil en equipos físicos.
- La edición de tonos no predice sombras. QA: un paso local sobre gris 128 produce 176 en el centro y 128 fuera. Arrastrar luz principal a la derecha debe aproximar 90°. Volver a la muestra descarta la foto.

### 0.5.1
Al modificar el esquema, el consejo pasa a posición personalizada para evitar atribuir sombras de un preset a otra geometría.

## DEV 0.6.0 · Flash manual
- Nivel 7, elección de modificadores y evaluación. Laboratorio → Flash paso a paso. Cuatro retos independientes con barras en unidades lineales y correcciones. Se conserva el progreso por ID. El porcentaje puede bajar al crecer el temario a 26 lecciones.
- Referencias de Profoto enlazadas en la lección. El límite de 1/250 s y la pérdida de un paso son supuestos de práctica. Sin inferir compatibilidad, HSS ni transmisión del equipo personal.
- QA: soluciones 1/8, 1/1, 1/250 s y 1/2. A 1/500 s no se deben presentar valores de exposición. Las prácticas libres no certifican progreso.

## DEV 0.7.0 · Mi equipo
- Catálogo local con fichas oficiales por variante. La selección explícita de objetivos activa el cálculo con ILCE-6000. El iT32 usa NG nominal 18 m. No se certifica interoperabilidad de cámara, X5S y flash. Ajustes sugeridos para ensayos.
- La plantilla excluye A7 III por corrección del propietario. Se respetan los registros anteriores, incluso A7 III si ya existe. Los respaldos de esquema 1 admiten un ID de modelo opcional validado por tipo. No se infieren variantes de nombres libres.
- QA: cargar plantilla, vincular SEL50F18, comprobar 75 mm equivalentes y 26.4°, recargar y verificar. A ISO 100 y 1/4 de potencia a f/8 se esperan 1.125 m teóricos. Pendiente ensayo físico.
