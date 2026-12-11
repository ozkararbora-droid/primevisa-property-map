const sheet='https://docs.google.com/spreadsheets/d/1OgzVtRtyIQEaVqFUSwTWCOG_wUK7VdILvTsmlxlc8-M';
function csv(text){
 const rows=[];let row=[],field='',quoted=false;
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(c==='"'){
   if(quoted&&text[i+1]==='"'){field+='"';i++;}else quoted=!quoted;
  }else if(!quoted&&(c===','||c==='\n')){
   row.push(field.trim());field='';
   if(c==='\n'){rows.push(row);row=[];}
  }else field+=c;
 }
 if(quoted)throw Error('Eksik CSV');
 row.push(field.trim());rows.push(row);return rows;
}
async function readTab(gid,signal){
 const res=await fetch(sheet+'/export?format=csv&gid='+gid,{signal,cache:'no-store',credentials:'omit'});
 if(!res.ok)throw Error('Santheos tablosu okunamadı.');
 return csv(await res.text());
}
function units(p,rows,checkedAt){
 const start=rows.findIndex(r=>r[0]==='Unit'),head=rows[start];
 const mi=rows.findIndex(r=>r.includes('Address'));
 if(start<0||mi<0||!head.some(v=>/^Price/.test(v)))throw Error('Proje sütunları değişti.');
 const meta=rows.slice(mi+1,start).find(r=>r[1]);
 if(!meta||meta[1].replace(/\s/g,'').toLowerCase()!==p.address.replace(/\s/g,'').toLowerCase())throw Error('Proje adresi değişti.');
 const delivery=meta[rows[mi].indexOf('Delivery')]||'';
 const num=v=>v&&/^\d[\d,]*(\.\d+)?$/.test(v)?Number(v.replaceAll(',','')):null;
 const dated=/^([A-Za-z]+) (20\d{2})$/.exec(delivery);
 const month=dated?['January','February','March','April','May','June','July','August','September','October','November','December'].indexOf(dated[1])+1:0;
 const deliveryDate=month?dated[2]+'-'+String(month).padStart(2,'0')+'-01':null;
 const records=[],seen=new Set();
 for(const row of rows.slice(start+1)){
  const val=re=>row[head.findIndex(v=>re.test(v))]||'';
  const unit=row[0],rawPrice=val(/^Price/i),explicit=val(/^Status$/i),notes=val(/^Notes$/i);
  if(/^Info$/i.test(unit))break;
  const price=num(rawPrice.replace(/[€\s]/g,''));
  const hasUnitArea=num(val(/^(Size$|Interior Area|Total Size|Total Area)/i))!==null;
  if(rawPrice&&!price)continue;
  if(!unit||(!price&&!(hasUnitArea&&val(/^Floor$/i)))||(explicit&&!/^available$/i.test(explicit))||/sold|reserved|booked|on hold|under offer|locked|unavailable/i.test(notes))continue;
  if(seen.has(unit))throw Error('Tekrarlanan daire');seen.add(unit);
  const layoutLabel=val(/^Bedrooms$/i),balconyArea=num(val(/^Balcon/i)),garden=num(val(/^Garden Area/i))??num(val(/^Garden$/i)),veranda=num(val(/^Veranda/i));
  const outside=[balconyArea,garden,veranda].filter(Number.isFinite);
  records.push({id:['Santheos',p.project,unit].join('|'),firm:'Santheos',project:p.project,unit,country:'Greece',area:p.area,address:p.address,lat:p.lat,lng:p.lng,
   mapUrl:p.mapUrl||'https://www.google.com/maps/search/?api=1&query='+p.lat+','+p.lng,media:p.media,source:sheet+'/edit#gid='+p.gid,
   floor:val(/^Floor$/i),layoutLabel,bedrooms:/^\d+/.test(layoutLabel)?parseInt(layoutLabel,10):null,internal:num(val(/^(Size$|Interior Area)/i)),total:num(val(/^Total (Area|Size)/i)),outdoor:outside.length?outside.reduce((a,b)=>a+b):null,
   balconyArea,parking:val(/^Parking/i),delivery,deliveryDate,price,status:explicit?'Available':'Check Availability',lastCheckedAt:checkedAt,
   dataNote:explicit?'Santheos tablosunda müsait.':'Santheos’un Available listesinde yer alıyor. Daire bazında ayrı bir müsaitlik durumu belirtilmemiştir.'});
 }
 return records;
}
export async function loadSantheos(){
 const res=await fetch('./santheos-projects.json?v=20261211-santheos2',{cache:'no-cache'});
 if(!res.ok)throw Error('Santheos proje listesi alınamadı.');
 const {projects,checkedAt}=await res.json(),signal=AbortSignal.timeout(9000);
 let active=projects,fromIndex=false,unknown=false;
 try{
  const rows=await readTab(0,signal);
  if(!rows.some(r=>r.some(v=>v.includes('Project Code'))))throw Error('Proje dizini okunamadı.');
  const codes=new Set(rows.map(r=>r[0]).filter(v=>/^ST-\d+$/.test(v)));
  unknown=[...codes].some(code=>!projects.some(p=>p.code===code));
  active=projects.filter(p=>codes.has(p.code));fromIndex=true;
 }catch{}
 let fallback=false;
 const batches=await Promise.all(active.map(async p=>{
  if(fromIndex)try{return units(p,await readTab(p.gid,signal),new Date().toISOString());}catch{}
  fallback=true;return units(p,p.rows,checkedAt);
 }));
 const notices=[];
 if(fallback||!fromIndex)notices.push('Santheos için erişilemeyen sekmelerde '+checkedAt+' tarihli stok gösteriliyor.');
 if(unknown)notices.push('Santheos tablosunda konumu henüz eşleşmemiş yeni proje var.');
 return {records:batches.flat(),notice:notices.join(' ')};
}