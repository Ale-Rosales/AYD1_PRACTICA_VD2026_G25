export const ROOT=import.meta.env.VITE_API_URL||'http://localhost:4000';
export async function api(path,opts={}){
  const session=JSON.parse(sessionStorage.getItem('workhub-auth')||'null');
  const headers={...(opts.body instanceof FormData?{}:{'Content-Type':'application/json'}),...(session?.token?{Authorization:`Bearer ${session.token}`}:{})};
  let response;
  try {response=await fetch(ROOT+'/api'+path,{...opts,headers:{...headers,...opts.headers},body:opts.body instanceof FormData?opts.body:opts.body?JSON.stringify(opts.body):undefined});}
  catch {throw new Error('No se pudo conectar con el servidor. Verifique que el backend esté iniciado.');}
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||`Error HTTP ${response.status}`);
  return data;
}
export const money=n=>'Q '+Number(n||0).toFixed(2);
export const dateLabel=v=>v?new Date(String(v).replace(' ','T')+'-06:00').toLocaleString('es-GT',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
export const kindLabel={desk:'Escritorio compartido',meeting:'Sala de juntas',training:'Sala de capacitación'};
export const stateLabel={available:'Disponible',maintenance:'Mantenimiento',inactive:'Inactivo'};
export const statusLabel={pending_approval:'Pendiente de aprobación',pending_payment:'Pendiente de pago',confirmed:'Confirmada',completed:'Completada',cancelled:'Cancelada',rejected:'Rechazada'};
