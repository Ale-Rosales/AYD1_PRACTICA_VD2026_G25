# Requerimientos y criterios de aceptación

Este documento presenta los requerimientos acordados para el proyecto y las condiciones que permiten comprobarlos.

Los criterios describen el resultado que debe obtenerse. Una prueba solo puede considerarse aprobada si existe evidencia de la versión integrada.

## Actores

- **Miembro:** puede registrarse, iniciar sesión y actualizar su perfil. También puede consultar espacios disponibles, crear reservas o solicitudes de capacitación, realizar pagos, revisar el estado e historial de sus operaciones, cancelar reservas dentro del plazo permitido y obtener comprobantes.
- **Administrador:** inicia sesión con su contraseña y PIN adicional. Puede gestionar espacios, aprobar o rechazar solicitudes, revisar transferencias, consultar pagos y generar reportes y comprobantes.

## Requerimientos funcionales

| ID | Requerimiento | Criterio verificable | Responsable |
|---|---|---|---|
| RF-01 | Permitir el registro de miembros con nombre, correo, contraseña, teléfono, empresa, profesión o institución, y una foto opcional. | Los datos obligatorios están validados, el avatar puede modificarse y no existen dos cuentas con el mismo correo. | Carlos |
| RF-02 | Diferenciar los roles de administrador y miembro y proteger el acceso según el rol. | Las rutas usan JWT, las contraseñas se almacenan mediante hashes irreversibles y el administrador debe ingresar su PIN. | Carlos |
| RF-03 | Reservar al administrador la gestión de espacios. | Un administrador puede crear o editar espacios, incluyendo estado, tipo, capacidad, ubicación, descripción y horario. | Carlos |
| RF-04 | Permitir que un usuario autenticado consulte los espacios disponibles. | La vista incluye espacios que pueden reservarse y permite filtrarlos por tipo. | Carlos |
| RF-05 | Permitir reservas directas de escritorios y salas de juntas. | Las reglas de fecha y horario se validan. El pase diario cuesta Q75, la sala de juntas cuesta Q120 por hora y solo acepta bloques completos. | Rene |
| RF-06 | Permitir solicitar una capacitación indicando el motivo. | La solicitud corresponde a un bloque exacto de 4 horas por Q500 y debe ser aprobada o rechazada por un administrador. | Rene |
| RF-07 | Evitar traslapes entre reservas del mismo espacio o del mismo miembro. | Las transacciones bloquean los registros necesarios, comparan los intervalos y rechazan conflictos con HTTP 409. | Rene |
| RF-08 | Permitir al administrador consultar la ocupación por fecha y espacio. | El endpoint devuelve disponibilidad y estadísticas de ocupación. | Rene/José |
| RF-09 | Ofrecer una simulación de pago con tarjeta. | Los datos son ficticios, la aprobación es automática y no se guardan tarjetas en la base de datos. | José |
| RF-10 | Registrar pagos por transferencia con referencia o comprobante y someterlos a validación administrativa. | El pago permanece pendiente hasta que el administrador lo aprueba o rechaza. | José |
| RF-11 | Permitir cancelar hasta 24 horas antes del inicio y calcular un reembolso del 80 %. | Solo se procesa sobre pagos aprobados y se genera el comprobante correspondiente. | José/Rene |
| RF-12 | Mostrar el historial de reservas con filtros por estado y espacio. | La vista administrativa permite aplicar ambos filtros y clasificar las reservas pendientes. | José |
| RF-13 | Consultar ingresos mensuales por tarifa y método de pago. | El reporte muestra totales brutos, reembolsos y monto neto. | José |
| RF-14 | Mostrar la ocupación de los espacios por franja horaria. | El reporte incluye ranking, porcentaje por espacio y detalle horario. | José |
| RF-15 | Presentar una gráfica de cancelaciones por tipo. | La gráfica usa las reservas canceladas y sirve como base para decisiones operativas. | José |

## Requerimientos no funcionales

| ID | Criterio | Evidencia |
|---|---|---|
| RNF-01 | Usar una base de datos relacional que conserve las relaciones entre datos. | MySQL/InnoDB con claves foráneas y restricciones SQL. |
| RNF-02 | Proteger las rutas y los datos de usuarios. | Contraseñas con bcrypt, autenticación JWT y middleware para rutas de administrador. |
| RNF-03 | Mantener la consistencia cuando existen reservas concurrentes. | Una transacción bloquea el usuario y el espacio antes de comprobar el intervalo. |
| RNF-04 | La interfaz debe adaptarse a dispositivos móviles y ser accesible. | Bootstrap 5, etiquetas asociadas, mensajes de respuesta y diseño propio. |
| RNF-05 | Aplicar GitFlow y Conventional Commits. | Ramas `main`, `develop`, `feature`, `release` y etiqueta `1.0.0`. |
| RNF-06 | Mantener la participación y trazabilidad de cada integrante. | Commits y PR revisados entre compañeros, con una defensa individual de su trabajo. |
| RNF-07 | Documentar requisitos, manuales y diagramas. | Archivos Markdown dentro de `docs/` e ilustraciones con Mermaid. |
| RNF-08 | Limitar dependencias y complejidad técnica durante el desarrollo. | No se usan Docker, ORM, plantillas ni servicios externos complejos. |

## Decisiones de interpretación

1. **Pase diario:** ocupa todo el horario disponible del espacio en la fecha seleccionada, desde la apertura hasta el cierre. El enunciado establece el precio de una jornada, pero no fija una duración uniforme.
2. **Sala de juntas:** solo admite reservas de horas completas. Esto evita cobrar fracciones de hora y cumple con el mínimo de una hora indicado en el enunciado.
3. **Capacitación:** la solicitud debe aprobarse antes de registrar el pago, evitando cobrar solicitudes que luego puedan ser rechazadas.
4. **Reservas pendientes:** bloquean el horario para evitar solicitudes duplicadas y conflictos de confirmación. El administrador puede liberar el bloque rechazando la solicitud o el pago.
5. **Reservas sin pago:** pueden cancelarse sin reembolso porque no existe un pago aprobado que devolver.
6. **Reserva completada:** es una reserva confirmada cuya hora de finalización ya pasó. Su estado se actualiza al consultar reservas o reportes.
7. **Zona horaria:** todas las fechas se manejan con Guatemala UTC-06:00. No se mezclan horas locales con UTC al comparar intervalos.
8. **PIN de administrador:** funciona como un secreto adicional junto a la contraseña; no constituye un segundo factor independiente.
9. **Reembolso simulado:** crea un registro auditable y permite imprimir un comprobante, pero no realiza una transferencia real.
