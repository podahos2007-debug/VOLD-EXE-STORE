const f=document.getElementById('f'),s=document.getElementById('status');document.getElementById('year').textContent=new Date().getFullYear();document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{document.getElementById('product').value=b.dataset.p;document.getElementById('order').scrollIntoView({behavior:'smooth'})});document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='تم النسخ ✓'}catch{b.textContent='انسخ يدويًا'}});f.onsubmit=async e=>{e.preventDefault();const file=f.elements.proof.files[0];if(!file||file.size>5*1024*1024){s.textContent='ارفع صورة أقل من 5MB.';return}const b=f.querySelector('.send');b.disabled=true;s.textContent='جاري الإرسال...';try{const r=await fetch('/api/order',{method:'POST',body:new FormData(f)}),d=await r.json();if(!r.ok)throw Error(d.error||'فشل الإرسال');s.textContent=d.message+' رقم الطلب: '+d.orderId;f.reset()}catch(e){s.textContent=e.message}finally{b.disabled=false}};
const voldCard=document.querySelector('.tilt-card');
if(voldCard && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  voldCard.addEventListener('pointermove',e=>{
    const r=voldCard.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    voldCard.style.transform=`rotateY(${x*12}deg) rotateX(${-y*10}deg)`;
  });
  voldCard.addEventListener('pointerleave',()=>{voldCard.style.transform='rotateY(0) rotateX(0)'});
}
