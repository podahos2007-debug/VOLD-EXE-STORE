'use strict';
require('dotenv').config();
const express=require('express'), helmet=require('helmet'), rateLimit=require('express-rate-limit'), multer=require('multer'), path=require('path'), crypto=require('crypto');
const app=express(), PORT=process.env.PORT||3000, HOOK=process.env.DISCORD_WEBHOOK_URL, MAX=5*1024*1024;
app.disable('x-powered-by');
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],imgSrc:["'self'","data:"],styleSrc:["'self'","https://fonts.googleapis.com"],fontSrc:["'self'","https://fonts.gstatic.com"],scriptSrc:["'self'"],connectSrc:["'self'"],objectSrc:["'none'"],frameAncestors:["'none'"]}},crossOriginEmbedderPolicy:false}));
app.use(express.static(path.join(__dirname,'public')));
const limiter=rateLimit({windowMs:900000,limit:8,standardHeaders:'draft-7',legacyHeaders:false});
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:MAX,files:1,fields:12},fileFilter:(q,f,cb)=>{const ok=['image/jpeg','image/png','image/webp'].includes(f.mimetype);cb(ok?null:new Error('ارفع JPG أو PNG أو WEBP فقط.'),ok)}});
function valid(b,m){if(!b||b.length<12)return false;if(m==='image/jpeg')return b[0]===255&&b[1]===216&&b[2]===255;if(m==='image/png')return b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));if(m==='image/webp')return b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP';return false}
const products={hack_1:['Hack — يوم واحد',3],hack_3:['Hack — 3 أيام',10],hack_7:['Hack — أسبوع',14],hack_15:['Hack — 15 يوم',22],spoofer:['PERM SPOOFER',25]};
app.post('/api/order',limiter,upload.single('proof'),async(req,res)=>{try{
 if(req.body.website)return res.status(400).json({error:'طلب غير صالح.'});
 if(!HOOK||!/^https:\/\/discord\.com\/api\/webhooks\/\d+\/[\w-]+$/.test(HOOK))return res.status(503).json({error:'استقبال الطلبات غير مفعّل حاليًا.'});
 const p=products[req.body.product], m=req.body.method, customer=String(req.body.customer||'').trim(), ref=String(req.body.reference||'').trim();
 if(!p||!['Vodafone Cash','Instapay','Binance'].includes(m)||customer.length<2||customer.length>70||ref.length>100)return res.status(400).json({error:'راجع بيانات الطلب.'});
 if(!req.file||!valid(req.file.buffer,req.file.mimetype))return res.status(400).json({error:'صورة إثبات الدفع غير صالحة.'});
 const id=crypto.randomBytes(5).toString('hex').toUpperCase(), ext=req.file.mimetype==='image/jpeg'?'jpg':req.file.mimetype==='image/png'?'png':'webp', form=new FormData();
 form.append('payload_json',JSON.stringify({username:'VOLD.EXE Store Orders',embeds:[{title:'طلب دفع جديد — VOLD.EXE',color:0x8b35f5,fields:[{name:'رقم الطلب',value:id,inline:true},{name:'المنتج',value:p[0],inline:true},{name:'المبلغ',value:`$${p[1]} USD`,inline:true},{name:'طريقة الدفع',value:m,inline:true},{name:'اسم العميل',value:customer,inline:true},{name:'مرجع التحويل',value:ref||'لم يذكر',inline:true}],footer:{text:'VOLD.EXE Store • تحقق من التحويل يدويًا'},timestamp:new Date().toISOString()}]}));
 form.append('files[0]',new Blob([req.file.buffer],{type:req.file.mimetype}),`proof-${id}.${ext}`);
 const r=await fetch(HOOK,{method:'POST',body:form,signal:AbortSignal.timeout(12000)});
 if(!r.ok){console.error('Webhook status',r.status);return res.status(502).json({error:'تعذر إرسال الطلب للإدارة. حاول لاحقًا.'})}
 res.json({ok:true,orderId:id,message:'وصل طلبك وإثبات الدفع للإدارة للمراجعة. لا تعتبر الخدمة مفعّلة قبل التأكيد.'});
 }catch(e){console.error(e.message);res.status(500).json({error:'حدث خطأ أثناء إرسال الطلب.'})}});
app.get('/health',(_,r)=>r.json({ok:true,service:'3RD Store'}));
app.use((e,q,r,n)=>r.status(400).json({error:e instanceof multer.MulterError?(e.code==='LIMIT_FILE_SIZE'?'الصورة أكبر من 5MB.':'بيانات الرفع غير صالحة.'):e.message}));
app.listen(PORT,()=>console.log('3RD Store running on '+PORT));
