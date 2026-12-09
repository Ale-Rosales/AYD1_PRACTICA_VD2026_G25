import React, { useState } from 'react';
import { api, dateLabel } from '../api';
import { Notice, Busy, useLoad } from '../components/Ui';

export function OccupancyDay() {
  const { data, loading, error: loadError } = useLoad(() => api('/spaces'), []);
  const [spaceId, setSpaceId] = useState('');
  const [date, setDate] = useState(
    new Date(Date.now() - 6 * 3600000).toISOString().slice(0, 10)
  );
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function search(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      setItems(
        await api(
          `/spaces/${spaceId}/availability?date=${encodeURIComponent(date)}`
        )
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="page-heading">Ocupación por espacio y fecha</h1>
      <p>
        Consulta los bloques que impiden nuevas reservas en una fecha concreta.
        Incluye solicitudes y pagos pendientes.
      </p>
      <Notice error={error || loadError} />
      <Busy loading={loading} />
      <section className="app-card">
        <form onSubmit={search} className="row align-items-end g-2">
          <div className="col-md-5">
            <label className="form-label">
              Espacio
              <select
                required
                className="form-select mt-1"
                value={spaceId}
                onChange={e => setSpaceId(e.target.value)}
              >
                <option value="">Seleccione espacio</option>
                {(data || []).map(s => (
                  <option key={s.id} value={s.id}>
                    {s.code}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="col-md-4">
            <label className="form-label">
              Fecha
              <input
                className="form-control mt-1"
                type="date"
                required
                value={date}
                onChange={e => setDate(e.target.value)}
              />
            </label>
          </div>
          <div className="col-md-3">
            <button className="btn btn-primary" disabled={busy}>
              {busy ? 'Consultando...' : 'Consultar ocupación'}
            </button>
          </div>
        </form>
        <h2 className="h6 mt-4">Horarios reservados</h2>
        {items.length ? (
          <ul>
            {items.map((r, i) => (
              <li key={i}>
                {dateLabel(r.start_at)} a {dateLabel(r.end_at)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-secondary">
            No hay bloques ocupados en la última consulta.
          </p>
        )}
      </section>
    </>
  );
}
