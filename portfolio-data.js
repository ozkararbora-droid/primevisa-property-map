/* All stock views read the same complete publication. */
(()=>{
 const statuses={Available:'Müsait',Reserved:'Rezerve',Booked:'Rezervasyon alındı','On Hold':'Beklemede','Under Offer':'Teklif aşamasında',Locked:'Bloke',Sold:'Satıldı',Check:'Teyit gerekli','Check Availability':'Teyit gerekli'};
 function validate(data){
  if(data?.schemaVersion!==1 || !Number.isFinite(Date.parse(data.generatedAt)) ||
     !Array.isArray(data.firms)||!data.firms.length||new Set(data.firms).size!==data.firms.length||
     !Array.isArray(data.projectImages)||!Array.isArray(data.records)||!data.records.length||data.records.length!==data.unitCount)
   throw Error('Merkezi stok listesi eksik.');
  const ids=new Set(),firms=new Set();
  for(const r of data.records){
   const mapped=Number.isFinite(r?.lat)&&Math.abs(r.lat)<=90&&Number.isFinite(r.lng)&&Math.abs(r.lng)<=180;
   const pending=r?.locationPending===true&&r.lat===null&&r.lng===null;
   if(!r||!r.firm||!r.project||!r.unit||typeof r.id!=='string'||!r.id.trim()||ids.has(r.id)||
      !data.firms.includes(r.firm)||!Object.hasOwn(statuses,r.status)||(!mapped&&!pending)||
      (r.price!=null&&(!Number.isFinite(r.price)||r.price<0)))throw Error('Merkezi stok kaydı doğrulanamadı.');
   ids.add(r.id);firms.add(r.firm);
  }
  if(firms.size!==data.firms.length)throw Error('Firma kayıtları eksik.');
  return data;
 }
 async function read(file){
  const response=await fetch('./'+file,{cache:'no-cache'});
  if(!response.ok)throw Error('Stok listesine erişilemedi.');
  return validate(await response.json());
 }
 const current=()=>read('stock.json');
 let priceFloor=250000;
 function activate(data){
  const settings=data.settings;
  if(settings){
   priceFloor=settings.priceFloor;
   Object.assign(statuses,settings.statuses);
   globalThis.PVPurchaseCosts?.configure(settings);
   globalThis.PVRental?.configure(settings);
  }
  return data;
 }
 async function load(){
  try{return {data:activate(await current()),notice:''};}
  catch(error){
   console.warn('Merkezi liste okunamadı.',error);
   const data=await read('stock.last-good.json');
   const date=new Date(data.generatedAt).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'});
   return {data:activate(data),notice:'Son doğrulanmış stok kopyası gösteriliyor · '+date};
  }
 }
 function unitImages(project,unit){
  const images=project?.unitImages;
  return images&&Object.hasOwn(images,unit)?{...project,...images[unit]}:project;
 }
 function onMap(r){return Number.isFinite(r.lat)&&Number.isFinite(r.lng)&&(r.price==null||r.price>=priceFloor);}
 globalThis.PVPortfolio={load,current,validate,unitImages,onMap,statuses,get priceFloor(){return priceFloor}};
})();
