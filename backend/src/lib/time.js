const MIN_ANTICIPACION_MS = 2 * 60 * 60 * 1000;

function crearDateTime(fecha, hora) {
  return new Date(`${fecha}T${hora}:00`);
}

function validarAnticipacion(inicio) {
  return inicio.getTime() >= Date.now() + MIN_ANTICIPACION_MS;
}

function calcularMonto(kind, inicio, fin) {
  if (kind === 'desk') return 75;

  if (kind === 'meeting') {
    const horas = (fin - inicio) / (60 * 60 * 1000);
    return 120 * horas;
  }

  if (kind === 'training') {
    return 500;
  }

  throw new Error('Tipo de espacio inválido');
}

module.exports = {
  crearDateTime,
  validarAnticipacion,
  calcularMonto
};