const jwt = require('jsonwebtoken');
function auth(req,res,next){
  const token = /^Bearer (.+)$/.exec(req.headers.authorization||'')?.[1];
  if(!token) return res.status(401).json({error:'Debe iniciar sesión'});
  try {req.user=jwt.verify(token,process.env.JWT_SECRET,{algorithms:['HS256']});next();}
  catch {res.status(401).json({error:'Sesión expirada o no válida'});}
}
function admin(req,res,next){if(req.user?.role!=='admin')return res.status(403).json({error:'Solo administradores'});next();}
module.exports={auth,admin};
