require('dotenv').config();
// Ejecutar solamente con una base de desarrollo y API encendida. Deja dos miembros de prueba.
const base=`http://localhost:${process.env.PORT||4000}/api`;
async function request(path,method='GET',body,token){const response=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});return {status:response.status,data:await response.json()};}
(async()=>{
 const n=Date.now(),password='Prueba123456';const tokens=[];
 for(let i=0;i<2;i++){
  const email=`simultaneo-${n}-${i}@example.invalid`;
  const register=await request('/auth/register','POST',{name:`Concurrencia ${i}`,email,password,phone:'55555555',organization:'QA'});
  if(register.status!==201)throw Error('No se pudo registrar '+i);
  const login=await request('/auth/login','POST',{email,password});if(login.status!==200)throw Error('No se pudo autenticar '+i);tokens.push(login.data.token);
 }
 const spaces=await request('/spaces','GET',null,tokens[0]);const desk=spaces.data.find(s=>s.kind==='desk');if(!desk)throw Error('Debe ejecutar npm run seed');
 const date=new Date(Date.now()+6*86400000-6*3600000).toISOString().slice(0,10);
 const responses=await Promise.all(tokens.map(t=>request('/reservations','POST',{spaceId:desk.id,date},t)));
 const statuses=responses.map(x=>x.status).sort();console.log('Estados de solicitudes concurrentes:',statuses);
 if(JSON.stringify(statuses)!==JSON.stringify([201,409]))throw Error('Fallo de integridad: se esperaba exactamente una creación 201 y un rechazo 409');
 const index=responses.findIndex(r=>r.status===201),id=responses[index].data.id;
 const cancelled=await request(`/reservations/${id}/cancel`,'POST',{},tokens[index]);if(cancelled.status!==200)throw Error('No se limpió reserva de prueba');
 console.log('Prueba de concurrencia correcta; se canceló la reserva ganadora.');
})().catch(e=>{console.error(e);process.exitCode=1});
