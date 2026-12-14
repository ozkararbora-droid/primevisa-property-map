(()=>{
 const $=id=>document.getElementById(id);
 const fmt=new Intl.NumberFormat('tr-TR',{style:'currency',currency:'EUR',maximumFractionDigits:0});
 const date=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'}):'Belirtilmemiş';
 const fold=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
 
 const size=50;
 let rows=[],page=0,selected=new URLSearchParams(location.search).get('id');
 function cell(tr,text,detail){
  const td=tr.insertCell();td.textContent=text;
  if(detail){const small=document.createElement('small');small.textContent=detail;td.append(small);}
  return td;
 }
 function render(){
  const query=fold($('q').value).trim().split(/\s+/).filter(Boolean),firm=$('firms').value,status=$('statuses').value,coverage=$('coverage').value;
  const filtered=rows.filter(r=>(!selected||r.id===selected)&&(!firm||r.firm===firm)&&(!status||PVPortfolio.statuses[r.status]===status)&&(!coverage||(coverage==='pending'?r.locationPending:r.stockListed===false))&&query.every(part=>fold([r.firm,r.project,r.unit,r.area,r.address,r.id].join(' ')).includes(part)));
  const pages=Math.max(1,Math.ceil(filtered.length/size));page=Math.min(page,pages-1);
  $('result').textContent=filtered.length.toLocaleString('tr-TR')+' kayıt · '+new Set(filtered.map(r=>r.firm)).size+' firma';
  $('empty').hidden=filtered.length>0;$('list').replaceChildren();
  for(const r of filtered.slice(page*size,(page+1)*size)){
   const tr=$('list').insertRow();
   cell(tr,r.firm);cell(tr,r.project,r.unit);cell(tr,r.area||'—',r.address);
   const note=[r.stockListed===false?'Son firma listesinde bulunmuyor':r.status==='On Hold'?r.sourceStatus:'',r.visaNote].filter(Boolean).join(' · ');
   cell(tr,PVPortfolio.statuses[r.status],note).className='status';cell(tr,r.price==null?'Fiyat bekleniyor':fmt.format(r.price)).className='price';
   const doc=r.sourceDocumentDate&&date(r.sourceDocumentDate)!=='Belirtilmemiş'?'Belge '+date(r.sourceDocumentDate):'';
   cell(tr,date(r.lastCheckedAt),[r.stockBasis==='document'?'PDF · güncel teyit gerekir':'',doc].filter(Boolean).join(' · '));
   const td=cell(tr,'');
   if(PVPortfolio.onMap(r)){
    const link=document.createElement('a'),url=new URL('./index.html',location.href);
    url.searchParams.set('firm',r.firm);url.searchParams.set('status','all');url.searchParams.set('id',r.id);
    link.href=url.href;link.textContent='Haritada aç';td.append(link);
   }else{
    td.textContent=r.locationPending?'Konum bekliyor':fmt.format(PVPortfolio.priceFloor)+' altı';
    if(r.locationPending&&/^https?:\/\//i.test(r.mapUrl||'')){
     const small=document.createElement('small'),link=document.createElement('a');
     link.href=r.mapUrl;link.textContent='Firma konumu';small.append(link);td.append(small);
    }
   }
  }
  $('page').textContent=filtered.length?(page+1)+' / '+pages:'';
  $('prev').disabled=page===0;$('next').disabled=page>=pages-1;
 }
 function options(select,values){const old=select.value;select.length=1;for(const v of [...new Set(values)].sort((a,b)=>a.localeCompare(b,'tr')))select.add(new Option(v,v));select.value=old;}
 async function read(){
  $('reload').disabled=true;
  try{
   const {data,notice}=await PVPortfolio.load();
   rows=data.records.slice().sort((a,b)=>a.firm.localeCompare(b.firm)||a.project.localeCompare(b.project)||a.unit.localeCompare(b.unit,'en',{numeric:true}));
   options($('firms'),data.firms);options($('statuses'),rows.map(r=>PVPortfolio.statuses[r.status]));
   $('publication').textContent='Ana tablodan okundu · '+new Date(data.generatedAt).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})+' (İstanbul)';
   $('notice').textContent=notice;
   const sheet=$('sheetLink');
   sheet.hidden=!data.sourceSheet;
   if(data.sourceSheet)sheet.href=data.sourceSheet;
   render();
  }catch(error){$('notice').textContent='Merkezi stok yüklenemedi. Tekrar deneyin.';if(!rows.length)$('publication').textContent='Stok bekleniyor';}
  finally{$('reload').disabled=false;}
 }
 function clearId(){if(selected){selected=null;const url=new URL(location.href);url.searchParams.delete('id');history.replaceState(null,'',url);}}
 $('filters').onsubmit=e=>e.preventDefault();
 $('filters').oninput=()=>{clearId();page=0;render();};
 $('reset').onclick=()=>{$('filters').reset();clearId();page=0;render();};
 $('prev').onclick=()=>{page--;render();};$('next').onclick=()=>{page++;render();};$('reload').onclick=read;
 read();
})();
