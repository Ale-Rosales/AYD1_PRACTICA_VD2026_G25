
const TZ_OFFSET = '-06:00';

function parseLocal(value) {
  if(typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)){
    throw httpError(400, 'Fecha/hora inválida');
  }

  const date = new Date(value + ':00' + TZ_OFFSET);

  if(Number.isNaN(date.valueOf()) || guatemalaLocal(date).slice(0, 16) !== value){
    throw httpError(400, 'Fecha/hora inexistente');
  }

  return date;
}

function guatemalaLocal(date) {
  return new Date(date.getTime() - 6 * 3600000).toISOString().slice(0, 19);
}

function toSQL(date) {
  return guatemalaLocal(date).replace('T', ' ');
}

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function hourParts(time) {
  const match = String(time).match(/^(\d{2}):(\d{2})/);
  return match
    ? Number(match[1]) * 60 + Number(match[2])
    : NaN;
}

function price(kind, hours) {
  return kind === 'desk'
    ? 75
    : kind === 'meeting'
      ? hours * 120
      : 500;
}

function computeBooking(space, date, start, end, reason) {
  let begin, finish;

  if(space.kind === 'desk'){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(date))){
      throw httpError(400, 'Ingrese fecha válida para el pase diario');
    }

    begin = parseLocal(`${date}T${space.open_time.slice(0, 5)}`);
    finish = parseLocal(`${date}T${space.close_time.slice(0, 5)}`);
  } else {
    begin = parseLocal(start);
    finish = parseLocal(end);

    if(start.slice(0, 10) !== end.slice(0, 10)){
      throw httpError(400, 'La reserva debe iniciar y finalizar el mismo día');
    }
  }

  if(begin.getTime() - Date.now() < 2 * 3600000){
    throw httpError(400, 'Reserve con al menos 2 horas de anticipación');
  }

  const open = hourParts(space.open_time);
  const close = hourParts(space.close_time);
  const b = Number(guatemalaLocal(begin).slice(11, 13)) * 60 + Number(guatemalaLocal(begin).slice(14, 16));
  const f = Number(guatemalaLocal(finish).slice(11, 13)) * 60 + Number(guatemalaLocal(finish).slice(14, 16));

  if(b < open || f > close || f <= b){
    throw httpError(400, 'Bloque fuera del horario disponible');
  }

  const hours = (finish.getTime() - begin.getTime()) / 3600000;

  if(space.kind === 'meeting' && (!Number.isInteger(hours) || hours < 1)){
    throw httpError(400, 'La sala de juntas se reserva por horas enteras (mínimo 1)');
  }

  if(space.kind === 'training' && (hours !== 4 || !String(reason || '').trim())){
    throw httpError(400, 'La sala de capacitación requiere 4 horas y un motivo');
  }

  return { start_at: toSQL(begin), end_at: toSQL(finish), amount: price(space.kind, hours) };
}

module.exports = { parseLocal, guatemalaLocal, toSQL, httpError, price, computeBooking };
