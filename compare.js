(async()=>{
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=n=>n==null||n===''?'—':new Intl.NumberFormat('tr-TR',{maximumFractionDigits:2}).format(n),money=n=>n==null?'—':new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n),area=n=>n==null?'—':number(n)+' m²';
const key=(f,p)=>[f,p].map(s=>String(s||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ')).join('|');
const status=s=>({Available:'Müsait',Reserved:'Rezerve',Booked:'Rezerve','On Hold':'Rezerve','Under Offer':'Rezerve',Locked:'Rezerve',Sold:'Satıldı',Check:'Müsait · teyit gerekli','Check Availability':'Müsait · teyit gerekli'}[s]||s||'—');
const yes=v=>({yes:'Var',no:'Yok'}[String(v).toLowerCase()]||v||'—');
const floor=r=>{const v=String(r.floor??'').trim();if(r.project.toLowerCase()==='cosmo i'&&r.unit==='I1')return 'Zemin + asma kat';return ({gf:'Zemin kat','g/f':'Zemin kat','0':'Zemin kat','ground floor':'Zemin kat',mezz:'Asma kat',mezzanine:'Asma kat','0/mezz':'Zemin + asma kat','g/f-mezzanine':'Zemin + asma kat','-1':'Bodrum kat','-1/0':'Bodrum + zemin kat'}[v.toLowerCase()]||v||'—')};
const rental=v=>String(v||'—').replace(/^0\.03$/,'%3').replace(/yrs?\b/gi,'yıl').replace(/(\d+(?:[.,]\d+)?)%/g,'%$1').replace(/\/year/gi,'/ yıl').replace(/complimentary property management/gi,'ücretsiz mülk yönetimi');
const projectPoint=(lat,lng,z)=>{const n=256*2**z;return [(lng+180)/360*n,(1-Math.asinh(Math.tan(Math.max(-85,Math.min(85,lat))*Math.PI/180))/Math.PI)/2*n]};
const km=(a,b)=>{const rad=x=>x*Math.PI/180,dlat=rad(b.lat-a.lat),dlng=rad(b.lng-a.lng),v=Math.sin(dlat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dlng/2)**2;return 6371*2*Math.atan2(Math.sqrt(v),Math.sqrt(1-v))};
function mapContext(r){const ath={lat:37.9755,lng:23.7348,label:'Atina merkez'},thess={lat:40.6264,lng:22.9484,label:'Beyaz Kule'};if(km(r,thess)<50)return [r,thess];if(km(r,ath)<65)return [r,ath,{lat:37.9429,lng:23.6465,label:'Pire Limanı'}];return [r]}
function mini(r){if(!Number.isFinite(r.lat)||!Number.isFinite(r.lng))return 'Konum bilgisi yok';const points=mapContext(r);let z=11,coords;for(;z>5;z--){coords=points.map(p=>projectPoint(p.lat,p.lng,z));if(Math.max(...coords.map(p=>p[0]))-Math.min(...coords.map(p=>p[0]))<190&&Math.max(...coords.map(p=>p[1]))-Math.min(...coords.map(p=>p[1]))<125)break}coords=points.map(p=>projectPoint(p.lat,p.lng,z));const left=(Math.min(...coords.map(p=>p[0]))+Math.max(...coords.map(p=>p[0])))/2-125,top=(Math.min(...coords.map(p=>p[1]))+Math.max(...coords.map(p=>p[1])))/2-90;const mapStyle=$('mapStyle')?.value||'satellite';let tiles='';for(let tx=Math.floor(left/256);tx<=Math.floor((left+250)/256);tx++)for(let ty=Math.floor(top/256);ty<=Math.floor((top+180)/256);ty++){const tile=mapStyle==='street'?`https://tile.openstreetmap.org/${z}/${tx}/${ty}.png`:`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}`;tiles+=`<img alt="" src="${tile}" style="left:${tx*256-left}px;top:${ty*256-top}px" onerror="this.parentElement.querySelector('.map-error').hidden=false">`;if(mapStyle==='hybrid')tiles+=`<img alt="" src="https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${z}/${ty}/${tx}" style="left:${tx*256-left}px;top:${ty*256-top}px" onerror="this.hidden=true">`;}const pins=coords.map((c,i)=>`<span class="context-pin ${i?'landmark':'home'}" style="left:${c[0]-left}px;top:${c[1]-top}px" title="${esc(points[i].label||r.project)}">${i?'●':'★'}${i?`<small>${esc(points[i].label)}</small>`:''}</span>`).join('');const center=points[1];return `<div class="mini-map" role="img" aria-label="${esc(r.project)} geniş çevre ve kıyı haritası">${tiles}${pins}<span class="attribution">${mapStyle==='street'?'© OpenStreetMap contributors':'© Esri, Vantor, Earthstar Geographics'}</span><div class="map-error" hidden>Harita görseli yüklenemedi.</div></div><div class="map-note">${r.locationApproximate?esc(r.precision)+"<br>":""}★ Gayrimenkul · geniş çevre görünümü${center?`<br>${esc(center.label)}: yaklaşık ${number(Math.round(km(r,center)*10)/10)} km (kuş uçuşu)`:''}</div>`}
// Original artwork supplied by the owner; CSS clips only the surrounding white margins.
const contactBlock=()=>`<div class="proposal-banner proposal-banner-bottom"><img src="./assets/proposal-banner-bottom.png" width="2048" height="512" alt="PrimeVisa Yunanistan Golden Visa — Telefon: +90 216 887 71 13 · Mail: info@primevisa.com.tr · Ofisler: Bebek / Ataşehir"></div>`;
const letterhead=()=>`<div class="letterhead proposal-banner proposal-banner-top"><img src="./assets/proposal-banner-top.png" width="2048" height="724" alt="PrimeVisa Residency & Citizenship Consultancy — Yunanistan Golden Visa"></div>`;
const offerDate=new Date().toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'});$('offerDate').textContent=offerDate;
$('printOffer').onclick=()=>{
 const pages=$('printPages').innerHTML;
 if(!pages.trim()){$('summary').textContent='Yazdırmak için önce en az bir ev seçin.';return}
 // Open synchronously from the click so Safari retains the user gesture.
 const preview=window.open('', '_blank');
 if(!preview){document.body.classList.add('print-preview');$('printPages').removeAttribute('aria-hidden');$('summary').textContent='Baskı görünümü hazır. Yazdır / PDF kaydet düğmesine tekrar basın.';$('printOffer').onclick=()=>window.print();return}
 const base=new URL('./',location.href).href;
 preview.document.open();
 preview.document.write(`<!doctype html><html lang="tr"><head><meta name="robots" content="noindex, nofollow, noimageindex, nosnippet"><meta name="referrer" content="no-referrer"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="${esc(base)}"><title>PrimeVisa Gayrimenkul Yatırım Teklifi</title><link rel="stylesheet" href="./print.css?v=20261118-purchase-costs"></head><body><nav class="print-toolbar"><strong>PrimeVisa · Teklif baskı önizlemesi</strong><span id="printStatus" role="status">Görseller hazırlanıyor…</span><button type="button" id="printNow" disabled>Yazdır / PDF kaydet</button></nav><main id="offerDocument">${pages}</main><script src="./print-layout.js?v=20261021-premium"><\/script><script src="./print.js?v=20261017-print2"><\/script></body></html>`);
 preview.document.close();
};
let selected=PVFavorites.ids();try{if(location.hash.startsWith('#ids=')){const a=JSON.parse(decodeURIComponent(location.hash.slice(5)));if(Array.isArray(a))selected=[...new Set(a.filter(x=>typeof x==='string'))]}}catch{}
try{const [{data,notice},projects]=await Promise.all([PVPortfolio.load(),PVPortfolio.images()]);data.records=(data.records||[]).filter(r=>!(r.price!=null&&String(r.price).trim()!==''&&Number.isFinite(Number(r.price))&&Number(r.price)<250000));const images=new Map(projects.map(p=>[key(p.firm,p.project),p]));
const groups=[['Temel özellikler',[['Proje Firması',r=>r.firm],['Bölge',r=>r.area],['Daire no',r=>r.unit],['Fiyat',r=>money(r.price)],['Yatak odası',r=>r.layoutLabel==='Stüdyo'?'Stüdyo':number(r.bedrooms)],['Banyo',r=>number(r.bathrooms)],['İç alan',r=>area(r.internal)],['Dış alan',r=>area(r.outdoor)],['Toplam alan',r=>area(r.total)],['Kat',floor]]],['Yatırım ve teslim',[['Satış Durumu',r=>r.firm==='Zafido'&&r.sourceStatus==='Not listed in current source'?'Kontrol Gerekli':status(r.status)],['Teslim tarihi',r=>r.delivery||'—'],['Otopark',r=>yes(r.parking)],['Depo',r=>yes(r.storage)],['Kaynak kira bilgisi',r=>rental(r.rental)]]]];
const oikosDates=[
 ['Sözleşme imzası','contractSigning'],['İnşaat başlangıcı','constructionStart'],
 ['Kira başlangıcı','rentalStart'],['Kira bitişi','rentalEnd']
].map(([label,key])=>[label,r=>r.firm!=='OIKOS'?'—':r[key]||'Belirtilmemiş']);
groups.push(['Tahmini Kira Getirisi',[['Hesaplama kaynağı',r=>PVRental.describeRecord(r).heading],['Aylık brüt kira',r=>PVRental.describeRecord(r).monthly],['Yıllık brüt kira',r=>PVRental.describeRecord(r).annual],['Yıllık brüt getiri oranı',r=>PVRental.describeRecord(r).rate],['Dönem toplamı',r=>PVRental.describeRecord(r).total],['Kira açıklaması',r=>PVRental.describeRecord(r).note]]]);


const propertyLine=(r,label='')=>{
 const value=v=>v===null||v===undefined||v===''||v==='—'?'-':v;
 const fields=[['Proje',r.project],['Daire',r.unit],['Fiyat',money(r.price)],['Kat',floor(r)],['Oda',r.rooms??r.roomCount],['Yatak',r.bedrooms],['Banyo',r.bathrooms],['İç m²',number(r.internal)],['Dış m²',number(r.outdoor)],['Toplam m²',number(r.total)]];
 return '<div class="property-line'+(label?' property-extreme':'')+'"><span>'+(label?'<b class="property-badge">'+esc(label)+'</b> ':'')+fields.map(([k,v])=>'<span class="property-field'+(k==='Fiyat'?' property-price':'')+'"><span class="property-key">'+esc(k)+':</span> <strong>'+esc(value(v))+'</strong></span>').join('<i class="property-divider" aria-hidden="true"> · </i>')+'</span></div>';
};
const alternativeRecords=()=>data.records.filter(r=>r.firm!=='Zafido'||r.sourceStatus!=='Not listed in current source');
const alternativeNote='<p class="alternatives-note">Fiyat uçları projenin Müsait grubuna göredir. Alternatifler aynı firma, proje ve mevcut adres/blok bilgisine göre eşleştirilir; blok bilgisi yoksa bina teyidi gerekir. -: kaynakta yok. Teyit bekleyen evler Müsait grubuna dahildir.</p>';
const alternativeSection=(r,list,offset=0,total=list.length)=>{
 if(!total)return '<section class="alternatives-section"><div class="alternatives-title"><b>'+esc(r.project)+' · '+esc(r.unit)+'</b></div><div class="alternatives-lines"><p class="alternatives-empty">Uygun alternatif yok</p></div></section>';
 const range=PVAlternatives.extremes(r,alternativeRecords());
 return '<section class="alternatives-section"><div class="alternatives-title"><b>'+esc(r.project)+' · '+esc(r.unit)+'</b><span>'+total+' alternatif · en fazla +10.000 €'+(offset?' · devamı':'')+'</span></div><div class="alternatives-lines">'+(!offset&&range.length?propertyLine(range[0],'En uygun Fiyat')+propertyLine(range[1],'En Yüksek Fiyat'):'')+(list.length?list.map(r=>propertyLine(r)).join(''):'<p class="alternatives-empty">Uygun alternatif yok.</p>')+'</div></section>';
};
function packAlternatives(rows){
 const pages=[];let current=[],used=0;
 for(const r of rows){const list=PVAlternatives.find(r,alternativeRecords());
  for(let j=0;j<Math.max(1,list.length);j+=20){const part={record:r,list:list.slice(j,j+20),offset:j,total:list.length};const cost=part.list.length+7;
   if(current.length&&used+cost>30){pages.push(current);current=[];used=0}
   current.push(part);used+=cost;
  }
 }
 if(current.length)pages.push(current);return pages;
}

function render(){$('documentLetterhead').innerHTML=letterhead();$('companyContact').innerHTML=contactBlock();const records=new Map(data.records.map(r=>[r.id,r])),rows=selected.map(id=>records.get(id)).filter(Boolean),missing=selected.length-rows.length;$('summary').textContent=`${rows.length} ev karşılaştırılıyor${missing?` · ${missing} ev artık portföyde bulunmuyor`:''}. ${rows.length>1?'Tüm evleri görmek için tabloyu yatay kaydırabilirsiniz.':''}${notice?' '+notice:''}`;if(!rows.length){$('printPages').innerHTML='';document.body.classList.remove('has-print-pages');$('printOffer').disabled=true;$('comparison').innerHTML='<div class="empty"><h2>Henüz karşılaştırılacak ev yok</h2><p>Haritadaki ev kartlarının yıldızına basarak favorilerinizi seçin.</p><a href="./index.html">Evleri keşfet</a></div>';return}
$('comparison').innerHTML=buildTable(rows)+'<div class="alternatives-heading">Aynı binadaki alternatifler</div><div class="alternatives-grid">'+rows.map(r=>alternativeSection(r,PVAlternatives.find(r,alternativeRecords()))).join('')+'</div><p class="alternatives-legend">Oda / yatak odası ayrı gösterilir · Alanlar m² · -: kaynakta yok · Müsait grubunda teyit bekleyenler dahildir.</p>';
const brandSrc=document.querySelector('.brand-art img')?.getAttribute('src')||'',client=$('clientName').value.trim(),alternativePages=packAlternatives(rows),totalPages=Math.ceil(rows.length/2)*2+alternativePages.length;
const offerRef='PV-GR-'+new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Istanbul'}).replaceAll('-','');
const screenHead=document.getElementById('documentLetterhead');if(screenHead)screenHead.innerHTML=letterhead(brandSrc);
const screenFoot=document.getElementById('companyContact');if(screenFoot)screenFoot.innerHTML=contactBlock();
const pageHeader=(part,index)=>`${letterhead(brandSrc)}<div class="proposal-heading"><div class="eyebrow">KİŞİYE ÖZEL GAYRİMENKUL SUNUMU</div><h1>${part}</h1><div class="proposal-meta"><div><span>HAZIRLANAN</span><strong>${esc(client||'Değerli yatırımcımız')}</strong></div><div><span>TARİH / REFERANS</span><strong>${offerDate} · ${offerRef}</strong></div><div><span>DOSYA</span><strong>${String(index).padStart(2,'0')} / ${String(totalPages).padStart(2,'0')}</strong></div></div></div>`;
const footer=(page)=>`<footer class="letter-footer"><p class="disclaimer">Bilgilendirme amaçlı portföy sunumudur. Fiyat ve müsaitlik teyide tabidir. Görseller projeyi temsil eder; konumlar yaklaşık, mesafeler kuş uçuşudur.${notice?' '+esc(notice):''}</p>${contactBlock()}<div class="folio"><span>PRIMEVISA · GAYRİMENKUL YATIRIM TEKLİFİ</span><span>${page} / ${totalPages}</span></div></footer>`;
let pages='',page=0;for(let i=0;i<rows.length;i+=2){const batch=rows.slice(i,i+2);for(const loc of [false,true]){page++;pages+=`<section class="print-page">${pageHeader(loc?'Konum & çevre':'Gayrimenkul yatırım teklifi',page)}<div class="proposal-body"><div class="section-intro"><b>${loc?'Bölge ve ulaşım perspektifi':'Seçili gayrimenkuller'}</b><span>${i+1}–${Math.min(i+2,rows.length)} / ${rows.length} gayrimenkul</span></div>${buildTable(batch,true,loc)}${loc?'<div class="consultation-note"><b>Bir sonraki adım</b><p>İlginizi çeken gayrimenkulün güncel müsaitliği, ödeme planı ve proje detayları için PrimeVisa ile iletişime geçebilirsiniz.</p></div>':''}</div>${footer(page)}</section>`;}}
for(const items of alternativePages){page++;pages+=`<section class="print-page">${pageHeader('Aynı binadaki alternatifler',page)}<div class="proposal-body">${items.map(item=>alternativeSection(item.record,item.list,item.offset,item.total)).join('')}${alternativeNote}</div>${footer(page)}</section>`;}
$('printPages').innerHTML=pages;document.body.classList.add('has-print-pages');$('printOffer').disabled=false;
}
// Keep the expense with its unit and sale price, even in differences-only mode.
const costCurrency=new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2});
function purchaseCostHeader(r){
 const {minRate,maxRate}=PVPurchaseCosts,estimate=PVPurchaseCosts.estimate(r);
 let prefix='',amount='—',detail='Satış bedeli belirtilmemiş';
 if(estimate){
  const support=estimate.support;
  if(support){
   prefix='<small>Ödeyeceğiniz gider</small> ';
   amount=costCurrency.format(support.payable);
   detail=esc(support.message)+'<br>Standart gider (%'+maxRate+'): <del>'+costCurrency.format(support.original)+'</del>';
  }else{
   amount=costCurrency.format(estimate.min)+' – '+costCurrency.format(estimate.max);
   detail='Satış bedeli üzerinden %'+minRate+' – %'+maxRate;
  }
 }
 return '<dl class="purchase-cost"><dt>Tahmini Satın Alma Masrafları</dt><dd>'+prefix+'<strong>'+amount+'</strong></dd><dd class="cost-detail">'+detail+'</dd></dl>';
}
function buildTable(rows,printMode=false,locationOnly=false){
const heads=rows.map(r=>{const p=PVPortfolio.unitImages(images.get(key(r.firm,r.project)),r.unit),url=p?.exterior||p?.interior||p?.secondary;return `<th scope="col">${!locationOnly?(url?`<img class="photo" src="${esc(url)}" alt="${esc(r.project)} proje görseli" onerror="this.hidden=true;this.nextElementSibling.textContent='Proje görseli yüklenemedi'">`:'<div class="photo photo-placeholder"><span>PrimeVisa</span><small>GAYRİMENKUL PORTFÖYÜ</small></div>') : ''}<p class="photo-label" ${locationOnly?'hidden':''}>${url?'Proje görseli':'Proje görseli mevcut değil'}</p><div class="firm">${esc(r.firm)}</div><h2 class="project">${esc(r.project)}</h2><div class="unit">${esc(r.unit)} · ${esc(r.area)}</div><div class="price">${money(r.price)}</div>${locationOnly?'':purchaseCostHeader(r)}<button class="remove" data-remove="${esc(r.id)}" aria-label="${esc(r.project+' '+r.unit)} karşılaştırmadan çıkar">× Listeden çıkar</button></th>`}).join('');
const sections=rows.some(r=>r.firm==='OIKOS')?[...groups,['OIKOS Proje Takvimi',oikosDates]]:groups;
const displaySections=rows.some(r=>r.firm==='Athenian Homes')?[...sections,['Konut detayları',[
 ['Konut tipi',r=>r.layoutLabel||r.unitType||'—'],['Balkon alanı',r=>area(r.balconyArea)],['Çatı terası',r=>area(r.rooftopArea)],['Proje otoparkı',r=>r.projectParking||'—']
 ]]]:sections;
let body='';if(!locationOnly)for(const [title,fields] of displaySections){const visible=fields.filter(([,f])=>!$('differences').checked||new Set(rows.map(r=>String(f(r)))).size>1);if(visible.length)body+=`<tr class="section"><th colspan="${rows.length+1}">${title}</th></tr>`+visible.map(([label,f])=>`<tr><th scope="row">${label}</th>${rows.map(r=>`<td>${esc(f(r))}</td>`).join('')}</tr>`).join('')}
if(!printMode||locationOnly)body+=`<tr class="section"><th colspan="${rows.length+1}">Konum</th></tr><tr><th scope="row">Harita</th>${rows.map(r=>`<td>${mini(r)}</td>`).join('')}</tr><tr><th scope="row">Adres</th>${rows.map(r=>`<td>${esc(r.address||'—')}${r.locationDetails?`<br><small>${esc(r.locationDetails)}</small>`:''}</td>`).join('')}</tr><tr><th scope="row">Proje belgeleri</th>${rows.map(r=>`<td>${/^https?:\/\//i.test(r.media||'')?`<a class="media" href="${esc(r.media)}" target="_blank" rel="noopener">${r.firm==='OIKOS'?'OIKOS Fiyat Listesi':r.firm==='Zafido'?'Kat planı (PDF) ↗':'Broşür / Medya ↗'}</a>`:'—'}</td>`).join('')}</tr>`;
return `<table style="min-width:${180+rows.length*290}px"><thead><tr><th scope="col">Özellikler</th>${heads}</tr></thead><tbody>${body}</tbody></table>`;}
$('comparison').onclick=e=>{const b=e.target.closest('[data-remove]');if(b){selected=selected.filter(id=>id!==b.dataset.remove);PVFavorites.remove(b.dataset.remove);history.replaceState(null,'','#ids='+encodeURIComponent(JSON.stringify(selected)));render()}};$('differences').onchange=render;if($('mapStyle'))$('mapStyle').onchange=render;$('clientName').oninput=render;window.addEventListener('beforeprint',()=>{render();window.PVFitOfferPages?.()});render();
}catch(e){$('summary').textContent='Portföy yüklenemedi. Lütfen sayfayı yenileyin.';}
})();
