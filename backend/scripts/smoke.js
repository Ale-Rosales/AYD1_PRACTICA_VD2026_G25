require('dotenv').config();
// Prueba de extremo a extremo contra el servidor levantado. CREA datos reales de prueba en la BD local.
const base=`http://localhost:${process.env.PORT||4000}/api`;
async function request(path,method='GET',body,token,expected=200){
  const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});
  const data=await r.json();if(r.status!==expected)throw new Error(`${method} ${path}: esperado ${expected}, recibido ${r.status}: ${JSON.stringify(data)}`);return data;
}
(async()=>{
  const n=Date.now();const email=`test-${n}@example.invalid`,password='Prueba123456';
  await request('/auth/register','POST',{name:'Prueba Automatizada',email,password,phone:'55555555',organization:'Demo'},undefined,201);
  const member=await request('/auth/login','POST',{email,password});
  const admin=await request('/auth/login','POST',{email:process.env.ADMIN_EMAIL,password:process.env.ADMIN_PASSWORD,pin:process.env.ADMIN_PIN});
  const spaces=await request('/spaces','GET',null,member.token);
  const desk=spaces.find(x=>x.kind==='desk');if(!desk)throw new Error('Se requiere escritorio demo: npm run seed');
  const date=new Date(Date.now()+4*86400000-6*3600000).toISOString().slice(0,10);
  const created=await request('/reservations','POST',{spaceId:desk.id,date},member.token,201);
  await request('/reservations','POST',{spaceId:desk.id,date},member.token,409);
  await request(`/reservations/${created.id}/pay`,'POST',{method:'card',cardNumber:'4111111111111111',cardHolder:'Usuario Ficticio',expiry:'12/30',cvv:'123'},member.token,201);
  const cancelled=await request(`/reservations/${created.id}/cancel`,'POST',{},member.token);
  if(cancelled.refund!==60)throw new Error(`Reembolso incorrecto: ${JSON.stringify(cancelled)}`);
  const reservations=await request('/reservations','GET',null,member.token);
  if(!reservations.some(r=>r.id===created.id&&r.refund_id))throw new Error('No figura comprobante');
  await request('/reports/income','GET',null,admin.token);
  await request('/reports/occupancy','GET',null,admin.token);
  await request('/reports/occupancy-slots','GET',null,admin.token);
  await request('/reports/cancellations','GET',null,admin.token);
  console.log('Smoke end-to-end exitoso: registro, reserva, rechazo traslape, pago, 80 % y reportes.');
})().catch(e=>{console.error(e.message);process.exitCode=1});
