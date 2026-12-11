const express = require('express');
const { query, transaction } = require('../lib/db');
const { auth, admin } = require('../middleware/auth');
const { computeBooking, httpError, parseLocal, toSQL } = require('../lib/time');

const router = express.Router();

async function completePast() {
  await query(
    "UPDATE reservations SET status='completed' WHERE status='confirmed' AND end_at<=?",
    [toSQL(new Date())]
  );
}

const active = "('pending_approval','pending_payment','confirmed')";

router.get('/', auth, async (req, res) => {
  await completePast();
  const where = req.user.role === 'admin' ? '' : 'WHERE r.user_id=?';
  const args = req.user.role === 'admin' ? [] : [req.user.id];
  const reservations = await query(
    `SELECT r.*, s.code, s.kind, u.name AS member_name,
      p.method, p.status AS payment_status, p.reference, p.receipt_path,
      rf.id AS refund_id, rf.amount AS refund_amount, rf.created_at AS refund_date
    FROM reservations r
    JOIN spaces s ON s.id=r.space_id
    JOIN users u ON u.id=r.user_id
    LEFT JOIN payments p ON p.reservation_id=r.id
    LEFT JOIN refunds rf ON rf.payment_id=p.id
    ${where}
    ORDER BY r.created_at DESC`,
    args
  );

  res.json(reservations);
});

router.post('/', auth, async (req, res) => {
  if (req.user.role !== 'member') {
    throw httpError(403, 'Solo los miembros pueden reservar');
  }

  const { spaceId, date, start, end, reason } = req.body;
  const id = await transaction(async conn => {
    // Bloqueo ordenado del miembro y espacio: evita reservas simultáneas incluso entre salas distintas.
    const [member] = await conn.execute(
      'SELECT id FROM users WHERE id=? FOR UPDATE',
      [req.user.id]
    );
    const [spaceRows] = await conn.execute(
      'SELECT * FROM spaces WHERE id=? FOR UPDATE',
      [spaceId]
    );
    const s = spaceRows[0];

    if (!member[0] || !s) {
      throw httpError(404, 'Usuario o espacio no encontrado');
    }
    if (s.state !== 'available') {
      throw httpError(409, 'Espacio fuera de servicio');
    }

    const booking = computeBooking(s, date, start, end, reason);
    const [overlap] = await conn.execute(
      `SELECT id FROM reservations
      WHERE (space_id=? OR user_id=?)
      AND status IN ${active}
      AND start_at<? AND end_at>?
      LIMIT 1`,
      [s.id, req.user.id, booking.end_at, booking.start_at]
    );

    if (overlap.length) {
      throw httpError(409, 'Existe una reservación traslapada para el espacio o para el miembro');
    }

    const status = s.kind === 'training' ? 'pending_approval' : 'pending_payment';
    const [r] = await conn.execute(
      'INSERT INTO reservations (user_id,space_id,start_at,end_at,status,reason,amount) VALUES (?,?,?,?,?,?,?)',
      [req.user.id, s.id, booking.start_at, booking.end_at, status, reason?.trim() || null, booking.amount]
    );

    return r.insertId;
  });

  res.status(201).json({
    id,
    message: 'Solicitud creada; continúe con el pago cuando corresponda'
  });
});

router.post('/:id/decision', auth, admin, async (req, res) => {
  if (!['approve', 'reject'].includes(req.body.decision)) {
    throw httpError(400, 'Decisión no válida');
  }

  await transaction(async conn => {
    const [rows] = await conn.execute(
      'SELECT * FROM reservations WHERE id=? FOR UPDATE',
      [req.params.id]
    );
    const r = rows[0];

    if (!r || r.status !== 'pending_approval') {
      throw httpError(409, 'La solicitud no está pendiente de aprobación');
    }
    if (r.start_at <= toSQL(new Date())) {
      throw httpError(409, 'No se puede decidir una solicitud cuyo horario ya inició');
    }

    await conn.execute(
      'UPDATE reservations SET status=? WHERE id=?',
      [req.body.decision === 'approve' ? 'pending_payment' : 'rejected', r.id]
    );
  });

  res.json({ message: 'Solicitud procesada' });
});

router.post('/:id/cancel', auth, async (req, res) => {
  const result = await transaction(async conn => {
    const [rows] = await conn.execute(
      'SELECT * FROM reservations WHERE id=? FOR UPDATE',
      [req.params.id]
    );
    const r = rows[0];

    if (!r) {
      throw httpError(404, 'Reservación no encontrada');
    }
    if (r.user_id !== req.user.id && req.user.role !== 'admin') {
      throw httpError(403, 'Reservación ajena');
    }
    if (!['pending_approval', 'pending_payment', 'confirmed'].includes(r.status)) {
      throw httpError(409, 'No puede cancelar este estado');
    }

    // Se compara la fecha exacta de inicio; no se redondea a días calendario.
    const start = new Date(String(r.start_at).replace(' ', 'T') + '-06:00');

    if (start.getTime() - Date.now() < 24 * 3600000) {
      throw httpError(409, 'La cancelación exige al menos 24 horas de anticipación');
    }

    const [payments] = await conn.execute(
      'SELECT * FROM payments WHERE reservation_id=? FOR UPDATE',
      [r.id]
    );
    const p = payments[0];
    let refund = 0;

    if (p?.status === 'approved') {
      refund = Math.round(Number(p.amount) * 80) / 100;
      await conn.execute(
        'INSERT INTO refunds (payment_id,amount) VALUES (?,?)',
        [p.id, refund]
      );
      await conn.execute(
        "UPDATE payments SET status='refunded' WHERE id=?",
        [p.id]
      );
    }
    if (p?.status === 'pending_review') {
      await conn.execute(
        "UPDATE payments SET status='rejected' WHERE id=?",
        [p.id]
      );
    }

    await conn.execute(
      "UPDATE reservations SET status='cancelled' WHERE id=?",
      [r.id]
    );

    return {
      refund,
      receipt: refund > 0 ? `REEMBOLSO-${r.id}` : null
    };
  });

  res.json({ message: 'Reservación cancelada', ...result });
});

module.exports = { router, completePast };
