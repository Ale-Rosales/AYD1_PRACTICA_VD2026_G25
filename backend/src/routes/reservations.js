const express = require('express');
const { transaction } = require('../lib/db');
const { auth, admin } = require('../middleware/auth');
const {
  crearDateTime,
  validarAnticipacion,
  calcularMonto
} = require('../lib/time');

const router = express.Router();

router.post('/', auth, async (req, res) => {
  const { spaceId, date, start, end, reason } = req.body;

  const inicio = crearDateTime(date, start);
  const fin = crearDateTime(date, end);

  if (!validarAnticipacion(inicio)) {
    return res.status(400).json({
      error: 'La reserva debe hacerse con al menos 2 horas de anticipación'
    });
  }

  if (inicio >= fin) {
    return res.status(400).json({
      error: 'La hora de inicio debe ser anterior a la hora final'
    });
  }

  await transaction(async (conn) => {
    // Bloquear primero el usuario
    await conn.execute(
      'SELECT * FROM users WHERE id=? FOR UPDATE',
      [req.user.id]
    );

    // Bloquear después el espacio
    const [espacios] = await conn.execute(
      'SELECT * FROM spaces WHERE id=? FOR UPDATE',
      [spaceId]
    );

    if (!espacios[0]) {
      throw Object.assign(new Error('Espacio no encontrado'), {
        status: 404
      });
    }

    const space = espacios[0];

    if (
      start < space.open_time.slice(0, 5) ||
      end > space.close_time.slice(0, 5)
    ) {
      throw Object.assign(new Error('Horario fuera del horario operativo'), {
        status: 400
      });
    }

    if (space.kind === 'training' && !reason?.trim()) {
      throw Object.assign(new Error('Debe indicar el motivo'), {
        status: 400
      });
    }

    const [traslapesEspacio] = await conn.execute(
      `SELECT id
       FROM reservations
       WHERE space_id=?
       AND status IN (
         'pending_approval',
         'pending_payment',
         'confirmed'
       )
       AND start_at < ?
       AND end_at > ?`,
      [spaceId, fin, inicio]
    );

    if (traslapesEspacio.length > 0) {
      throw Object.assign(new Error('El espacio ya está reservado'), {
        status: 409
      });
    }

    const [traslapesUsuario] = await conn.execute(
      `SELECT id
       FROM reservations
       WHERE user_id=?
       AND status IN (
         'pending_approval',
         'pending_payment',
         'confirmed'
       )
       AND start_at < ?
       AND end_at > ?`,
      [req.user.id, fin, inicio]
    );

    if (traslapesUsuario.length > 0) {
      throw Object.assign(new Error('Ya tienes una reserva en ese horario'), {
        status: 409
      });
    }

    const monto = calcularMonto(space.kind, inicio, fin);

    await conn.execute(
      `INSERT INTO reservations (
        user_id,
        space_id,
        start_at,
        end_at,
        status,
        reason,
        amount
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        spaceId,
        inicio,
        fin,
        space.kind === 'training'
          ? 'pending_approval'
          : 'pending_payment',
        reason || null,
        monto
      ]
    );
  });

  res.status(201).json({
    message: 'Reservación creada'
  });
});

module.exports = { router };