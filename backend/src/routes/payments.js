const express = require('express'); const { transaction, query } = require('../lib/db'); const { auth, admin } = require('../middleware/auth'); const { upload } = require('../lib/upload'); const { httpError } = require('../lib/time');
const router = express.Router();
const path = require('path');
router.get('/receipts/:file', auth, async (req, res) => {
    const name = String(req.params.file || ''); if (!/^[a-f0-9-]+\.(?:jpg|png|webp|pdf)$/.test(name)) throw httpError(404, 'Archivo no encontrado');
    const rows = await query('SELECT p.id,r.user_id FROM payments p JOIN reservations r ON r.id=p.reservation_id WHERE p.receipt_path=?', [`/api/receipts/${name}`]);
    if (!rows.length || req.user.role !== 'admin' && rows[0].user_id !== req.user.id) throw httpError(404, 'Archivo no disponible');
    res.sendFile(path.join(__dirname, '../../uploads/receipt', name));
});
router.post('/reservations/:id/pay', auth, upload(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']).single('receipt'), async (req, res) => {
    if (req.user.role !== 'member') throw httpError(403, 'Solo miembros pueden pagar');
    const { method, reference, cardNumber, cardHolder, expiry, cvv } = req.body;
    if (!['card', 'transfer'].includes(method)) throw httpError(400, 'Seleccione tarjeta o transferencia');
    if (method === 'transfer' && !String(reference || '').trim() && !req.file) throw httpError(400, 'Ingrese referencia o adjunte comprobante');
    if (
        method === 'transfer' &&
        String(reference || '').trim().length > 150
    ) {
        throw httpError(
            400,
            'La referencia bancaria no puede superar los 150 caracteres'
        );
    }
    if (method === 'card' && (!/^\d{13,19}$/.test(String(cardNumber || '').replace(/\s/g, '')) || !String(cardHolder || '').trim() || !/^\d{2}\/\d{2}$/.test(expiry || '') || !/^\d{3,4}$/.test(cvv || ''))) throw httpError(400, 'Complete los datos de tarjeta simulada');
    await transaction(async conn => {
        const [rows] = await conn.execute('SELECT * FROM reservations WHERE id=? FOR UPDATE', [req.params.id]); const r = rows[0];
        if (!r || r.user_id !== req.user.id) throw httpError(404, 'Reservación no encontrada');
        if (r.status !== 'pending_payment') throw httpError(409, 'La reservación no está disponible para pago');
        if (new Date(String(r.start_at).replace(' ', 'T') + '-06:00').getTime() <= Date.now()) throw httpError(409, 'La reservación ya comenzó y no admite pago');
        const [old] = await conn.execute('SELECT id FROM payments WHERE reservation_id=?', [r.id]); if (old.length) throw httpError(409, 'Ya se envió un pago para esta reservación');
        const status = method === 'card' ? 'approved' : 'pending_review';

        await conn.execute('INSERT INTO payments (reservation_id,method,reference,receipt_path,status,amount,confirmed_at) VALUES (?,?,?,?,?,?,?)', [r.id, method, method === 'card' ? 'SIM-' + Date.now() : String(reference || '').trim() || null, req.file ? `/api/receipts/${req.file.filename}` : null, status, r.amount, method === 'card' ? require('../lib/time').toSQL(new Date()) : null]);
        if (method === 'card') await conn.execute("UPDATE reservations SET status='confirmed' WHERE id=?", [r.id]);
    }); res.status(201).json({ message: method === 'card' ? 'Pago simulado aprobado; reserva confirmada' : 'Transferencia enviada para validación del administrador' });
});
router.get('/payments/pending', auth, admin, async (req, res) => res.json(await query("SELECT p.*,r.start_at,r.end_at,s.code,u.name AS member_name FROM payments p JOIN reservations r ON r.id=p.reservation_id JOIN spaces s ON s.id=r.space_id JOIN users u ON u.id=r.user_id WHERE p.status='pending_review' ORDER BY p.created_at DESC")));
router.post('/payments/:id/decision', auth, admin, async (req, res) => {
    if (!['approve', 'reject'].includes(req.body.decision)) throw httpError(400, 'Decisión inválida');
    await transaction(async conn => {
        const [existing] = await conn.execute('SELECT reservation_id FROM payments WHERE id=?', [req.params.id]); if (!existing.length) throw httpError(404, 'Pago no encontrado');
        const [rRows] = await conn.execute('SELECT * FROM reservations WHERE id=? FOR UPDATE', [existing[0].reservation_id]); const r = rRows[0];
        const [pRows] = await conn.execute('SELECT * FROM payments WHERE id=? FOR UPDATE', [req.params.id]); const p = pRows[0];
        if (!p || p.status !== 'pending_review' || r.status !== 'pending_payment') throw httpError(409, 'Pago no pendiente');
        if (req.body.decision === 'approve' && new Date(String(r.start_at).replace(' ', 'T') + '-06:00').getTime() <= Date.now()) throw httpError(409, 'No se puede aprobar un pago cuando el horario ya comenzó; rechace el pago');
        await conn.execute('UPDATE payments SET status=?,confirmed_at=? WHERE id=?', [req.body.decision === 'approve' ? 'approved' : 'rejected', req.body.decision === 'approve' ? require('../lib/time').toSQL(new Date()) : null, p.id]);
        await conn.execute('UPDATE reservations SET status=? WHERE id=?', [req.body.decision === 'approve' ? 'confirmed' : 'rejected', r.id]);
    }); res.json({ message: 'Pago procesado' });
});
module.exports = router;