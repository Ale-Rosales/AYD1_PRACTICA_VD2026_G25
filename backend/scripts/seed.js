require('dotenv').config();const bcrypt=require('bcryptjs');const {query,pool}=require('../src/lib/db');
(async()=>{
  const {ADMIN_NAME,ADMIN_EMAIL,ADMIN_PASSWORD,ADMIN_PIN}=process.env;
  if(!ADMIN_NAME||!ADMIN_EMAIL||!ADMIN_PASSWORD||ADMIN_PASSWORD.startsWith('REEMPLAZAR')||!/^\d{6,10}$/.test(ADMIN_PIN||''))throw new Error('Configure ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD y PIN numérico (6-10 dígitos) en .env');
  const hash=await bcrypt.hash(ADMIN_PASSWORD,10);const pinHash=await bcrypt.hash(ADMIN_PIN,10);
  await query(`INSERT INTO users (name,email,password_hash,admin_pin_hash,role,phone,organization) VALUES (?,?,?,?,'admin','N/A','WORKHUB') ON DUPLICATE KEY UPDATE name=VALUES(name),password_hash=VALUES(password_hash),admin_pin_hash=VALUES(admin_pin_hash),role='admin'`,[ADMIN_NAME,ADMIN_EMAIL.toLowerCase(),hash,pinHash]);
  for(const row of [
    ['D-01','desk','Escritorio compartido, Wi-Fi y conexión eléctrica',1,'Nivel 1','08:00:00','18:00:00'],
    ['J-01','meeting','Sala de juntas con proyector y pizarra',8,'Nivel 2','08:00:00','18:00:00'],
    ['C-01','training','Sala de capacitación con 20 sillas y videoconferencia',20,'Nivel 3','08:00:00','18:00:00']])
    await query(`INSERT INTO spaces (code,kind,description,capacity,location,open_time,close_time) VALUES (?,?,?,?,?,?,?) ON DUPLICATE KEY UPDATE code=VALUES(code)`,row);
  console.log('Administrador y tres espacios de ejemplo configurados. No se imprimen credenciales.');
})().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>pool.end());
