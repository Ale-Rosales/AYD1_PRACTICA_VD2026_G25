const express=require('express');const {query}=require('../lib/db');const {auth,admin}=require('../middleware/auth');const {completePast}=require('./reservations');const {httpError}=require('../lib/time');
const router=express.Router();router.use(auth,admin);
//historial de reservaciones
router.get('/history',async(req,res)=>{
  await completePast();const {status,spaceId}=req.query;const conditions=[];const values=[];
  if(status){const s=status==='pending'?['pending_approval','pending_payment']:[status];if(!s.every(x=>['pending_approval','pending_payment','confirmed','completed','cancelled','rejected'].includes(x)))throw httpError(400,'Estado inválido');conditions.push(`r.status IN (${s.map(()=>'?').join(',')})`);values.push(...s);}
  if(spaceId){conditions.push('r.space_id=?');values.push(spaceId);}
  res.json(await query(`SELECT r.id,r.start_at,r.end_at,r.status,r.amount,s.code,s.kind,u.name AS member_name,rf.id AS refund_id FROM reservations r JOIN spaces s ON s.id=r.space_id JOIN users u ON u.id=r.user_id LEFT JOIN payments p ON p.reservation_id=r.id LEFT JOIN refunds rf ON rf.payment_id=p.id ${conditions.length?'WHERE '+conditions.join(' AND '):''} ORDER BY r.created_at DESC LIMIT 500`,values));
});
//ingresos mensuales netos
router.get('/income',async(req,res)=>{
  const month=String(req.query.month||new Date(Date.now()-6*3600000).toISOString().slice(0,7));if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw httpError(400,'Mes inválido');
  // Se agrupa por fecha real del cobro aprobado y se restan los reembolsos del mes.
  const gross=await query(`SELECT s.kind,p.method,COALESCE(SUM(p.amount),0) AS gross FROM payments p JOIN reservations r ON r.id=p.reservation_id JOIN spaces s ON s.id=r.space_id WHERE p.status IN ('approved','refunded') AND p.confirmed_at>=? AND p.confirmed_at<DATE_ADD(?,INTERVAL 1 MONTH) GROUP BY s.kind,p.method`,[month+'-01',month+'-01']);
  const refunds=await query(`SELECT s.kind,p.method,COALESCE(SUM(rf.amount),0) AS refunded FROM refunds rf JOIN payments p ON p.id=rf.payment_id JOIN reservations r ON r.id=p.reservation_id JOIN spaces s ON s.id=r.space_id WHERE rf.created_at>=? AND rf.created_at<DATE_ADD(?,INTERVAL 1 MONTH) GROUP BY s.kind,p.method`,[month+'-01',month+'-01']);
  const map=new Map();for(const g of gross)map.set(g.kind+'|'+g.method,{kind:g.kind,method:g.method,gross:Number(g.gross),refunded:0});
  for(const rf of refunds){const k=rf.kind+'|'+rf.method;const row=map.get(k)||{kind:rf.kind,method:rf.method,gross:0,refunded:0};row.refunded=Number(rf.refunded);map.set(k,row);}
  const rows=[...map.values()].map(r=>({...r,net:r.gross-r.refunded}));res.json({month,rows,total:rows.reduce((sum,r)=>sum+r.net,0)});
});
//ocupación mensual de espacios
router.get('/occupancy',async(req,res)=>{
  await completePast();const month=String(req.query.month||new Date(Date.now()-6*3600000).toISOString().slice(0,7));if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw httpError(400,'Mes inválido');
  const rows=await query(`SELECT s.id,s.code,s.kind,s.open_time,s.close_time,COALESCE(SUM(CASE WHEN r.id IS NOT NULL THEN TIMESTAMPDIFF(MINUTE,GREATEST(r.start_at,?),LEAST(r.end_at,DATE_ADD(?,INTERVAL 1 MONTH))) ELSE 0 END),0) AS minutes FROM spaces s LEFT JOIN reservations r ON r.space_id=s.id AND r.status IN ('confirmed','completed') AND r.start_at<DATE_ADD(?,INTERVAL 1 MONTH) AND r.end_at>? GROUP BY s.id,s.code,s.kind,s.open_time,s.close_time ORDER BY minutes DESC`,[month+'-01',month+'-01',month+'-01',month+'-01']);
  const days=new Date(Number(month.slice(0,4)),Number(month.slice(5,7)),0).getDate();
  const clock=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
  res.json({month,rows:rows.map(r=>({...r,hours:Number(r.minutes)/60,percent:Math.round(Number(r.minutes)/(days*(clock(r.close_time)-clock(r.open_time)))*1000)/10}))});
});
//ocupación por franjas horarias
router.get('/occupancy-slots',async(req,res)=>{
  const month=String(req.query.month||new Date(Date.now()-6*3600000).toISOString().slice(0,7));
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw httpError(400,'Mes inválido');
  const [spaces,reservations]=await Promise.all([
    query('SELECT id,code,open_time,close_time FROM spaces ORDER BY code'),
    query("SELECT space_id,start_at,end_at FROM reservations WHERE status IN ('confirmed','completed') AND start_at<DATE_ADD(?, INTERVAL 1 MONTH) AND end_at>?",[month+'-01',month+'-01'])
  ]);
  const days=new Date(Number(month.slice(0,4)),Number(month.slice(5,7)),0).getDate();
  const toMinutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
  const rows=[];
  for(const space of spaces){
    const startHour=Math.floor(toMinutes(space.open_time)/60),endHour=Math.ceil(toMinutes(space.close_time)/60);
    for(let h=startHour;h<endHour;h++){
      const low=Math.max(h*60,toMinutes(space.open_time)),high=Math.min((h+1)*60,toMinutes(space.close_time));
      if(high<=low)continue;
      const label=String(h).padStart(2,'0')+':00–'+String(h+1).padStart(2,'0')+':00';
      let minutes=0;
      for(const r of reservations){
        if(r.space_id!==space.id)continue;
        const startDay=String(r.start_at).slice(0,10);
        if(!startDay.startsWith(month))continue;
        const rStart=toMinutes(String(r.start_at).slice(11)),rEnd=toMinutes(String(r.end_at).slice(11));
        minutes+=Math.max(0,Math.min(high,rEnd)-Math.max(low,rStart));
      }
      rows.push({code:space.code,slot:label,minutes,percent:Math.round(minutes/(days*(high-low))*1000)/10});
    }
  }
  res.json({month,rows});
});
//graficas de cancelaciones por tipo de espacio
router.get('/cancellations',async(req,res)=>{
  const month=String(req.query.month||new Date(Date.now()-6*3600000).toISOString().slice(0,7));if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw httpError(400,'Mes inválido');
  res.json(await query(`SELECT s.kind,COUNT(*) AS total FROM reservations r JOIN spaces s ON s.id=r.space_id WHERE r.status='cancelled' AND r.updated_at>=? AND r.updated_at<DATE_ADD(?,INTERVAL 1 MONTH) GROUP BY s.kind ORDER BY total DESC`,[month+'-01',month+'-01']));
});
module.exports=router;
