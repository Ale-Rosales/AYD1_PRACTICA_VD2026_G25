import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api, dateLabel, kindLabel, money, statusLabel } from '../api';
import { Busy, Notice, useLoad } from '../components/Ui';

export function Mine() {
  const { data, setData, loading, error: loadError } = useLoad(() => api('/reservations'), []);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const location = useLocation();

  useEffect(() => {
    const timer = setInterval(() => {
      api('/reservations')
        .then(setData)
        .catch(() => {});
    }, 5000);

    return () => clearInterval(timer);
  }, [setData]);

  async function cancel(id) {
    if (!window.confirm('¿Cancelar esta reservación? Si pagó, se reintegrará el 80 % cuando cumpla el plazo de 24 horas.')) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      const r = await api(`/reservations/${id}/cancel`, { method: 'POST' });
      setData(await api('/reservations'));
      setSuccess(r.refund ? `Cancelación registrada. Reembolso simulado: ${money(r.refund)}.` : r.message);
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <h1 className="page-heading mb-0">Mis reservaciones y pagos</h1>
        <button
          className="btn btn-outline-primary btn-sm"
          onClick={() => api('/reservations').then(setData).catch(e => setError(e.message))}
        >
          Actualizar estados
        </button>
      </div>
      <p className="text-secondary small mt-2">
        Los estados se actualizan automáticamente cada cinco segundos.
      </p>
      {location.state?.created && (
        <div className="alert alert-info">
          Se creó la solicitud #{location.state.created}. Continúe con el pago si corresponde.
        </div>
      )}
      <Notice error={error || loadError} success={success} />
      <Busy loading={loading} />
      <div className="row g-3">
        {(data || []).map(r => (
          <div className="col-lg-6" key={r.id}>
            <section className="app-card">
              <div className="d-flex justify-content-between flex-wrap gap-2">
                <h2 className="h5">#{r.id} · {r.code}</h2>
                <span className="badge-status">{statusLabel[r.status]}</span>
              </div>
              <p className="text-secondary mb-1">{kindLabel[r.kind]}</p>
              <p className="mb-1">
                <strong>Inicio:</strong> {dateLabel(r.start_at)}
                <br />
                <strong>Fin:</strong> {dateLabel(r.end_at)}
              </p>
              <p className="mb-1">
                <strong>Importe:</strong> {money(r.amount)}
              </p>
              <p className="small text-secondary">
                Pago: {r.payment_status || 'Sin pagar'} {r.method ? `(${r.method})` : ''}
              </p>
              <div className="d-flex gap-2 flex-wrap">
                {r.status === 'pending_payment' && !r.payment_status && (
                  <Link className="btn btn-primary btn-sm" to={'/pay/' + r.id}>
                    Realizar pago
                  </Link>
                )}
                {['pending_approval', 'pending_payment', 'confirmed'].includes(r.status) && (
                  <button className="btn btn-outline-danger btn-sm" onClick={() => cancel(r.id)}>
                    Cancelar
                  </button>
                )}
                {r.refund_id && (
                  <Link className="btn btn-outline-primary btn-sm" to={'/receipt/' + r.id}>
                    Comprobante de reembolso
                  </Link>
                )}
              </div>
            </section>
          </div>
        ))}
        {!loading && !data?.length && (
          <p>No tiene reservaciones registradas.</p>
        )}
      </div>
    </>
  );
}

export function Approvals() {
  const { data, setData, loading, error: loadError } = useLoad(() => api('/reservations'), []);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const rows = (data || []).filter(r => r.status === 'pending_approval');

  async function decision(id, value) {
    if (!window.confirm(`¿${value === 'approve' ? 'Aprobar' : 'Rechazar'} la solicitud #${id}?`)) {
      return;
    }

    setError('');
    setSuccess('');

    try {
      await api(`/reservations/${id}/decision`, {
        method: 'POST',
        body: { decision: value }
      });
      setData(await api('/reservations'));
      setSuccess('Solicitud procesada');
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <h1 className="page-heading">Solicitudes de capacitación</h1>
      <p>Las salas de capacitación requieren aprobación previa al pago.</p>
      <Notice error={error || loadError} success={success} />
      <Busy loading={loading} />
      <div className="scroll-x app-card">
        <table className="table">
          <thead>
            <tr>
              <th>Miembro</th>
              <th>Espacio</th>
              <th>Horario</th>
              <th>Motivo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id}>
                <td>{r.member_name}</td>
                <td>{r.code}</td>
                <td>{dateLabel(r.start_at)} a {dateLabel(r.end_at)}</td>
                <td>{r.reason}</td>
                <td>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-success btn-sm"
                      onClick={() => decision(r.id, 'approve')}
                    >
                      Aprobar
                    </button>
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => decision(r.id, 'reject')}
                    >
                      Rechazar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan="5">No hay solicitudes pendientes.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
