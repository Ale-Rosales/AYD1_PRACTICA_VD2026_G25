const express=require('express');const {query,transaction}=require('../lib/db');const {auth,admin}=require('../middleware/auth');const {httpError}=require('../lib/time');
const router=express.Router();const kinds=['desk','meeting','training'],states=['available','maintenance','inactive'];
function validate(body){const {code,kind,description,capacity,location,open_time,close_time,state='available'}=body;
  if(!code?.trim()||!kinds.includes(kind)||!description?.trim()||!Number.isInteger(Number(capacity))||Number(capacity)<1||!location?.trim()||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(open_time||'')||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(close_time||'')||open_time>=close_time||!states.includes(state))throw httpError(400,'Revise código, tipo, capacidad, ubicación y horarios');
  if(code.length>100||location.length>180)throw httpError(400,'Campo demasiado largo');
  return [code.trim(),kind,description.trim(),Number(capacity),location.trim(),open_time+':00',close_time+':00',state];
}
router.get('/',auth,async(req,res)=>res.json(await query(req.user.role==='admin'?'SELECT * FROM spaces ORDER BY id DESC':'SELECT * FROM spaces WHERE state=\'available\' ORDER BY id DESC')));
router.get('/:id/availability',auth,async(req,res)=>{
  const {date}=req.query;if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))throw httpError(400,'Fecha inválida');
  res.json(await query(`SELECT start_at,end_at FROM reservations WHERE space_id=? AND status IN ('pending_approval','pending_payment','confirmed') AND start_at<? AND end_at>? ORDER BY start_at`,[req.params.id,`${date} 23:59:59`,`${date} 00:00:00`]));
});
router.post('/',auth,admin,async(req,res)=>{
  const fields=validate(req.body);
  try {const r=await query('INSERT INTO spaces (code,kind,description,capacity,location,open_time,close_time,state) VALUES (?,?,?,?,?,?,?,?)',fields);res.status(201).json({id:r.insertId});}
  catch(e){if(e.code==='ER_DUP_ENTRY')throw httpError(409,'Código de espacio duplicado');throw e;}
});
router.put('/:id',auth,admin,async(req,res)=>{
  const fields=validate(req.body);
  try {
    await transaction(async conn=>{
      const [original]=await conn.execute('SELECT * FROM spaces WHERE id=? FOR UPDATE',[req.params.id]);
      const old=original[0];if(!old)throw httpError(404,'Espacio no encontrado');
      const schedulingChange=old.kind!==fields[1]||String(old.open_time).slice(0,5)!==fields[5].slice(0,5)||String(old.close_time).slice(0,5)!==fields[6].slice(0,5);
      if(schedulingChange){
        const [active]=await conn.execute("SELECT COUNT(*) AS total FROM reservations WHERE space_id=? AND status IN ('pending_approval','pending_payment','confirmed') AND end_at>NOW()",[old.id]);
        if(active[0].total>0)throw httpError(409,'No se puede modificar tipo u horario mientras haya reservas futuras activas');
      }
      await conn.execute('UPDATE spaces SET code=?,kind=?,description=?,capacity=?,location=?,open_time=?,close_time=?,state=? WHERE id=?',[...fields,req.params.id]);
    });res.json({message:'Espacio actualizado'});
  } catch(e){if(e.code==='ER_DUP_ENTRY')throw httpError(409,'Código duplicado');throw e;}
});
module.exports=router;
