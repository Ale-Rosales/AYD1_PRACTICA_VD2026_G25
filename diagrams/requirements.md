# Especificación de Requerimientos — WORKHUB

Curso: Análisis y Diseño de Sistemas 1 — Escuela de Vacaciones Diciembre 2026  

Universidad: Universidad de San Carlos de Guatemala

Grupo: G25

---

## 1. Introducción
### 1.1 Propósito
Definir de manera clara los requerimientos funcionales y no funcionales del sistema WORKHUB, orientado a la gestión de espacios, reservaciones, validación de pagos, políticas de reembolso y reportes de administrador.

### 1.2 Alcance
El sistema contempla dos roles principales Administrador y Miembro y cuatro módulos operativos: Gestión de Usuarios, Gestión de Espacios y Reservaciones, Gestión de Pagos y Cancelaciones, y Reportes del Administrador.

---

## 2. Actores del Sistema

| Actor | Descripción | Responsabilidades Principales |
| :--- | :--- | :--- |
| Administrador | Personal encargado de la operación del centro de coworking. | Administrar espacios, aprobar/rechazar salas de capacitación, validar pagos por transferencia y consultar los 4 reportes del sistema. |
| Miembro | Usuario cliente que utiliza las instalaciones de trabajo. | Registrarse, gestionar su perfil, explorar espacios, realizar reservas directas o por solicitud, pagar reservas y cancelar con anticipación. |

---

## 3. Requerimientos Funcionales

### 3.1 Módulo de Gestión de Usuarios y Roles
| ID | Nombre | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| RF-01 | Registro de Miembros | Permitir el registro solicitando: nombre completo, correo electrónico único, contraseña, teléfono, empresa/profesión/institución (obligatorios) y fotografía de perfil (opcional). | Alta |
| RF-02 | Autenticación y Roles | Autenticar usuarios mediante correo y contraseña, diferenciando los permisos entre Administrador y Miembro. | Alta |
| RF-03 | Capa Extra de Seguridad Admin | Exigir una segunda validación de acceso (PIN de seguridad, pregunta secreta o código de verificación) al ingresar con rol de Administrador. | Alta |
| RF-04 | Gestión de Perfil | Permitir al miembro consultar y editar sus datos personales y fotografía de perfil. | Media |

### 3.2 Módulo de Gestión de Espacios y Reservaciones
| ID | Nombre | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| RF-05 | Administración de Espacios | Permitir exclusivamente al administrador crear, editar y cambiar el estado (`Disponible`, `En mantenimiento`, `Inactivo`) de los espacios, incluyendo código/nombre, tipo, equipamiento, capacidad, ubicación y horario operativo. | Alta |
| RF-06 | Exploración de Espacios | Permitir a los miembros visualizar y filtrar los espacios disponibles según tipo, capacidad, equipamiento y horario. | Alta |
| RF-07 | Reservación Directa | Permitir al miembro reservar directamente un escritorio compartido o sala de juntas con al menos 2 horas de anticipación antes del inicio. | Alta |
| RF-08 | Reservación con Aprobación | Permitir al miembro solicitar una sala de capacitación indicando el motivo de uso; el administrador aprobará o rechazará la solicitud desde su panel. | Alta |
| RF-09 | Prevención de Traslapes | Validar estrictamente que no existan cruces de horario para un mismo espacio ni para un mismo miembro, ni reservas fuera del horario operativo del espacio. | Alta |

### 3.3 Módulo de Gestión de Pagos y Cancelaciones
| ID | Nombre | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| RF-10 | Cálculo de Tarifas Base | Aplicar automáticamente las tarifas establecidas: Pase Diario (Q. 75.00), Sala de Juntas (Q. 120.00/hora, mínimo 1h) y Sala de Capacitación (Q. 500.00/bloque de 4h). | Alta |
| RF-11 | Pago con Tarjeta Simulada | Permitir el ingreso de datos básicos de tarjeta al reservar con confirmación inmediata y automática sin almacenar tarjetas en el perfil. | Alta |
| RF-12 | Pago por Transferencia | Permitir el registro de número de referencia o comprobante, dejando la reserva en estado `Pendiente de pago` hasta ser validada o rechazada por el administrador. | Alta |
| RF-13 | Cancelación y Reembolso del 80% | Permitir cancelar una reserva únicamente con 24 horas o más de anticipación, registrando un reembolso automático del 80% y generando un comprobante visual o descargable. | Alta |

### 3.4 Módulo de Reportes del Administrador
| ID | Nombre | Descripción | Prioridad |
| :--- | :--- | :--- | :--- |
| RF-14 | Historial de Reservaciones | Mostrar el listado de reservaciones filtrable por estado (`Pendiente`, `Confirmada`, `Completada`, `Cancelada`, `Rechazada`) y por espacio. | Media |
| RF-15 | Resumen de Ingresos del Mes | Desglosar los ingresos mensuales por tipo de tarifa y método de pago, mostrando el monto neto tras descontar reembolsos. | Alta |
| RF-16 | Ocupación de Espacios | Presentar el ranking o porcentaje de ocupación por espacio y franja horaria. | Media |
| RF-17 | Gráfica Analítica Propuesta | Incluir una visualización gráfica adicional propuesta por el equipo para apoyar la toma de decisiones del administrador. | Media |

---

## 4. Requerimientos No Funcionales (RNF)

| ID | Categoría | Descripción |
| :--- | :--- | :--- |
| RNF-01 | Persistencia de Datos | Toda la información del sistema debe almacenarse en una base de datos relacional asegurando integridad referencial y transacciones atómicas para evitar reservas duplicadas. |
| RNF-02 | Seguridad | Las contraseñas y códigos de seguridad deben almacenarse cifrados (hash), y las rutas de la API deben validar sesión y rol en cada petición. |
| RNF-03 | Usabilidad (UI/UX) | Interfaz propia (sin plantillas preconstruidas) que cumpla con al menos 6 de las 10 heurísticas de Jakob Nielsen. |
| RNF-04 | Control de Versiones | Uso obligatorio de la metodología GitFlow (`main`, `develop`, `feature/nombre_#Id`, `release/1.0.0`, `hotfix`) y estándares de Conventional Commits. |
| RNF-05 | Documentación | Toda la documentación técnica, de usuario y diagramación debe entregarse en formato Markdown (`.md`) dentro del repositorio privado de GitHub. |