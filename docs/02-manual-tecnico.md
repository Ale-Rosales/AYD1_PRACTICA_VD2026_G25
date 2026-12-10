# Manual técnico y justificación tecnológica — WORKHUB

## 1. Requisitos y ejecución del proyecto

**Plataforma de demostración:** Windows 10/11, Node.js 22, MySQL 8, Git y navegador moderno. Usar dos terminales, para API y web. Instrucciones completas en `README.md`.

1. Importar `database/schema.sql` en MySQL Workbench, conectando al servidor local con un usuario que pueda crear la base `workhub`.
2. Copiar `backend/.env.example` a `backend/.env`, cambiar credenciales y secretos, instalar `npm install` y ejecutar `npm run seed`.
3. Iniciar API con `npm run dev` en `backend` (puerto 4000), y verificar `http://localhost:4000/api/health`.
4. Copiar `frontend/.env.example` a `frontend/.env`; instalar `npm install` e iniciar `npm run dev` (puerto 5173).
5. Abrir navegador y realizar registro/ingreso. Pruebas de tarifas con `npm test` y compilación UI con `npm run build`.

En Windows también se puede usar `npm.cmd` en lugar de `npm` para estos comandos.

No cargar secretos `.env` ni fotos/comprobantes a Git. El script `seed` crea/modifica administrador usando configuración privada; se debe evitar ejecutarlo sin control en una base productiva. El seed es **solo demostrativo**.

## 2. Matriz de selección tecnológica

| Capa | Selección | Alternativas | Por qué se eligió (beneficio y costo) |
|---|---|---|---|
| API | Node.js 22 + Express 4 (JS) | Spring Boot, Django, NestJS | Es el menor costo de configuración y lenguaje compartido con frontend. Endpoints sencillos y transacciones SQL explícitas; requiere cuidar validaciones y manejo de errores sin el tipado de TS. |
| Frontend | React 18 + Vite 6 | Angular, Vue, HTML puro | Componentes y estado sin estructura pesada; Vite facilita desarrollo local y build. React es más código que HTML estático, pero permite formularios y estados vivos de reserva. |
| Datos | MySQL 8, InnoDB | PostgreSQL, MariaDB, SQLite | Relacional, FK, índices y transacciones con `SELECT ... FOR UPDATE`; el equipo puede montarlo localmente sin nube. PostgreSQL también sería excelente, pero el alcance evita una migración de experiencia. SQLite simplifica instalación, pero sus bloqueos de escritura tienen un modelo diferente para concurrencia. |
| SQL | `mysql2/promise`, SQL explícito | Sequelize, Prisma | Menos herramientas, consultas fáciles de explicar, control visible de transacciones y de rangos de fechas. A cambio, más SQL escrito a mano. |
| Seguridad | `bcryptjs`, `jsonwebtoken`, PIN de administrador | Passport, Auth0, sistemas no-code | Hash irreversible y token con rol, sin generación automática de autenticación. PIN simple exigido; no sustituye MFA real. |
| UI | Bootstrap 5 + CSS propio | Tailwind, AdminLTE, MUI | Responsive y accesible con pocas clases. **No se usa ninguna plantilla descargada**, y la composición es original. CSS propio define identidad visual. |
| Gráficos | Barras HTML/CSS | Chart.js, Recharts | Para 4 reportes básicos, barras y tablas semánticas son más rápidas de desarrollar y auditar; no se instala una biblioteca de gráficos pesada. |
| Trabajo | Git CLI + GitHub | GitKraken, GitFlow wrappers | Comandos compatibles con Windows y completamente observables; no requiere una herramienta Git extra. |
| Diagramas | Mermaid embebido en Markdown | Lucidchart, draw.io | Se versiona con los manuales, renderiza en GitHub y no requiere archivo propietario. |
| Archivo | Multer + disco local | S3, Cloudinary | Funciona en presentación sin credenciales externas. Para producción sería necesario otro almacenamiento y controles ampliados. |

**Licencias y costos:** Node, React, Vite, Bootstrap, Express y MySQL Community son herramientas con opciones gratuitas. La demostración evita hosting y servicios comerciales. Las dependencias y sus versiones se observan en los `package.json`.

## 3. Arquitectura

```mermaid
flowchart TB
  M[Miembro en navegador] --> UI[React + Bootstrap + CSS]
  A[Administrador en navegador] --> UI
  UI -->|HTTP JSON y JWT| API[Express API]
  API --> R[Reglas de reserva, pagos y reportes]
  R -->|Transacciones SQL| DB[(MySQL 8 / InnoDB)]
  API --> FS[(Disco local: fotos y comprobantes)]
```

**Rutas:** `POST /api/auth/register`, `POST /api/auth/login`, `GET/PUT /api/auth/me`, `POST /api/auth/me/avatar`; `GET/POST /api/spaces`, `PUT /api/spaces/:id`, `GET /api/spaces/:id/availability?date=...`; `GET/POST /api/reservations`, `POST /api/reservations/:id/decision`, `POST /api/reservations/:id/cancel`; `POST /api/reservations/:id/pay`, `GET /api/payments/pending`, `POST /api/payments/:id/decision`; `GET /api/reports/history`, `income`, `occupancy`, `occupancy-slots`, `cancellations`. Las rutas funcionales privadas exigen JWT; registro, login y health son públicas. Los avatares se sirven como archivos estáticos, mientras que los comprobantes tienen control de acceso.

**Zona horaria SQL:** cada conexión a MySQL establece `time_zone='-06:00'` para uniformar `NOW()` con los horarios de trabajo de Guatemala. La fecha del navegador se normaliza al mismo huso.

**Organización:** backend `src/routes`, `src/middleware`, `src/lib`; frontend `src/pages`, `src/components`. API en puerto 4000 y frontend Vite en 5173. La vista no decide la integridad: toda regla crítica se revalida en el servidor.

## 4. Diagrama de casos de uso

```mermaid
flowchart LR
  Member([Miembro]) --> R[Registrarse e iniciar sesión]
  Member --> P[Administrar perfil]
  Member --> E[Explorar espacios]
  Member --> B[Reservar escritorio o sala]
  Member --> T[Solicitar capacitación]
  Member --> Pay[Pagar con tarjeta simulada o transferencia]
  Member --> C[Cancelar y obtener comprobante]
  Admin([Administrador]) --> Sec[Acceso con contraseña y PIN]
  Admin --> Manage[Crear/editar espacios]
  Admin --> Approve[Aprobar o rechazar capacitación]
  Admin --> Validate[Validar transferencias]
  Admin --> Reports[Consultar cuatro reportes]
  B --> NoOverlap[Validar ausencia de traslapes]
  T --> NoOverlap
```

## 5. Modelo entidad-relación (DER)

```mermaid
erDiagram
  USERS ||--o{ RESERVATIONS : realiza
  SPACES ||--o{ RESERVATIONS : recibe
  RESERVATIONS ||--o| PAYMENTS : tiene
  PAYMENTS ||--o| REFUNDS : genera
  USERS {
    bigint id PK
    varchar name
    varchar email UK
    varchar password_hash
    enum role
    varchar admin_pin_hash
    varchar phone
    varchar organization
    varchar avatar_path
  }
  SPACES {
    bigint id PK
    varchar code UK
    enum kind
    text description
    int capacity
    varchar location
    time open_time
    time close_time
    enum state
  }
  RESERVATIONS {
    bigint id PK
    bigint user_id FK
    bigint space_id FK
    datetime start_at
    datetime end_at
    enum status
    varchar reason
    decimal amount
  }
  PAYMENTS {
    bigint id PK
    bigint reservation_id FK,UK
    enum method
    varchar reference
    varchar receipt_path
    enum status
    decimal amount
    datetime confirmed_at
  }
  REFUNDS {
    bigint id PK
    bigint payment_id FK,UK
    decimal amount
    datetime created_at
  }
```

Las claves ajenas garantizan integridad de referencias; los índices sobre `(space_id,start_at,end_at,status)` y `(user_id,start_at,end_at,status)` facilitan la búsqueda de intervalos. La tabla `payments` tiene una relación 1 a 0/1 con reservas; `refunds` 1 a 0/1 con pagos.

## 6. Diagrama de secuencia: reservación y concurrencia

```mermaid
sequenceDiagram
  actor M as Miembro
  participant UI as React
  participant API as Express
  participant DB as MySQL
  M->>UI: Seleccionar espacio, fecha y horario
  UI->>API: POST /reservations (JWT)
  API->>DB: BEGIN
  API->>DB: SELECT usuario FOR UPDATE
  API->>DB: SELECT espacio FOR UPDATE
  API->>DB: Buscar traslape: inicioExistente < finNuevo y finExistente > inicioNuevo
  alt Hay traslape o regla incumplida
    API->>DB: ROLLBACK
    API-->>UI: 409 o 400 y explicación
  else Intervalo válido
    API->>DB: INSERT reservación y COMMIT
    API-->>UI: 201 y código de reserva
  end
  UI-->>M: Ver aprobación pendiente o continuar a pago
```

El bloqueo **de la fila del miembro y del espacio** antes de consultar el solapamiento serializa solicitudes concurrentes del mismo miembro y espacio, incluso cuando reservan salas distintas. InnoDB garantiza exclusión mutua entre transacciones que bloquean las mismas filas. Se aplica condición de intersección **`start_at < nuevo_fin AND end_at > nuevo_inicio`**, permitiendo reservas contiguas sin solapamiento. La transacción permite hasta tres intentos en total ante deadlock o timeout de bloqueo.

## 7. Diagrama de secuencia: validación, pago y cancelación

```mermaid
sequenceDiagram
  actor M as Miembro
  participant S as Servicio
  actor A as Administrador
  M->>S: Solicitud sala capacitación, motivo, 4 h
  S-->>A: Pendiente de aprobación
  A->>S: Aprobar o rechazar
  alt Aprueba
    S-->>M: Solicitud habilitada para pago
    M->>S: Tarjeta ficticia o transferencia
    alt Tarjeta ficticia
      S-->>M: Confirmación inmediata
    else Transferencia
      S-->>A: Pendiente de revisión
      A->>S: Confirmar o rechazar transferencia
      S-->>M: Estado actualizado
    end
  else Rechaza
    S-->>M: Solicitud rechazada
  end
  opt Miembro cancela al menos 24 h antes
    M->>S: Solicitar cancelación
    S->>S: Si hubo cobro: crear devolución = 0.80 × importe
    S-->>M: Mostrar comprobante simulado
  end
```

## 8. Estados y reglas de negocio

| Estado de reserva | Significado | Acción siguiente |
|---|---|---|
| `pending_approval` | Capacitación esperando decisión | Admin aprueba/rechaza |
| `pending_payment` | Directa creada o capacitación aprobada | Miembro paga / admin valida transferencia |
| `confirmed` | Tarjeta simulada aprobada o transferencia confirmada | Ocupación activa, posible cancelación dentro del plazo |
| `completed` | Confirmada y fecha final vencida | Historial |
| `cancelled` | Cancelada dentro de plazo | Reembolso simulado 80 % si cobrada |
| `rejected` | Aprobación o transferencia rechazada | Bloque liberado |

**Tarifas:** escritorio Q75/jornada; junta Q120 por cada hora completa (mínimo 1); capacitación Q500/bloque de 4 h. Los cobros están representados como `DECIMAL(10,2)` en MySQL; las tarifas se calculan en el servidor y los importes persistidos conservan dos decimales. Para reembolsos se registra exactamente el 80 % con dos decimales.

**Traslapes:** tanto pendientes como confirmadas bloquean ocupación. La reserva de un miembro en espacio distinto durante el mismo intervalo también se rechaza. Existen controles de disponibilidad desde frontend solo para visualización; el servidor es autoridad final.

**Cancelación:** la diferencia entre fecha de inicio y momento real debe ser mayor o igual a 24 horas, no «el día anterior». Menos de 24 h: rechazar. Reembolso: registro único por pago y `payments.status=refunded`. Las devoluciones descontadas del mes de procesamiento se reportan como salida de ese mes, aunque el cobro original sea anterior.

**Ingresos:** total cobrado aprobado en el mes menos reembolsos registrados en el mes; desglose por tipo de tarifa y método. **Ocupación:** tiempo confirmado/completado por espacio y porcentaje respecto de su horario mensual teórico; detalle de cada franja de hora. **Gráfica adicional:** cancelaciones por tipo, porque revela servicios con mayores desistimientos y ayuda a revisar políticas o demanda.

## 9. Seguridad y restricciones deliberadas

- JWT firmados con secreto configurable; el rol también es validado en API, no solo en menús.
- `bcrypt` para contraseña y PIN de admin; PIN obligatorio para administrador en login; límite de intentos por IP y correo **en memoria** (protección básica de práctica, no rate limiting distribuido).
- Solo registro de rol `member` desde API pública; cuenta admin se crea por seed con variables privadas.
- Validación de campos y límites de archivos 3 MB; tarjetas de prueba no son persistidas; comprobantes de transferencia no se exponen vía ruta estática sin autenticación.
- No se usan generadores de CRUD, módulos de auth prefabricados, templates completos, servicios BaaS ni integración bancaria real.
- La solución es para demostración local. En producción real faltaría HTTPS, protección CSRF en cookies si se cambian sesiones, rate limiting persistente, MIME sniffing, antivirus en adjuntos, auditoría de acciones, backups, política de retención y pruebas de carga.
