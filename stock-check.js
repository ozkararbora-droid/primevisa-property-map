(async()=>{
 const button=document.getElementById('stockCheckBtn');
 const map=await window.PVMapReady;
 button.disabled=false;
 if(!map){button.textContent='Portföyü yeniden yükle';button.onclick=()=>location.reload();return;}
 button.dataset.state='idle';button.textContent='↻ Stoku yenile';
 button.title='Google tablosundan altı saatte bir yayımlanan son stoku kontrol et';
 let busy=false;
 async function refresh(manual){
  if(busy)return;
  busy=true;
  if(manual){button.disabled=true;button.dataset.state='checking';button.textContent='Kontrol ediliyor…';}
  try{
   const latest=await PVPortfolio.current();
   if(Date.parse(latest.generatedAt)>Date.parse(map.generatedAt)||map.notice){map.reload();return;}
   if(latest.generatedAt!==map.generatedAt)throw Error('Sunucu daha eski bir sürüm döndürdü.');
   if(manual||button.dataset.state==='unavailable'){
    button.dataset.state='success';button.textContent='✓ Son yayın yüklü';
    button.title=latest.unitCount.toLocaleString('tr-TR')+' merkezi stok kaydı · '+new Date(latest.generatedAt).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'});
   }
  }catch(error){
   button.dataset.state='unavailable';button.textContent='Tekrar kontrol et';
   button.title='Güncel listeye erişilemedi. Ekrandaki portföy korunuyor.';
  }finally{busy=false;button.disabled=false;}
 }
 button.onclick=()=>refresh(true);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(false);});
 setInterval(()=>{if(!document.hidden)refresh(false);},5*60*1000);
})();
