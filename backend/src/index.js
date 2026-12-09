require('dotenv').config();
const express=require('express'),cors=require('cors'),path=require('path');
if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32){console.error('Configure JWT_SECRET (32+ caracteres) en backend/.env');process.exit(1);}
const app=express();app.set('trust proxy',false);app.use(cors({origin:process.env.FRONTEND_ORIGIN||'http://localhost:5173'}));app.use(express.json({limit:'30kb'}));
app.use('/uploads/avatar',express.static(path.join(__dirname,'../uploads/avatar'),{dotfiles:'deny',index:false}));
app.get('/api/health',(_,res)=>res.json({status:'ok'}));
// Express 4 necesita un puente para reenviar errores de rutas async.
require('express-async-errors');
app.use('/api/auth',require('./routes/auth'));
app.use('/api/spaces',require('./routes/spaces'));
app.use('/api/reservations',require('./routes/reservations').router);
app.use('/api',require('./routes/payments'));
app.use('/api/reports',require('./routes/reports'));
app.use((err,req,res,next)=>{if(err.code==='LIMIT_FILE_SIZE')return res.status(400).json({error:'Archivo mayor a 3 MB'});if(err.code==='ER_NO_SUCH_TABLE')return res.status(500).json({error:'Importe database/schema.sql'});if(!err.status)console.error(err);res.status(err.status||500).json({error:err.status?err.message:'Error interno del servidor'});});
app.listen(Number(process.env.PORT||4000),()=>console.log(`WORKHUB API en http://localhost:${process.env.PORT||4000}`));
