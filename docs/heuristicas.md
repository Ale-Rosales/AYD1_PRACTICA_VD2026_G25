# Justificación UI/UX y heurísticas de Jakob Nielsen


| # | Heurística | Aplicación prevista en el código de referencia | Ubicación |
|---|---|---|---|
| 1 | Visibilidad del estado del sistema | Estado Cargando información..., mensaje de operación exitosa/error, badges con situación de reservas | components/Ui.jsx, pages/Reservations.jsx |
| 2 | Correspondencia con mundo real | «Escritorio compartido», «Sala de juntas», «Pendiente de pago», tarifas en quetzales y horarios legibles | api.js, pages/Spaces.jsx |
| 3 | Control y libertad del usuario | Botón «Cancelar» reserva bajo política; «Cancelar edición» espacio; cerrar sesión y volver | pages/Reservations.jsx, pages/Spaces.jsx, App.jsx |
| 4 | Consistencia y estándares | Navegación permanente, botones primarios coherentes, paleta azul/verde de marca, tablas uniformes | App.jsx, style.css |
| 5 | Prevención de errores | Inputs requeridos, selección por tipo, confirmaciones para rechazar/aprobar/cancelar, validación final en servidor | pages/Spaces.jsx, pages/Reservations.jsx, backend |
| 6 | Reconocimiento antes que memoria | Navegación por rol, etiquetas descriptivas, horario y tarifa visibles al reservar | App.jsx, pages/Spaces.jsx |
| 8 | Diseño estético y minimalista | Tarjetas limpias, márgenes, formularios enfocados, tabla de detalles solo en administración | style.css, todos los pages/ |
| 9 | Ayudar a reconocer, diagnosticar y recuperarse de errores | Mensajes específicos de conflicto 409, ventana de 24 h, faltan 2 h, fallo de API y correo duplicado | backend/src/routes, components/Ui.jsx |
