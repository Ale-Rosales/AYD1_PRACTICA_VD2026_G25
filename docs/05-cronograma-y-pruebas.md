# Cronograma operativo y plan de aseguramiento

Este cronograma sirve como referencia inicial para el trabajo entre el 7 y el 11 de diciembre de 2026. No representa el historial real de ejecución del proyecto. La entrega oficial está prevista para el miércoles 9 y la calificación presencial se realizará el jueves 10 y el viernes 11.

Las actividades del 3 al 6 de diciembre corresponden a días ya transcurridos, por lo que no se registran como commits ficticios.

## Plan por día y dependencias

| Fecha | Carlos (201901657) | Rene (202307687) | José (201602828) | Resultado que debe quedar listo |
|---|---|---|---|---|
| Lun 7 — AM | Crear el repositorio privado y la estructura inicial; revisar el registro, el inicio de sesión y los roles. | Revisar `database/schema.sql`, `time.js`, las reglas de intervalos, la fecha de Guatemala y las tarifas. | Coordinar con Carlos, propietario del repositorio, y revisar la instalación y el esquema de la base de datos. | Rama `main` y rama `develop` creadas; API disponible, datos iniciales cargados y primer registro de la versión. |
| Lun 7 — PM | Integrar `feature/usuarios_201901657` y avanzar con `feature/espacios_201901657`. | Iniciar `feature/reservaciones_202307687`; comprobar reservas de 2 horas, conflictos y aprobación. | Completar las integraciones correspondientes e iniciar `feature/pagos_201602828`. | Inicio de sesión funcional y reservas validadas mediante la API. |
| Mar 8 — AM | Terminar el catálogo y CRUD de espacios, la interfaz adaptable y los permisos. | Terminar la lógica y el flujo de reservas; ejecutar pruebas concurrentes. | Terminar la tarjeta simulada, las transferencias y los comprobantes. | Primer recorrido completo de extremo a extremo y pull requests revisados. |
| Mar 8 — PM | Documentar RF-01 a RF-04 y las heurísticas; revisar el módulo de pagos. | Integrar la interfaz de reserva después de gestionar espacios y comprobar choques por usuario o espacio. | Integrar los cuatro reportes, los ingresos netos, las gráficas y el manual técnico. | Rama `develop` integrada y probada; documentación principal incluida. |
| Mié 9 — AM | Hacer revisión cruzada del inicio de sesión, espacios e interfaz adaptable. | Verificar con precisión fechas, estados y cancelaciones. | Corregir fallos encontrados y comprobar reportes, compilación y datos iniciales. | Pruebas críticas aprobadas. |
| Mié 9 — PM | Ensayar la demostración de cuentas y CRUD. | Ensayar la demostración de reservas, aprobación y solapamientos. | Crear `release/1.0.0`, integrar `main`, crear la etiqueta `1.0.0`, verificar el commit y preparar la entrega UEDI. | Rama `main` funcional, etiqueta correcta y repositorios privado y auxiliar configurados. |
| Jue 10 | Presentar la autenticación, los roles y la interfaz. | Presentar el control de conflictos y las reglas de reserva. | Presentar pagos, reportes y el uso de GitFlow. | Todos presentes; cualquier corrección deberá ser real y autorizada. |
| Vie 11 | Evaluación o corrección presencial si se requiere. | Evaluación o corrección presencial si se requiere. | Evaluación o corrección presencial si se requiere. | Cierre según el horario indicado por el docente. |

Durante el desarrollo se debe priorizar la funcionalidad antes que la presentación visual. No conviene dedicar tiempo a animaciones, alojamiento, notificaciones por correo, calendarios externos, pasarelas de pago reales o bibliotecas visuales adicionales hasta completar las reglas de negocio y demostrar los cuatro reportes.

Si aparece un bloqueo, se trabajará en este orden: acceso a la base de datos, autenticación, reservas, pagos y reportes.

## Secuencia de integración

1. Carlos crea la estructura inicial del repositorio y establece `database/schema.sql`, las rutas principales y las variables de entorno de ejemplo.
2. Carlos completa cuentas y roles, y fusiona la rama de usuarios.
3. Rene desarrolla el backend de reservas en archivos separados; al mismo tiempo, José trabaja en el backend de pagos.
4. Carlos integra la gestión de espacios y el catálogo. Luego, Rene incorpora la pantalla de reserva que comparte componentes con `Spaces.jsx`.
5. José integra pagos y reportes una vez disponibles las API de reservas y usuarios. Ningún cambio se deberá integrar directamente en `main`.
6. Los tres realizan las pruebas finales con una sola base MySQL de presentación. José congela `develop` al crear `release/1.0.0`.

## Matriz de pruebas indispensables

La tabla indica los resultados esperados y no los resultados obtenidos. Una prueba solo puede marcarse como APROBADA o FALLIDA cuando exista evidencia de la versión integrada.

| # | Caso | Resultado esperado | Responsable | Estado real |
|---|---|---|---|---|
| P01 | Registrar un miembro sin teléfono o institución. | HTTP 400 y un mensaje claro. | Carlos | Pendiente de confirmar |
| P02 | Registrar dos miembros con el mismo correo. | HTTP 409 y no debe existir duplicación. | Carlos | Pendiente de confirmar |
| P03 | Probar inicio de sesión de miembro con credenciales correctas e incorrectas. | JWT válido para el caso correcto y HTTP 401 para el incorrecto. | Carlos | Pendiente de confirmar |
| P04 | Iniciar sesión como administrador sin PIN o con un PIN incorrecto. | HTTP 401; después de 5 intentos debe aplicarse una limitación temporal. | Carlos | Pendiente de confirmar |
| P05 | Un miembro intenta ejecutar `POST /api/spaces`. | HTTP 403. | Carlos | Pendiente de confirmar |
| P06 | Un administrador crea, edita y cambia un espacio a mantenimiento. | El cambio aparece en administración y el espacio deja de estar disponible para miembros. | Carlos | Pendiente de confirmar |
| P07 | Reservar un pase diario para toda la jornada. | Q75; inicio y fin deben coincidir con el horario del espacio. | Rene | Pendiente de confirmar |
| P08 | Reservar una sala de juntas durante 3 horas completas. | Q360. | Rene | Pendiente de confirmar |
| P09 | Reservar una sala de juntas durante 30 minutos. | HTTP 400. | Rene | Pendiente de confirmar |
| P10 | Solicitar una capacitación de 4 horas sin motivo. | HTTP 400. | Rene | Pendiente de confirmar |
| P11 | Intentar reservar con menos de 2 horas de anticipación. | HTTP 400. | Rene | Pendiente de confirmar |
| P12 | Dos miembros reservan la misma sala con horarios superpuestos. | La segunda solicitud devuelve HTTP 409. | Rene | Pendiente de confirmar |
| P13 | Un miembro reserva dos salas distintas en el mismo horario. | La segunda solicitud devuelve HTTP 409. | Rene | Pendiente de confirmar |
| P14 | Reservar el mismo espacio en horas contiguas sin superposición. | Reservas permitidas. | Rene | Pendiente de confirmar |
| P15 | Enviar dos solicitudes concurrentes para el mismo espacio y horario. | Una devuelve 201 y la otra 409; solo debe existir un registro. | Rene | Pendiente de confirmar |
| P16 | Solicitar una capacitación y aprobarla o rechazarla. | El estado cambia de inmediato al consultar la solicitud. | Rene | Pendiente de confirmar |
| P17 | Completar el pago simulado con tarjeta. | El pago queda aprobado, la reserva se confirma y no se guarda ninguna tarjeta. | José | Pendiente de confirmar |
| P18 | Registrar una transferencia con referencia. | El pago queda pendiente hasta que el administrador lo aprueba o rechaza. | José | Pendiente de confirmar |
| P19 | Cancelar 25 horas antes una reserva pagada de Q75. | Reembolso de Q60, comprobante e historial actualizado. | José | Pendiente de confirmar |
| P20 | Cancelar una reserva 23 horas antes del inicio. | HTTP 409 y no hay reembolso. | Rene/José | Pendiente de confirmar |
| P21 | Cancelar una reserva que no tiene un pago aprobado. | No hay reembolso monetario y la reserva se libera. | José | Pendiente de confirmar |
| P22 | Registrar un cobro de Q75 y un reembolso de Q60 en el mismo mes. | El movimiento deja un ingreso neto de Q15. | José | Pendiente de confirmar |
| P23 | Consultar el historial filtrando por estado y espacio. | La lista contiene solo las reservas que cumplen ambos filtros. | José | Pendiente de confirmar |
| P24 | Consultar la ocupación por sala y franja horaria. | Se muestran porcentajes y el detalle por hora. | José | Pendiente de confirmar |
| P25 | Consultar la gráfica de cancelaciones por tipo. | Los valores corresponden a las reservas canceladas. | José | Pendiente de confirmar |
| P26 | Revisar el sitio en móvil y navegar desde el teclado. | No hay elementos superpuestos y las etiquetas y los mensajes son comprensibles. | Carlos | Pendiente de confirmar |
| P27 | Reiniciar el backend y repetir el flujo completo. | Los datos permanecen disponibles en MySQL. | Todos | Pendiente de confirmar |
| P28 | Compilar el proyecto y verificar documentación, `main` y la etiqueta `1.0.0`. | No faltan archivos y queda demostrado el flujo de Git. | Todos | Pendiente de confirmar |

Para comprobar la concurrencia, se recomienda abrir dos sesiones de usuarios diferentes y enviar al mismo tiempo un `POST /api/reservations` para el mismo espacio y fecha. Las pruebas secuenciales no son suficientes: el sistema debe evitar conflictos también cuando las solicitudes llegan simultáneamente. También se debe comprobar que un mismo usuario no pueda reservar horarios idénticos en dos salas diferentes.

## Cierre documental

El cierre se organizará de la siguiente manera: Rene revisará requerimientos y pruebas; Carlos actualizará el README, el manual de usuario y la interfaz; José preparará el manual técnico, GitFlow y la validación.

La fecha límite y la hora exacta de entrega en UEDI deben confirmarse en el curso. Los horarios internos sirven como guía y no reemplazan las instrucciones oficiales.

## Revisión de la rúbrica interna

La rúbrica tiene un total de 100 puntos.

| Criterio del enunciado | Puntos máximos | Evidencia obligatoria |
|---|---:|---|
| Análisis, requisitos y justificación tecnológica | 20 | `01-requerimientos.md`, matriz `02-manual-tecnico.md`, DER, diagrama de casos de uso y diagrama de secuencia |
| Implementación funcional | 20 | RF-01 a RF-15, P01 a P25, reembolsos y validaciones estrictas |
| GitFlow y commits | 20 | Tres aportes demostrables, ramas feature por carnet, `develop`, `release` y etiqueta `1.0.0` |
| Manuales técnicos y de usuario | 20 | `02-manual-tecnico.md`, `03-manual-usuario.md` y README |
| UI/UX | 20 | `06-heuristicas-uiux.md`, pantallas propias, diseño adaptable y al menos seis heurísticas de Nielsen |

La página 10 indica que, si la implementación funcional no supera 12 de 20 puntos, no se asignarán puntos a control de versiones, documentación ni interfaz. Por ello, antes de mejorar detalles visuales es necesario completar la funcionalidad y reunir evidencia de las pruebas.

## Lista final antes de entregar en UEDI

- [ ] Repositorio privado `AYD1_PRACTICA_VD2026_G#` con el número real y usuario auxiliar `douglasmhuit` agregado.
- [ ] Los tres integrantes tienen cambios comprobables y pueden explicar su código.
- [ ] El repositorio no contiene `.env`, `node_modules`, respaldos privados de la base de datos ni comprobantes de prueba.
- [ ] Todas las pantallas y los flujos principales funcionan con la misma base MySQL.
- [ ] Se probaron registro, roles, espacios, reservas, pagos, cancelación, reembolso y los cuatro reportes.
- [ ] El manual técnico, el manual de usuario, los requerimientos, los casos de uso, la secuencia, el DER y la matriz tecnológica están en Markdown.
- [ ] Se explican al menos seis heurísticas de Nielsen con ejemplos visibles en la interfaz.
- [ ] Los pull requests y Conventional Commits existen, la versión release está integrada y la etiqueta `1.0.0` coincide con el último commit de `main`.
- [ ] Cada integrante tiene una copia local lista para presentar y los tres estarán presentes.
