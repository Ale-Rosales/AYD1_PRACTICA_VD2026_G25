const multer=require('multer');const path=require('path');const fs=require('fs');
const root=path.join(__dirname,'../../uploads');for(const sub of ['avatar','receipt'])fs.mkdirSync(path.join(root,sub),{recursive:true});
const allowed={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','application/pdf':'.pdf'};
function upload(types){return multer({storage:multer.diskStorage({destination:(req,f,cb)=>cb(null,path.join(root,f.fieldname==='avatar'?'avatar':'receipt')),filename:(_,f,cb)=>cb(null,`${Date.now()}-${require('crypto').randomBytes(9).toString('hex')}${allowed[f.mimetype]||'.bin'}`)}),limits:{fileSize:3*1024*1024},fileFilter:(_,file,cb)=>types.includes(file.mimetype)?cb(null,true):cb(Object.assign(new Error('Archivo no permitido'),{status:400}))});}
module.exports={upload};
