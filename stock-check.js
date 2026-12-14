(async()=>{
 const button=document.getElementById('stockCheckBtn');
 const map=await window.PVMapReady;
 button.disabled=false;
 if(!map){button.textContent='Portföyü yeniden yükle';button.onclick=()=>location.reload();return;}
 const idle=()=>{
  button.dataset.state='idle';button.textContent='↻ Stoku yenile';
  button.title='Ana Google tablosunu şimdi oku ve değişiklikleri haritaya uygula';
 };
 idle();
 let busy=false,manualRequest=false,timer;
 async function refresh(manual){
  if(manual){
   clearTimeout(timer);manualRequest=true;
   button.disabled=true;button.dataset.state='checking';button.textContent='Ana tablo okunuyor…';
  }
  if(busy)return;
  busy=true;
  try{
   const latest=await PVPortfolio.current();
   if(latest.revision!==map.revision){
    button.textContent='Harita güncelleniyor…';
    map.reload(latest);
    return;
   }
   if(manualRequest||button.dataset.state==='unavailable'){
    button.dataset.state='success';button.textContent='✓ Stok güncel';
    button.title=latest.unitCount.toLocaleString('tr-TR')+' kayıt · Ana tablodan okundu · '+new Date(latest.generatedAt).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'});
    timer=setTimeout(idle,4500);
   }
  }catch(error){
   console.warn('Stok kontrolü tamamlanamadı.',error);
   button.dataset.state='unavailable';button.textContent='Tekrar kontrol et';
   button.title='Ana tablo okunamadı. Ekrandaki bilgiler korunuyor.';
  }finally{
   busy=false;manualRequest=false;button.disabled=false;
  }
 }
 button.onclick=()=>refresh(true);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(false);});
 setInterval(()=>{if(!document.hidden)refresh(false);},60000);
})();
