const express=require('express'),bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken');
const {query}=require('../lib/db');const {auth}=require('../middleware/auth');const {upload}=require('../lib/upload');
const {httpError}=require('../lib/time');const router=express.Router();
const safe=u=>({id:u.id,name:u.name,email:u.email,role:u.role,phone:u.phone,organization:u.organization,avatar_path:u.avatar_path});
const failures=new Map();
router.post('/register',async(req,res)=>{
  const {name,email,password,phone,organization}=req.body;
  if(!name?.trim()||!/^\S+@\S+\.\S+$/.test(email||'')||String(password||'').length<8||!phone?.trim()||!organization?.trim()) throw httpError(400,'Complete los campos obligatorios; contraseña de 8 caracteres como mínimo');
  if(name.length>130||email.length>190||phone.length>30||organization.length>180) throw httpError(400,'Uno de los campos supera su tamaño permitido');
  const hash=await bcrypt.hash(password,10);
  try {await query('INSERT INTO users (name,email,password_hash,phone,organization,role) VALUES (?,?,?,?,?,\'member\')',[name.trim(),email.toLowerCase().trim(),hash,phone.trim(),organization.trim()]);}
  catch(e){if(e.code==='ER_DUP_ENTRY')throw httpError(409,'El correo ya está registrado');throw e;}
  res.status(201).json({message:'Cuenta creada. Inicie sesión.'});
});
router.post('/login',async(req,res)=>{
  const email=String(req.body.email||'').toLowerCase().trim();const password=String(req.body.password||'');
  const key=req.ip+':'+email;const entry=failures.get(key);
  if(entry&&entry.until>Date.now())throw httpError(429,'Demasiados intentos. Espere 10 minutos');
  const rows=await query('SELECT * FROM users WHERE email=?',[email]);const user=rows[0];
  const valid=user && await bcrypt.compare(password,user.password_hash);
  const pinOK=user?.role!=='admin'||(String(req.body.pin||'').length>=6 && await bcrypt.compare(String(req.body.pin),user.admin_pin_hash||''));
  if(!valid||!pinOK){const attempts=(entry?.count||0)+1;failures.set(key,{count:attempts,until:attempts>=5?Date.now()+600000:0});throw httpError(401,'Credenciales o PIN no válidos');}
  failures.delete(key);
  const token=jwt.sign({id:user.id,role:user.role},process.env.JWT_SECRET,{expiresIn:'8h',algorithm:'HS256'});
  res.json({token,user:safe(user)});
});
router.get('/me',auth,async(req,res)=>{const r=await query('SELECT id,name,email,role,phone,organization,avatar_path FROM users WHERE id=?',[req.user.id]);if(!r[0])throw httpError(404,'Usuario no encontrado');res.json(r[0]);});
router.put('/me',auth,async(req,res)=>{
  const {name,phone,organization}=req.body;
  if(!name?.trim()||!phone?.trim()||!organization?.trim()||name.length>130||phone.length>30||organization.length>180)throw httpError(400,'Información de perfil incompleta');
  await query('UPDATE users SET name=?,phone=?,organization=? WHERE id=?',[name.trim(),phone.trim(),organization.trim(),req.user.id]);
  res.json({message:'Perfil actualizado'});
});
router.post('/me/avatar',auth,upload(['image/jpeg','image/png','image/webp']).single('avatar'),async(req,res)=>{
  if(!req.file)throw httpError(400,'Seleccione una fotografía (JPG, PNG o WebP)');
  const avatar_path=`/uploads/avatar/${req.file.filename}`;
  await query('UPDATE users SET avatar_path=? WHERE id=?',[avatar_path,req.user.id]);res.json({avatar_path});
});
module.exports=router;
