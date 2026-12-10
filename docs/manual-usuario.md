# Manual de usuario

## Acceso y navegación

1. Abra http://localhost:5173 con API y MySQL activos.
2. Si es miembro, seleccione Registrarme, ingrese nombre completo, correo, contraseña (mínimo 8 caracteres), teléfono y empresa/profesión/institución. La fotografía se puede cargar desde Mi perfil y es opcional.
3. Ingrese correo y contraseña. Si es administrador, además ingrese el PIN configurado por el equipo; el administrador se crea con `npm.cmd run seed` y no mediante el formulario público.
4. Use la barra superior para acceder a sus módulos. Cierre sesión desde Salir.

## Miembro: explorar y reservar

1. Abra Espacios, seleccione Todos, Escritorio compartido, Sala de juntas o Sala de capacitación. Cada ficha muestra código, descripción, capacidad, ubicación, horario y tarifa.
2. Pulse Reservar. Elija la fecha. Para un escritorio, se reserva el día completo en el horario del espacio. Para juntas, elija inicio y fin por horas completas (mínimo 1 h). Para capacitación, indique 4 h exactas y el motivo.
3. Revise las horas previamente ocupadas. Pulse Solicitar reservación. Si existe un traslape propio o del espacio, la aplicación mostrará un error. El sistema exige 2 horas o más de anticipación.
4. En escritorio/juntas, el sistema lo dirige al pago. En capacitación, vaya a Mis reservas y aguarde aprobación del administrador. Una vez aprobada, aparecerá el botón Realizar pago.
5. Pague con tarjeta ficticia (se confirma automáticamente; nunca ingresar datos verdaderos) o por transferencia (ingrese referencia o adjunte comprobante, y espere la decisión del administrador). La operación es una simulación educativa, no una transacción bancaria.
6. Desde Mis reservas vea el estado y método de pago, así como el historial. Puede cancelar hasta 24 horas exactas antes del inicio. Antes de confirmar verá una advertencia. Si el pago estaba aprobado se crea un reembolso simulado del 80 %; seleccione Comprobante de reembolso y luego Imprimir o guardar PDF.
7. En Mi perfil cambie nombre, teléfono, institución o fotografía.

## Administrador: operación

1. Seleccione Administrar espacios: registrar código, tipo, descripción/equipo, capacidad, ubicación, hora apertura y cierre, estado. Puede editar un espacio y colocarlo en mantenimiento o inactivo.
2. Seleccione Solicitudes para revisar reservas de capacitación. Examine motivo y horario antes de Aprobar o Rechazar. Se exige confirmación de la decisión.
3. Seleccione Pagos para verificar número de referencia/comprobante de transferencias. Confirmar valida el pago simulado y activa la reserva; Rechazar libera el bloque.
4. Seleccione Ocupación diaria para consultar los horarios ocupados por espacio y fecha. Seleccione Reportes para consultar: (a) historial filtrado por estado/espacio; (b) ingresos netos mensuales por tarifa/método; (c) ocupación porcentual y por franja; (d) gráfica adicional de cancelaciones por tipo. El mes seleccionado cambia las estadísticas; los filtros de estado y espacio cambian el historial.
5. En el historial, cuando exista devolución, pulse Ver recibo para consultar el comprobante imprimible.

## Interpretación de estados

| Mensaje | Qué debe hacer |
|---|---|
| Pendiente de aprobación | Espere decisión de administrador; no pagar aún |
| Pendiente de pago | Pague o espere validación de transferencia si ya la envió |
| Confirmada | Reserva válida para el horario indicado |
| Completada | Horario finalizado |
| Cancelada | Reserva cerrada; buscar recibo si hubo pago confirmado |
| Rechazada | Solicitud o transferencia no aprobada; puede crear otra reserva |