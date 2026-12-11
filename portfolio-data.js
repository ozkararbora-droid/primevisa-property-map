/* Map and offer must use a whole portfolio. A partial set is not a stock update. */
(()=>{
 function validate(data){
  if(!data || !Array.isArray(data.records) || !Number.isSafeInteger(data.unitCount) ||
     data.unitCount<1 || data.records.length!==data.unitCount)throw Error('Eksik portföy.');
  const ids=new Set();
  for(const r of data.records){
   if(!r || typeof r.id!=='string' || !r.id.trim() || ids.has(r.id) ||
      typeof r.firm!=='string' || typeof r.project!=='string' ||
      !Number.isFinite(r.lat) || Math.abs(r.lat)>90 || !Number.isFinite(r.lng) || Math.abs(r.lng)>180)
    throw Error('Geçersiz portföy kaydı.');
   ids.add(r.id);
  }
  return data;
 }
 async function read(file){
  const response=await fetch('./'+file+'?v='+Date.now(),{cache:'no-store'});
  if(!response.ok)throw Error('Portföy alınamadı: '+response.status);
  return validate(await response.json());
 }
 const allowedStatuses=new Set(['Available','Reserved','Booked','On Hold','Under Offer','Locked','Sold','Check','Check Availability']);
 function mergeOikos(data,feed){
  const {projects,units,updates,projectCount,unitCount,updateCount,checkedAt}=feed;
  if(!projects||!updates||!Array.isArray(units)||units.length!==unitCount||
    Object.keys(projects).length!==projectCount||projectCount<1||Object.keys(updates).length!==updateCount||
    !Number.isFinite(Date.parse(checkedAt)))throw Error('Eksik OIKOS portföyü.');
  const inGreece=({lat,lng})=>lat>=34&&lat<=42&&lng>=19&&lng<=30;
  if(Object.values(projects).some(p=>!p||!p.address||!inGreece(p)))throw Error('Geçersiz OIKOS adresi.');
  const extras=new Map();
  for(const unit of units){
   if(unit?.firm!=='OIKOS'||!Object.hasOwn(projects,unit.project)||
     unit.id!=='OIKOS|'+unit.project+'|'+unit.unit||extras.has(unit.id)||
     !allowedStatuses.has(unit.status)||!Number.isFinite(unit.price)||unit.price<250000)
    throw Error('Geçersiz OIKOS konutu.');
   extras.set(unit.id,unit);
  }
  for(const [id,update] of Object.entries(updates)){
   if(!id.startsWith('OIKOS|')||!update||!allowedStatuses.has(update.status)||
     (update.price!==undefined&&(!Number.isFinite(update.price)||update.price<250000)))
    throw Error('Geçersiz OIKOS stok güncellemesi.');
  }

  function merge(record,stock){
   const place=Object.hasOwn(projects,record.project)?projects[record.project]:null;
   if(!place)return record;
   const fresh=stock&&!(Date.parse(record.lastCheckedAt)>Date.parse(checkedAt));
   if(fresh)return {...record,...place,...stock,lastCheckedAt:checkedAt,locationApproximate:false};
   return {...record,...place,locationApproximate:false};
  }
  const records=data.records.map(record=>{
   if(record.firm!=='OIKOS')return record;
   const stock=updates[record.id]||extras.get(record.id);
   extras.delete(record.id);
   return merge(record,stock);
  });
  for(const unit of extras.values())records.push(merge(unit,updates[unit.id]||unit));
  return validate({...data,records,unitCount:records.length,oikosCheckedAt:checkedAt});
 }
 async function load(){
  let data,notice='';
  try{
   data=await read('data.json');
  }catch(primaryError){
   console.warn('Güncel portföy okunamadı.',primaryError);
   data=await read('data.last-good.json');
   const when=new Date(data.generatedAt);
   const date=Number.isFinite(when.getTime())?when.toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',dateStyle:'short',timeStyle:'short'}):'';
   notice='Son doğrulanmış portföy gösteriliyor'+(date?' · '+date:'')+'.';
  }
  const masterRecords=data.records;
  if(masterRecords.some(r=>r.firm==='OIKOS')){
   try{
    const result=await fetch('./oikos-stock.json',{cache:'no-store'});
    if(!result.ok)throw Error('OIKOS verisi alınamadı.');
    data=mergeOikos(data,await result.json());
   }catch(error){
    console.warn(error);
    notice=[notice,'OIKOS proje güncellemesi alınamadı. Ana portföydeki son kayıtlar gösteriliyor.'].filter(Boolean).join(' ');
   }
  }
  const otherRecords=data.records.filter(r=>r.firm!=='Santheos');
  let santheos=[];
  try{
   const provider=await import('./santheos-stock.js?v=20261211-santheos2');
   const result=await provider.loadSantheos();
   validate({...data,records:[...otherRecords,...result.records],unitCount:otherRecords.length+result.records.length});
   santheos=result.records;
   notice=[notice,result.notice].filter(Boolean).join(' ');
  }catch(error){
   console.warn(error);
   notice=[notice,'Santheos listesi yüklenemedi.'].filter(Boolean).join(' ');
  }
  const records=[...otherRecords,...santheos];
  return {data:{...data,records,unitCount:records.length},notice,masterRecords};
 }
 async function images(){
  try{
   const result=await fetch('./project-images.json',{cache:'no-cache'});
   if(result.ok){const manifest=await result.json();if(Array.isArray(manifest?.projects))return manifest.projects;}
  }catch{/* Optional; the UI provides fallback project images. */}
  return [];
 }
 // Some brochures distinguish buildings and individual interiors within one project.
 function unitImages(project,unit){
  const images=project?.unitImages;
  return images&&Object.hasOwn(images,unit)?{...project,...images[unit]}:project;
 }
 // These firms publish their own stock. The manual master check covers the other firms.
 const directStockFirms=new Set(['OIKOS','SHomes / SHG','Athenian Homes','Zafido','Santheos']);
 function applyStatuses(records,units){
  if(!Array.isArray(units)||!units.length)throw Error('Ana tablodan stok listesi alınamadı.');
  const masterOwned=records.filter(r=>!directStockFirms.has(r.firm)&&!directStockFirms.has(r.id.split('|',1)[0]));
  if(!masterOwned.length)throw Error('Bu portföyde ana tablodan kontrol edilecek konut bulunmuyor.');
  const expectedIds=new Set(masterOwned.map(r=>r.id));
  const byId=new Map();
  for(const u of units){
   if(!u||typeof u.id!=='string'||!u.id.trim())throw Error('Ana tabloda kimliği eksik bir konut var. Güncelleme uygulanmadı.');
   if(!expectedIds.has(u.id))continue;
   if(byId.has(u.id)||!allowedStatuses.has(u.status))
    throw Error('Ana tabloda eksik, tekrarlanan veya tanınmayan durum var. Güncelleme uygulanmadı.');
   byId.set(u.id,u.status);
  }
  const missing=masterOwned.filter(r=>!byId.has(r.id));
  if(missing.length)throw Error(missing.length+' konut ana tabloda bulunamadı. Güncelleme uygulanmadı.');
  for(const r of masterOwned)r.status=byId.get(r.id);
  return masterOwned.length;
 }
 globalThis.PVPortfolio={load,images,unitImages,validate,applyStatuses};
})();
