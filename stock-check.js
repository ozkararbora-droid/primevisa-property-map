(async()=>{
 const button=document.getElementById('stockCheckBtn');
 const notice=document.getElementById('portfolioNotice');
 const map=await window.PVMapReady;
 button.disabled=false;
 if(!map){button.textContent='Portföyü yeniden yükle';button.onclick=()=>location.reload();return;}
 let busy=false, manualRequest=false, timer;
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const idle=()=>{
  button.dataset.state='idle';
  button.textContent='↻ Stoku yenile';
  button.title='Ana tablodaki aktif firma listelerini kontrol et ve haritayı güncelle';
  notice.hidden=true;
 };
 function show(state,label,message){
  clearTimeout(timer);
  button.dataset.state=state;
  button.textContent=label;
  button.title=message;
  notice.textContent=message;
  notice.hidden=false;
  if(state!=='checking')timer=setTimeout(idle,state==='success'?7500:15000);
 }
 function finish(latest,feedback){
  if(latest.revision!==map.revision){
   if(feedback)history.replaceState({...history.state,pvStockFeedback:feedback},'');
   button.textContent='Harita güncelleniyor…';
   map.reload(latest);
  }else if(feedback)show(...feedback);
 }
 const done=history.state?.pvStockFeedback;
 if(done){
  history.replaceState({...history.state,pvStockFeedback:null},'');
  show(...done);
 }else idle();

 async function syncSuppliers(first){
  const previous=first.stockControl;
  if(!previous)return finish(first,['unavailable','Ana tablo okundu','Firma kontrol bağlantısı eksik. Source sekmesini kontrol edin.']);
  const request='pv'+[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');
  const started=Date.now();
  show('checking','Kontrol ediliyor…','Aktif firma listeleri kontrol ediliyor. Sonuçlar ana tabloya yazılınca harita güncellenecek.');
  // The endpoint can only start a check. An HTTP response is never accepted as stock data.
  const signal=AbortSignal.timeout(65000);
  const sent=fetch(previous.url,{
   method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',
   body:new URLSearchParams({action:'refresh',request}),signal
  }).then(()=>true,()=>false);
  let latest=first;
  while(Date.now()-started<150000){
   await pause(Date.now()-started<20000?3500:7500);
   try{ latest=await PVPortfolio.current(); }
   catch{continue;}
   const ack=latest.stockControl;
   if(ack?.url!==previous.url)break;
   if(ack.job===request || (ack.job && (ack.job!==previous.job || ack.completed!==previous.completed))){
    if(ack.result==='Tamamlandı'){
     return finish(latest,['success','✓ Stok güncel',ack.read+' daire kontrol edildi. '+ack.changed+' kayıt değişti.']);
    }
    return finish(latest,['unavailable','Kontrol eksik',(ack.result||'Kontrol tamamlanamadı')+'. Ayrıntılar ana tablonun Source sekmesinde.']);
   }
   if(Date.now()-started>20000){
    // A repeat click may share the server's 75-second cooldown.
    const last=(Number(ack.completed)-25569)*86400000-10800000;
    if(last<=started+1000 && started-last<75000 && ack.job){
     return finish(latest,['unavailable','Ana tablo okundu','Yakın zamanda kontrol yapıldı. Son sonuç ana tablodan alındı. Bir dakika sonra yeniden deneyebilirsiniz.']);
    }
    if(!await sent)break;
   }
  }
  return finish(latest,['unavailable','Kontrol bekleniyor','Ana tablo okundu. Firma kontrolü henüz doğrulanamadı. Yeni kayıtlar geldiğinde harita yenilenecek.']);
 }
 async function refresh(manual){
  if(manual){
   manualRequest=true;
   button.disabled=true;
   show('checking','Ana tablo okunuyor…','Ana Google tablosundaki aktif listeler okunuyor.');
  }
  if(busy)return;
  busy=true;
  try{
   const latest=await PVPortfolio.current();
   if(manualRequest)await syncSuppliers(latest);
   else finish(latest);
  }catch(error){
   console.warn('Stok kontrolü tamamlanamadı.',error);
   show('unavailable','Tekrar kontrol et','Ana tablo okunamadı. Ekrandaki bilgiler korundu.');
  }finally{
   busy=false;manualRequest=false;button.disabled=false;
  }
 }
 button.onclick=()=>refresh(true);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh(false);});
 setInterval(()=>{if(!document.hidden)refresh(false);},60000);
})();
