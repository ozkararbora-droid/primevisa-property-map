window.PVMapReady=(async()=>{
const statusGroup=s=>['Available','Check','Check Availability'].includes(s)?'Available':s==='Sold'?'Sold':'Reserved';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])),euro=n=>n==null?'—':new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n),num=n=>n==null?'—':new Intl.NumberFormat('tr-TR',{maximumFractionDigits:1}).format(n),st=s=>PVPortfolio.statuses[s]||s||'—',norm=s=>String(s||'').trim().toLowerCase();
const archived=r=>r.stockListed===false;
const imageKey=(firm,project)=>`${norm(firm).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ')}|${norm(project).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ')}`;
let projectImageIndex=new Map();
const projectInfo=r=>PVPortfolio.unitImages(projectImageIndex.get(imageKey(r.firm,r.project)),r.unit);
const A={peristeri:'https://www.athenshotspots.gr/wp-content/uploads/2024/12/afierwma-peristeri.jpg',kallithea:'https://www.athenshotspots.gr/wp-content/uploads/2023/12/%CE%B1%CF%86%CE%B9%CE%AD%CF%81%CF%89%CE%BC%CE%B1-%CE%BA%CE%B1%CE%BB%CE%BB%CE%B9%CE%B8%CE%AD%CE%B1.jpg',piraeus:'https://www.methenitis.de/images/IMG_9318.jpg',neos:'https://i0.wp.com/byfoodandtravel.com/wp-content/uploads/2025/05/10000454927202686019932937561.jpg?resize=1000%2C750&ssl=1',chalandri:'https://advanceservice.gr/wp-content/uploads/2023/03/chalandri-1-drone.02_12_27_19.Still006-%CE%91%CE%BD%CF%84%CE%B9%CE%B3%CF%81%CE%B1%CF%86%CE%AE-2048x1152-1.jpg',thess:'https://news.gtp.gr/wp-content/uploads/2018/03/Thessaloniki_seafront_1.jpg',kythnos:'https://cactussuites.gr/images/2021/04/21/kithnos2.jpg',glyfada:'https://www.jet2holidays.com/-/media/destinations/poi/athens%20coast%20poi/glyfada.jpg?crop=1&h=768&hash=FA1C9171CFEC789D45BE7AEA2D772618&w=1536',neaionia:'https://photos.wikimapia.org/p/00/03/75/34/47_full.jpg',egaleo:'https://www.european-urban-initiative.eu/sites/default/files/styles/project_header/public/images-media/EUI01255_rocktheblock_egaleo.JPG.webp?itok=A0VvxBoQ',evia:'https://static.wixstatic.com/media/d78155_0e9bd159052b4dcb8b2cde3bc38c7571~mv2.jpeg/v1/fill/w_980%2Ch_607%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/d78155_0e9bd159052b4dcb8b2cde3bc38c7571~mv2.jpeg',athens:'https://images.unsplash.com/photo-1761701466231-0aedd3281d36?fm=jpg&ixlib=rb-4.1.0&q=70&w=1600'};
const areaPic=r=>{const s=norm(`${r.area} ${r.address} ${r.project}`);if(/paragon|gazi|kerameikos|exarcheia/.test(s))return A.athens;if(s.includes('thessaloniki'))return A.thess;if(s.includes('kythnos'))return A.kythnos;if(/glyfada|alimos|artemida|mati/.test(s))return A.glyfada;if(s.includes('chalandri'))return A.chalandri;if(s.includes('nea ionia'))return A.neaionia;if(s.includes('egaleo'))return A.egaleo;if(/evia|skroponeria/.test(s))return A.evia;if(/peristeri|ilion/.test(s))return A.peristeri;if(/kallithea|tavros/.test(s))return A.kallithea;if(/piraeus|pireas|moschato|rentis|nikaia/.test(s))return A.piraeus;if(s.includes('neos kosmos'))return A.neos;return A.athens};
const fallback="data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Crect width='800' height='450' fill='%23061a35'/%3E%3Ctext x='400' y='205' text-anchor='middle' font-family='Arial' font-size='72' font-weight='700' fill='white'%3EPrime%3Ctspan fill='%23f6c844'%3EVisa%3C/tspan%3E%3C/text%3E%3Ctext x='400' y='260' text-anchor='middle' font-family='Arial' font-size='26' fill='%23d7e4f2'%3EGolden Visa Property%3C/text%3E%3C/svg%3E";
const projectImageLabel=p=>({
'official-project-exterior-photo':'Proje dış görünümü',
'official-project-gallery':'Resmî proje görseli',
'official-project-collage':'Proje cephe kolajı',
'official-project-page':'Proje görseli',
'company-brochure-render':'Broşür proje renderı',
'official-project-image-unavailable':'Proje görseli'
}[p?.sourceKind]||'Proje görseli');
const imageOptions=(r,view='exterior')=>{
 const p=projectInfo(r),items=[],contain=p?.galleryFit==='contain';
 if(p?.exterior)items.push({url:p.exterior,label:projectImageLabel(p),slot:'exterior',contain:p.sourceKind==='official-project-collage' && contain});
 if(p?.interior)items.push({url:p.interior,label:p.interiorKind==='official-project-interior-render'?'Proje iç mekân renderı':'Örnek daire iç mekânı',slot:'interior',contain});
 if(p?.secondary)items.push({url:p.secondary,label:p.secondaryLabel||'Ek proje görseli',slot:'secondary',contain});
 if(view==='interior')items.sort((a,b)=>(a.slot==='interior'?-1:0)-(b.slot==='interior'?-1:0));
 if(view==='secondary')items.sort((a,b)=>(a.slot==='secondary'?-1:0)-(b.slot==='secondary'?-1:0));
 if(r.firm==='Athenian Homes'&&!items.length)return [{url:fallback,label:'Proje görseli bekleniyor',kind:'brand'}];
 return [...items,{url:areaPic(r),label:'Bölge görseli · son seçenek',kind:'region'},{url:fallback,label:'PrimeVisa',kind:'brand'}];
};
window.pvImageError=el=>{let options;try{options=JSON.parse(el.dataset.images)}catch{return}const next=Number(el.dataset.index||0)+1;if(next>=options.length){el.onerror=null;return}el.dataset.index=next;el.src=options[next].url;el.alt=options[next].label;el.style.objectFit=options[next].contain?'contain':'';const label=el.parentElement.querySelector('.image-label');if(label)label.textContent=options[next].label};
const img=(r,view='exterior')=>{const options=imageOptions(r,view);return `<span class="image-frame"><img src="${esc(options[0].url)}" alt="${esc(r.project)} · ${esc(options[0].label)}" data-images="${esc(JSON.stringify(options))}" data-index="0"${options[0].contain?' style="object-fit:contain"':''} loading="lazy" referrerpolicy="no-referrer" onerror="window.pvImageError(this)"><span class="image-label">${esc(options[0].label)}</span></span>`},link=(u,t,c='')=>/^https?:\/\//i.test(String(u||''))?`<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`:'';

try{
const [{data:D,notice},searchTools]=await Promise.all([PVPortfolio.load(),import('./search-suggest.js?v=20261211-santheos2').catch(error=>{console.warn('Arama önerileri yüklenemedi.',error);return null})]);
if(notice){const banner=$('portfolioNotice');banner.textContent=notice;banner.hidden=false;}
projectImageIndex=new Map(D.projectImages.map(p=>[imageKey(p.firm,p.project),p]));
// Keep every recorded home in the project total, regardless of map visibility or filters.
const salesKey=r=>JSON.stringify([norm(r.firm),norm(r.project)]);
const projectSales=new Map();
for(const home of D.records){
 const key=salesKey(home);
 if(!projectSales.has(key))projectSales.set(key,{listed:0,sold:0});
 const totals=projectSales.get(key);
 totals.listed++;
 if(home.status==='Sold')totals.sold++;
}
const salesSummary=r=>{
 const {listed,sold}=projectSales.get(salesKey(r));
 return `<div class="project-sales">
  <div class="project-sales-heading">Proje satışları <span>Stok kayıtlarına göre</span></div>
  <div class="project-sales-values"><span>Satışa çıkan <strong>${num(listed)}</strong></span><span>Satılan <strong>${num(sold)}</strong></span></div>
 </div>`;
};
const rows=D.records.filter(PVPortfolio.onMap),colors=D.firmColors||{},col=f=>colors[f]||'#546E7A';
const searchIndex=searchTools?.createIndex(rows,D.pois||[]);
let searchBox=null, searchPick=null, searchPin=null, searchTimer=0;
const searchFold=searchTools?.fold || norm;
const map=L.map('map',{minZoom:5,maxZoom:19,preferCanvas:true,zoomControl:false}).setView([37.9838,23.7275],11);
L.control.zoom({position:'bottomright'}).addTo(map);
const tileUrl='https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',tileOptions={maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'};
const soft=L.tileLayer(tileUrl,{...tileOptions,className:'map-tiles-soft'}),osm=L.tileLayer(tileUrl,tileOptions);
const satelliteUrl='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',satelliteOptions={maxZoom:19,attribution:'Tiles &copy; Esri — Esri, Vantor, Earthstar Geographics, GIS User Community'};
const satellite=L.tileLayer(satelliteUrl,satelliteOptions);
const referenceTiles=L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Labels &copy; Esri',pane:'overlayPane'});
const hybrid=L.layerGroup([L.tileLayer(satelliteUrl,satelliteOptions),referenceTiles]).addTo(map);
const layerControl=L.control.layers({'Uydu':satellite,'Uydu + yer adları':hybrid,'Sokak haritası':osm,'Sade harita':soft},null,{position:'bottomright',collapsed:true}).addTo(map);
import('./district-layer.js?v=20261203-search').then(module=>module.addDistricts(map,layerControl,referenceTiles,(geometries,arcs)=>{
  if(!searchIndex)return;
  searchIndex.addMunicipalities(geometries,arcs);
  searchBox?.refresh();
  if($('q').value.trim()){
   const activeId=selectedId;
   update();
   const active=activeId&&shown.find(row=>row.id===activeId);
   if(active)showDetail(active,marks.get(activeId));
  }
})).catch(error=>console.warn('İlçe katmanı yüklenemedi.',error));
const layerBox=layerControl.getContainer(),layerToggle=layerBox.querySelector('.leaflet-control-layers-toggle');
layerToggle.title='Harita katmanları';layerToggle.setAttribute('aria-label','Harita katmanlarını aç');
const layerClose=document.createElement('button');layerClose.type='button';layerClose.className='layer-close';layerClose.textContent='Küçült ×';layerClose.setAttribute('aria-label','Harita katmanlarını küçült');
layerBox.querySelector('.leaflet-control-layers-list').prepend(layerClose);
layerClose.addEventListener('click',()=>{layerControl.collapse();layerToggle.focus()});
layerBox.addEventListener('keydown',e=>{if(e.key==='Escape'){layerControl.collapse();layerToggle.focus()}});
map.on('baselayerchange',()=>layerControl.collapse());
const favoriteLogo=`<img src="${esc((document.querySelector('.logo img').dataset.pinSrc||document.querySelector('.logo img').src))}" alt="PrimeVisa">`;
const cl=L.markerClusterGroup({pvSortByPrice:true,iconCreateFunction:cluster=>{const count=cluster.getChildCount(),hasFavorite=cluster.getAllChildMarkers().some(m=>PVFavorites.ids().includes(m.options.pvId));return L.divIcon({html:hasFavorite?`<div class="favorite-cluster-logo">${favoriteLogo}<span class="favorite-cluster-count">${count}</span></div>`:`<div><span>${count}</span></div>`,className:`marker-cluster marker-cluster-${count<10?'small':count<100?'medium':'large'}${hasFavorite?' favorite-cluster':''}`,iconSize:[40,40]})},showCoverageOnHover:false,spiderfyOnMaxZoom:true,maxClusterRadius:45}).addTo(map),pois=L.layerGroup().addTo(map);(D.pois||[]).forEach(p=>L.marker([p.lat,p.lng],{pvPoiName:p.name,icon:L.divIcon({className:'',html:'<div class="poi" aria-hidden="true">★</div>',iconSize:[27,27],iconAnchor:[13,13]}),zIndexOffset:-1000}).bindTooltip(esc(p.name)).addTo(pois));let pOn=1,bounds=null,shown=[],marks=new Map(),sup=0;
let poiGuide;
import('./poi-guide.js?v=20261203-landmarks').then(({installPlaceGuide})=>{poiGuide=installPlaceGuide({map,layer:pois,beforePin:()=>closeDetail(),mayPreview:()=>!selectedId})}).catch(error=>console.warn('Önemli nokta kartları yüklenemedi.',error));
const ss=['Available','Reserved','Sold'];$('status').innerHTML='<option value="">Hepsi</option>'+ss.map(x=>`<option value="${esc(x)}">${esc(st(x))}</option>`).join('');$('status').value='Available';const fs=[...new Set(rows.map(r=>r.firm).filter(Boolean))].sort();$('firm').innerHTML='<option value="">Tüm Firmalar</option>'+fs.map(x=>`<option>${esc(x)}</option>`).join('');
const icon=(f,id)=>PVFavorites.ids().includes(id)?L.divIcon({className:'favorite-marker',html:`<div class="favorite-pin" aria-label="PrimeVisa favori ev">${favoriteLogo}</div>`,iconSize:[38,44],iconAnchor:[19,43],popupAnchor:[0,-39]}):L.divIcon({className:'',html:`<div class="pin" style="background:${col(f)}"><i></i></div>`,iconSize:[24,24],iconAnchor:[12,24],popupAnchor:[0,-21]});
const tip=r=>`<div class="hover"><div class="hi">${img(r)}<span class="hf" style="background:${col(r.firm)}">${esc(r.firm)}</span></div><div class="hb"><div class="hp">${euro(r.price)}</div><div class="hn">${esc(r.project)} · ${esc(r.unit)}</div><div class="hm">${esc(r.area)} · ${num(r.total)} m²${r.layoutLabel?' · '+esc(r.layoutLabel):r.bedrooms!=null?` · ${r.bedrooms} oda`:''}</div>${salesSummary(r)}</div></div>`;
const floorLabel=value=>{const v=String(value??'').trim(),n=norm(v);if(!v||v==='-')return '';if(/^(0|gf|g\/f|ground floor)$/.test(n))return 'Zemin kat';if(/^(mezz|mezzanine)$/.test(n))return 'Asma kat';if(n==='0/mezz'||n==='g/f-mezzanine')return 'Zemin + asma kat';if(n==='-1')return 'Bodrum kat';if(n==='-1/0')return 'Bodrum + zemin kat';return 'Kat '+v};
const displayFloor=r=>norm(r.project)==='cosmo i'&&r.unit==='I1'&&String(r.floor)==='0'?'Zemin + asma kat':floorLabel(r.floor);
const rentalLabel=value=>{let v=String(value??'').trim();if(!v)return '—';if(v==='0.03')return '%3';return v.replace(/yrs?\b/gi,'yıl').replace(/(\d+(?:[.,]\d+)?)%/g,'%$1').replace(/\/year/gi,'/ yıl').replace(/complimentary property management/gi,'ücretsiz mülk yönetimi')};
const rentMoney=value=>value==null?'—':new Intl.NumberFormat('tr-TR',{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2}).format(value);
const rentalSummary=r=>{
 const rent=PVRental.describeRecord(r);
 return `<section class="rental-summary" aria-label="Hesaplanan kira gelirleri"><div class="rental-heading">Tahmini Kira Getirisi <span>${esc(rent.heading)}</span></div><div class="rental-values"><div><span>Aylık brüt</span><strong>${esc(rent.monthly)}</strong></div><div><span>Yıllık brüt</span><strong>${esc(rent.annual)}</strong></div><div><span>${esc(rent.totalLabel)}</span><strong>${esc(rent.total)}</strong></div></div><small>${esc(rent.note)}</small></section>`;
};
const expenseSummary=r=>{
 const {minRate,maxRate}=PVPurchaseCosts,estimate=PVPurchaseCosts.estimate(r),bonus=estimate?.support;
 if(bonus)return `<section class="expense-summary bonus-expense" aria-label="Satın alma masraf desteği"><div class="expense-heading">Tahmini Satın Alma Masrafları <span class="bonus-badge">MASRAF DESTEĞİ</span></div><p class="bonus-message">${esc(bonus.message)}</p><div class="bonus-prices"><div><span>Standart gider · %${maxRate}</span><del>${rentMoney(bonus.original)}</del></div><div><span>Ödeyeceğiniz gider · standart gider × %${bonus.buyerShare}</span><strong>${rentMoney(bonus.payable)}</strong></div></div><p>Alım satım vergisi - Tapu Harcı - Noter Ücreti - Avukatlık Ücreti - Golden Visa Başvuru Ücreti - Oturum Kartı - Sağlık Sigortası - Tercüme ve Kurye</p></section>`;
 return `<section class="expense-summary" aria-label="Tahmini alım ve başvuru giderleri"><div class="expense-heading">Tahmini Satın Alma Masrafları <span>%${minRate} – %${maxRate}</span></div><strong class="expense-range">${estimate?rentMoney(estimate.min)+' – '+rentMoney(estimate.max):'Satış bedeli belirtilmemiş'}</strong><p>Alım satım vergisi - Tapu Harcı - Noter Ücreti - Avukatlık Ücreti - Golden Visa Başvuru Ücreti - Oturum Kartı - Sağlık Sigortası - Tercüme ve Kurye</p><small>Tüm kalemler için toplam tahmini aralıktır; kesin ücret teklifi değildir.</small></section>`;
};
const sourceInfo=(r)=>{
 const register=new URL('./stok.html',document.baseURI);
 register.searchParams.set('id',r.id);
 const entries=[link(register.href,'Merkezi stok kaydı')];
 if(D.sourceSheet)entries.push(link(D.sourceSheet,'Google E-Tablolar · Ana stok'));
 if(r.stockDocument)entries.push(link(new URL(r.stockDocument,document.baseURI).href,'Firma fiyat listesi'));
 const source=String(r.source||'').trim();
 if(source)entries.push(/^https?:\/\//i.test(source)?link(source,'Firma belgesi'):esc(source));
 const firmSources=D.firmSources?.[r.firm];
 if(Array.isArray(firmSources)){
  for(const item of firmSources){
   if(item?.label&&item.url!==source)entries.push(link(item.url,esc(item.label)));
  }
 }
 const gallery=projectInfo(r);
 if(gallery?.source && gallery.sourceKind==='official-project-collage'){
  entries.push(link(gallery.source,esc(r.project)+' · Resmî proje ve görseller'));
 }
 if(r.locationSource)entries.push(link(r.locationSource,'Konum belgesi'));
 if(r.visaSource)entries.push(link(r.visaSource,'Proje bilgisi'));
 if(r.firm==='Zafido'&&r.media)entries.push(link(r.media,'Proje ve kat planı (PDF)'));
 if(r.dataNote)entries.push(esc(r.dataNote));
 return '<details class="source-note"><summary>Kaynak bilgisi</summary>'+entries.filter(Boolean).map(entry=>'<div>'+entry+'</div>').join('')+'</details>';
};
const unitDetails=r=>{
 if(r.firm==='Santheos')return '<div class="pgrid">'+[['İç alan',r.internal],['Dış alan',r.outdoor]].filter(([,v])=>v!=null).map(([k,v])=>'<div><b>'+k+'</b>'+num(v)+' m²</div>').join('')+'</div>';
 if(r.firm!=='Athenian Homes'&&r.firm!=='Zafido')return '';
 const area=v=>v==null?'Belirtilmemiş':v.toLocaleString('tr-TR',{maximumFractionDigits:2})+' m²';
 const fields=[['İç alan',area(r.internal)],['Dış alan',area(r.outdoor)],['Banyo',r.bathrooms],['Depo',r.storage||'Belirtilmemiş']];
 if(r.heating)fields.push(['Isıtma',r.heating],['Enerji sınıfı',r.energyClass]);
 if(r.unitType)fields.push(['Konut tipi',r.layoutLabel||r.unitType]);
 if(r.balconyArea!=null)fields.push(['Balkon',area(r.balconyArea)],['Çatı terası',area(r.rooftopArea)]);
 return '<div class="pgrid">'+fields.map(([label,value])=>'<div><b>'+label+'</b>'+esc(value)+'</div>').join('')+'</div>'+(r.projectParking?'<div class="addr">'+esc(r.projectParking)+'</div>':'');
};
const oikosSchedule=r=>r.firm!=='OIKOS'?'':`<div class="pgrid" aria-label="OIKOS proje takvimi">
 <div><b>Sözleşme imzası</b>${esc(r.contractSigning||'Belirtilmemiş')}</div>
 <div><b>İnşaat başlangıcı</b>${esc(r.constructionStart||'Belirtilmemiş')}</div>
 <div><b>Kira başlangıcı</b>${esc(r.rentalStart||'Belirtilmemiş')}</div>
 <div><b>Kira bitişi</b>${esc(r.rentalEnd||'Belirtilmemiş')}</div>
 ${r.propertyManagement?`<div><b>Mülk yönetimi</b>${esc(r.propertyManagement)}</div>`:''}
 </div>`;
const deliveryBadge=r=>r.delivery?'<div class="delivery-badge'+(PVDelivery.isReady(r)?' ready':'')+'">'+(PVDelivery.isReady(r)?'Teslime Hazır':'Teslim: '+esc(r.delivery))+'</div>':'';
const gallerySwitch=r=>{
 const p=projectInfo(r);
 if(!p?.interior&&!p?.secondary)return '';
 const labels={exterior:p.sourceKind==='official-project-collage'?'Cephe kolajı':'Dış görünüm',interior:'İç mekân',secondary:p.galleryOrder?p.secondaryLabel||'Ek görsel':'Ek görsel'};
 const order=p.galleryOrder||['exterior','interior','secondary'];
 const buttons=order.filter(slot=>slot==='exterior'||(Object.hasOwn(labels,slot)&&p[slot]))
   .map(slot=>`<button type="button" data-view="${slot}" aria-pressed="${slot==='exterior'}">${esc(labels[slot])}</button>`).join('');
 return `<div class="gallery-switch" aria-label="Proje görselleri">${buttons}</div>`;
};
const pop=r=>`<div><div class="popHero"><div class="hero-image">${img(r)}</div><div class="pb"><span class="pp">${euro(r.price)}</span><span class="pf" style="background:${col(r.firm)}">${esc(r.firm)}</span></div></div>${gallerySwitch(r)}<div class="pbody"><div class="pt">${esc(r.project)} · ${esc(r.unit)}</div><div class="ps">${esc(r.area)}${displayFloor(r)?` · ${esc(displayFloor(r))}`:''}</div>${salesSummary(r)}<div class="pgrid"><div><b>Toplam alan</b>${num(r.total)} m²</div><div><b>Oda</b>${r.layoutLabel?esc(r.layoutLabel):r.bedrooms==null?'—':esc(r.bedrooms)}</div><div><b>Satış Durumu</b>${esc(archived(r)?'Güncel listede yok · '+st(r.status):r.firm==='Santheos'&&r.status==='Check Availability'?'Santheos listesinde · teyit gerekli':st(r.status))}</div><div><b>${r.firm==='OIKOS'?'Tahmini teslim':'Teslim'}</b>${esc(r.delivery||'—')}</div><div><b>Otopark</b>${esc(r.parking||'—')}</div><div><b>Kaynak kira bilgisi</b>${esc(rentalLabel(r.rental))}</div></div>${unitDetails(r)}${oikosSchedule(r)}${rentalSummary(r)}${expenseSummary(r)}${r.visaNote?`<div class="addr"><b>Golden Visa</b><br>${esc(r.visaNote)}</div>`:''}<div class="addr">${esc(r.address)}${r.locationDetails?`<br><small>${esc(r.locationDetails)}</small>`:""}${r.locationApproximate?`<br><small>${esc(r.precision)}</small>`:""}${r.dataNote?`<br><small>${esc(r.dataNote)}</small>`:""}</div><div class="plinks">${r.firm==='OIKOS'?'':link(r.media,r.firm==='Zafido'?'Kat planı (PDF)':'Broşür / Medya','main')}${link(r.mapUrl||`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.address)}`,'Google Maps')}${r.firm==='OIKOS'?'':link(projectInfo(r)?.source,'Görsel kaynağı','project-link')}</div>${sourceInfo(r)}${PVFavorites.button(r.id)}</div></div>`;
let selectedId=null,selectedMarker=null,returnFocus=null;
function closeDetail(restore=false){$('propertyDetail').hidden=true;document.querySelector('.map-wrap').classList.remove('detail-open');selectedMarker?.getElement()?.classList.remove('selected-marker');selectedId=null;selectedMarker=null;if(restore)returnFocus?.focus?.()}
function openUnit(row){
 const marker=marks.get(row.id);
 if(!marker)return;
 map.stop();
 map.setView(marker.getLatLng(),16,{animate:false});
 showDetail(row,marker);
}
function showDetail(r,m){poiGuide?.close();selectedMarker?.getElement()?.classList.remove('selected-marker');selectedId=r.id;selectedMarker=m;returnFocus=document.activeElement;$('propertyContent').innerHTML=pop(r);$('propertyContent').scrollTop=0;$('propertyContent').querySelectorAll('.gallery-switch button').forEach(button=>button.onclick=()=>{$('propertyContent').querySelector('.hero-image').innerHTML=img(r,button.dataset.view);$('propertyContent').querySelectorAll('.gallery-switch button').forEach(b=>b.setAttribute('aria-pressed',b===button))});const legendDetails=$('legend').querySelector('details');if(legendDetails)legendDetails.open=false;$('propertyDetail').hidden=false;document.querySelector('.map-wrap').classList.add('detail-open');if(m.isTooltipOpen())m.closeTooltip();m.getElement()?.classList.add('selected-marker');$('detailClose').focus({preventScroll:true})}
$('detailClose').onclick=()=>closeDetail(true);map.on('click',()=>closeDetail());
function renderLegend(){const chosen=$('firm').value;const firms=[...new Set(rows.map(r=>r.firm).filter(Boolean))];const items=(chosen?[chosen]:firms).map(f=>`<div class="li"><i class="dot" style="background:${col(f)}"></i>${esc(f)}</div>`).join('');const wasOpen=$('legend').querySelector('details')?.open;$('legend').innerHTML=chosen?`<div class="legend-selected">${items}</div>`:`<details ${wasOpen?'open':''}><summary>Firmalar <span>${firms.length}</span></summary><div class="lg">${items}</div></details>`;const details=$('legend').querySelector('details');if(details)details.ontoggle=()=>{if(details.open)closeDetail()}}
let bonusOnly=false,featuredOnly=false;
const featuredProject=r=>['shomes shg|elysium gardens','oikos|thermae view residences'].includes(imageKey(r.firm,r.project));
function syncFeatured(){
 const button=$('featuredBtn'),count=rows.filter(r=>featuredProject(r)&&r.stockListed!==false&&statusGroup(r.status)==='Available').length;
 button.setAttribute('aria-pressed',String(featuredOnly));
 button.title='Elysium Gardens · Atina / Pire ve Thermae View Residences · Selanik';
 $('featuredCount').textContent=count;
}
let bonusAvailable=rows.filter(r=>r.stockListed!==false&&PVBonus.available(r));
function syncBonus(){const button=$('bonusBtn');button.disabled=!bonusAvailable.length;button.classList.toggle('bonus-live',bonusAvailable.length>0);button.setAttribute('aria-pressed',String(bonusOnly));button.title=bonusAvailable.length?bonusAvailable.length+' müsait seçili konut · '+(bonusOnly?'Filtreyi kaldır':'Meridia, Meridia Grand ve Boulevard evlerini göster'):'Seçkide müsait konut bulunmuyor';$('bonusCount').hidden=!bonusAvailable.length;$('bonusCount').textContent=bonusAvailable.length;}

const val=i=>$(i).value.trim(),F=()=>({q:searchFold(val('q')),min:+val('minP')||null,max:+val('maxP')||null,status:val('status'),firm:val('firm'),minM:+val('minM')||null,maxM:+val('maxM')||null,b:val('beds'),d:val('delivery')}),ok=(r,f,forSuggestions=false)=>{if(bonusOnly&&(r.stockListed===false||!PVBonus.available(r)))return 0;if(featuredOnly&&!featuredProject(r))return 0;if(!forSuggestions&&f.q){
 if(searchPick){if(searchPick.kind!=='poi'&&!searchPick.ids.has(r.id))return 0;}
 else if(searchIndex?!searchIndex.matches(r,f.q):!norm(`${r.area} ${r.project} ${r.address} ${r.unit} ${r.firm}`).includes(f.q))return 0;
}if(f.min!=null&&(r.price==null||r.price<f.min))return 0;if(f.max!=null&&(r.price==null||r.price>f.max))return 0;if(f.status&&(archived(r)||statusGroup(r.status)!==f.status))return 0;if(f.firm&&r.firm!==f.firm)return 0;if(f.minM!=null&&(r.total==null||r.total<f.minM))return 0;if(f.maxM!=null&&(r.total==null||r.total>f.maxM))return 0;if(f.b==='5+'&&!(r.bedrooms>=5))return 0;if(f.b&&f.b!=='5+'&&Number(r.bedrooms)!==Number(f.b))return 0;if(f.d&&(!r.deliveryDate||r.deliveryDate>f.d))return 0;if(!forSuggestions&&bounds&&!bounds.contains([r.lat,r.lng]))return 0;return 1};
function cards(a){if(!a.length){$('cards').innerHTML='<div class="empty">Sonuç bulunamadı.</div>';return}const cap=['Santheos','Zafido'].includes($('firm').value)?a.length:80;$('cards').innerHTML=a.slice(0,cap).map(r=>`<div class="card" tabindex="0" aria-label="Ev detaylarını göster" data-id="${esc(r.id)}"><div class="thumb">${img(r)}</div><div class="card-body"><div class="card-top"><div class="price">${euro(r.price)}</div><span class="pill" style="background:${col(r.firm)}">${esc(r.firm)}</span></div><div class="name">${esc(r.project)} · ${esc(r.unit)}</div><div class="meta">${esc(r.area)} · ${num(r.total)} m²${r.layoutLabel?' · '+esc(r.layoutLabel):r.bedrooms!=null?` · ${r.bedrooms} oda`:''}</div>${(r.firm==='Santheos'||r.firm==='Zafido'&&!$('status').value)?'<span class="delivery-badge'+(!archived(r)&&statusGroup(r.status)==='Available'?' ready':'')+'">'+esc(archived(r)?'Güncel listede yok · '+st(r.status):r.firm==='Santheos'&&r.status==='Check Availability'?'Santheos listesinde · teyit gerekli':st(r.status))+'</span> ':''}${deliveryBadge(r)}</div>${rentalSummary(r)}${expenseSummary(r)}${PVFavorites.button(r.id)}${sourceInfo(r,{portfolioCard:true})}</div>`).join('')+(a.length>cap?`<div class="empty">İlk ${cap} sonuç gösteriliyor.</div>`:'');document.querySelectorAll('.card').forEach(e=>{e.onkeydown=event=>{if(event.target.closest('[data-favorite], .source-note'))return;if(event.key==='Enter'||event.key===' '){event.preventDefault();e.click()}};e.onclick=event=>{if(event.target.closest('[data-favorite], .source-note'))return;const r=shown.find(row=>row.id===e.dataset.id);if(r){openUnit(r);if(window.innerWidth<=820){$('side').classList.remove('open');$('filterBtn').setAttribute('aria-expanded','false')}}}})}
window.addEventListener('pv:favorites',()=>{marks.forEach((m,id)=>{const r=rows.find(r=>r.id===id);if(r){m.setIcon(icon(r.firm,id));if(id===selectedId)m.getElement()?.classList.add('selected-marker')}});cl.refreshClusters()});
function update(){poiGuide?.close();syncBonus();syncFeatured();syncBudgetPreset();closeDetail();const filters=F();shown=rows.filter(r=>ok(r,filters)).sort((a,b)=>(Number.isFinite(a.price)?a.price:Infinity)-(Number.isFinite(b.price)?b.price:Infinity)||String(a.project||'').localeCompare(String(b.project||''),'tr')||String(a.unit||'').localeCompare(String(b.unit||''),'tr',{numeric:true}));cl.clearLayers();marks.clear();shown.forEach(r=>{const m=L.marker([r.lat,r.lng],{icon:icon(r.firm,r.id),pvId:r.id,pvPrice:r.price,title:r.project+' · '+r.unit}).bindTooltip(tip(r),{className:'pvtip',direction:'top',offset:[0,-20],sticky:true,opacity:1}).on('click',()=>showDetail(r,m));cl.addLayer(m);marks.set(r.id,m)});cards(shown);renderLegend();syncSearchPin();const advanced=['minM','maxM','beds','delivery'].filter(id=>$(id).value!=='').length;$('advancedCount').textContent=advanced?`(${advanced})`:'';$('cnt').textContent=`${shown.length.toLocaleString('tr-TR')} Konut · ${new Set(shown.map(r=>r.firm+'|'+r.project)).size} Proje`;$('vc').textContent=`${shown.length} sonuç`;const dt=D.generatedAt?new Date(D.generatedAt).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'—';$('sum').textContent=`Toplam Portföy: ${rows.length.toLocaleString('tr-TR')} Konut · ${new Set(rows.map(r=>r.firm+'|'+r.project)).size} Proje`;$('sum').title=`${new Set(rows.map(r=>r.firm)).size} firma · Ana tablodan okundu · ${dt}`}
const budgetRanges={'250':[250000,250000],'250-270':[250000,270001],'270-300':[270000,300001],'300+':[300000,null]};
function syncBudgetPreset(){
 const min=$('minP').value,max=$('maxP').value;
 document.querySelectorAll('[data-budget-mode]').forEach(button=>{
  const range=budgetRanges[button.dataset.budgetMode];
  button.setAttribute('aria-pressed',String(min!==''&&Number(min)===range[0]&&(range[1]===null?max==='':max!==''&&Number(max)===range[1])));
 });
}
document.querySelectorAll('[data-budget-mode]').forEach(button=>button.addEventListener('click',()=>{
 const range=budgetRanges[button.dataset.budgetMode],active=button.getAttribute('aria-pressed')==='true';
 $('minP').value=active?'':range[0];$('maxP').value=active?'':range[1]??'';
 update();fit();
}));
function fit(){
 if(!shown.length)return;
 sup=1;
 // Keep the northern pins clear of the mobile search bar and tools.
 const size=map.getSize();
 const padding=window.innerWidth<=820?{paddingTopLeft:[14,Math.min(122,size.y*.3)],paddingBottomRight:[18,40]}:{};
 map.fitBounds(L.latLngBounds(shown.map(r=>[r.lat,r.lng])).pad(.08),{maxZoom:14,...padding});
 setTimeout(()=>sup=0,350);
}
function reset(){clearSearch();bonusOnly=false;featuredOnly=false;['minP','maxP','minM','maxM','delivery'].forEach(i=>$(i).value='');$('status').value='Available';$('firm').value='';$('beds').value='';$('advancedFilters').open=false;bounds=null;$('chip').style.display='none';update();sup=1;map.setView([37.9838,23.7275],11);setTimeout(()=>sup=0,300)}
$('featuredBtn').onclick=()=>{
 if(featuredOnly){reset();return}
 clearSearch();
 ['minP','maxP','minM','maxM','delivery'].forEach(i=>$(i).value='');
 $('status').value='Available';$('firm').value='';$('beds').value='';
 bounds=null;$('chip').style.display='none';$('advancedFilters').open=false;
 bonusOnly=false;featuredOnly=true;update();
 if(window.innerWidth<=820){$('side').classList.add('open');$('filterBtn').setAttribute('aria-expanded','true')}
 else{document.querySelector('.workspace').classList.remove('side-hidden');$('filterBtn').setAttribute('aria-expanded','true')}
 map.invalidateSize({pan:false});fit();
};
$('bonusBtn').onclick=()=>{
 if(!bonusAvailable.length)return;
 if(bonusOnly){reset();return}
 clearSearch();
 ['minP','maxP','minM','maxM','delivery'].forEach(i=>$(i).value='');
 $('status').value='Available';$('firm').value='OIKOS';$('beds').value='';
 bounds=null;$('chip').style.display='none';
 $('advancedFilters').open=false;featuredOnly=false;bonusOnly=true;update();fit();
};
$('apply').onclick=()=>{$('advancedFilters').open=false;update();fit()};$('reset').onclick=reset;$('fit').onclick=fit;$('ath').onclick=()=>{bounds=null;$('chip').style.display='none';update();sup=1;map.setView([37.9838,23.7275],11);setTimeout(()=>sup=0,300)};$('gr').onclick=()=>{bounds=null;$('chip').style.display='none';update();sup=1;map.fitBounds([[34.5,19.2],[41.9,29.8]]);setTimeout(()=>sup=0,350)};$('areaBtn').onclick=()=>{bounds=map.getBounds();$('chip').style.display='block';$('areaBtn').classList.remove('dirty');update()};$('clear').onclick=()=>{bounds=null;$('chip').style.display='none';update()};$('poiBtn').onclick=()=>{pOn=!pOn;pOn?pois.addTo(map):map.removeLayer(pois);$('poiBtn').setAttribute('aria-pressed',!!pOn)};const wrap=document.querySelector('.map-wrap'),workspace=document.querySelector('.workspace');
const resizeMap=()=>requestAnimationFrame(()=>map.invalidateSize({pan:false}));
if(window.ResizeObserver)new ResizeObserver(resizeMap).observe(wrap);
$('filterBtn').onclick=()=>{if(window.innerWidth<=820){$('side').classList.toggle('open');$('filterBtn').setAttribute('aria-expanded',$('side').classList.contains('open'))}else{workspace.classList.toggle('side-hidden');$('filterBtn').setAttribute('aria-expanded',!workspace.classList.contains('side-hidden'))}resizeMap()};
const fullState=active=>{wrap.classList.toggle('is-fullscreen',active);$('full').textContent=active?'⛶ Çıkış':'⛶ Tam Ekran';resizeMap()};
$('full').onclick=async()=>{try{if(wrap.classList.contains('is-fullscreen')){const exit=document.exitFullscreen||document.webkitExitFullscreen;if((document.fullscreenElement||document.webkitFullscreenElement)&&exit)await exit.call(document);fullState(false)}else{fullState(true);const enter=wrap.requestFullscreen||wrap.webkitRequestFullscreen;if(enter)await enter.call(wrap)}}catch{resizeMap()}};
for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,()=>fullState(!!(document.fullscreenElement||document.webkitFullscreenElement)));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(poiGuide?.close(true))return;if(!$('propertyDetail').hidden){closeDetail(true);return}if(!document.fullscreenElement&&!document.webkitFullscreenElement)fullState(false)}});
function removeSearchPin(){if(searchPin){searchPin.remove();searchPin=null;}}
function syncSearchPin(){
 if(!searchPick || shown.length || searchPick.kind==='poi'){removeSearchPin();return;}
 if(searchPin)return;
 const b=searchPick.mapBox || searchPick.box;
 const center=searchPick.center || (b && [(b[0]+b[2])/2,(b[1]+b[3])/2]);
 if(center)searchPin=L.circleMarker(center,{radius:5,color:'#163e62',weight:2,fillColor:'#fff',fillOpacity:1,interactive:false})
   .bindTooltip(esc(searchPick.label),{permanent:true,direction:'top',offset:[0,-5],className:'pv-search-place-label'}).addTo(map);
}
function clearSearch(){
 clearTimeout(searchTimer);searchBox?.close();removeSearchPin();searchPick=null;
 $('q').value=$('mq').value='';
}
function typeSearch(value){
 clearTimeout(searchTimer);removeSearchPin();searchPick=null;$('q').value=$('mq').value=value;
 searchTimer=setTimeout(update,100);
}
function chooseSearch(entry){
 clearTimeout(searchTimer);removeSearchPin();searchPick=entry;
 $('q').value=$('mq').value=entry.label;
 // A new destination replaces the previous viewport search; budget and sale filters still apply.
 bounds=null;$('chip').style.display='none';$('areaBtn').classList.remove('dirty');
 update();
 if(entry.kind==='poi'){
   if(!pOn){pOn=1;pois.addTo(map);$('poiBtn').setAttribute('aria-pressed','true');}
   map.setView(entry.center,15,{animate:false});
   const marker=pois.getLayers().find(m=>m.options.pvPoiName===entry.poiName);
   if(marker){if(poiGuide)marker.fire('click');else marker.openTooltip();}
 } else {
   const b=entry.mapBox || entry.box;
   const extent=shown.length?L.latLngBounds(shown.map(r=>[r.lat,r.lng]))
     :b?L.latLngBounds([b[0],b[1]],[b[2],b[3]]):null;
   if(extent?.isValid())map.fitBounds(extent.pad(.10),{maxZoom:entry.kind==='city'?13:entry.kind==='project'||entry.kind==='address'?15:14,animate:false});
   else if(entry.center)map.setView(entry.center,12,{animate:false});
 }
 $('areaBtn').classList.remove('dirty');
}
if(searchIndex){
 searchBox=searchTools.bindSuggestions([$('q'),$('mq')],{
   suggest(value){const f=F();const eligible=new Set(rows.filter(r=>ok(r,f,true)).map(r=>r.id));return searchIndex.suggest(value,eligible);},
   onType:typeSearch,onChoose:chooseSearch,onSubmit(){clearTimeout(searchTimer);update();fit();}
 });
}else{
 [$('q'),$('mq')].forEach(input=>input.addEventListener('input',()=>typeSearch(input.value)));
}
document.querySelectorAll('.filters input:not(#q),.filters select').forEach(e=>e.addEventListener('change',update));map.on('moveend',()=>{if(!sup)$('areaBtn').classList.add('dirty')});
const params=new URLSearchParams(location.search);
const initialFirm=fs.find(f=>f===params.get('firm'));
if(initialFirm){
 $('firm').value=initialFirm;
 if(params.get('status')==='all')$('status').value='';
}
const initialQuery=(params.get('q')||'').trim();
if(initialQuery)$('q').value=$('mq').value=initialQuery;
const filterIds=['firm','status','q','minP','maxP','minM','maxM','beds','delivery'];
const saved=history.state?.pvRefresh;
if(saved){
 for(const id of filterIds)if(typeof saved.filters?.[id]==='string')$(id).value=saved.filters[id];
 $('mq').value=$('q').value;
 bonusOnly=!!saved.bonusOnly;featuredOnly=!!saved.featuredOnly;
 if(saved.bounds){bounds=L.latLngBounds(saved.bounds);$('chip').style.display='block';}
 history.replaceState({...history.state,pvRefresh:null},'');
}
update();
if(saved?.center)map.setView(saved.center,saved.zoom,{animate:false});
else if(initialFirm||initialQuery)fit();
const openId=saved?.selected||params.get('id');
const openRow=openId&&shown.find(r=>r.id===openId);
if(openRow)openUnit(openRow);
$('loading')?.remove();setTimeout(()=>map.invalidateSize(),100);
return {revision:D.revision,unitCount:D.unitCount,notice,reload(latest){
 const c=map.getCenter();
 const filters=Object.fromEntries(filterIds.map(id=>[id,$(id).value]));
 const box=bounds&&[[bounds.getSouth(),bounds.getWest()],[bounds.getNorth(),bounds.getEast()]];
 const state={...history.state,pvRefresh:{filters,center:[c.lat,c.lng],zoom:map.getZoom(),bounds:box,bonusOnly,featuredOnly,selected:selectedId}};
 try{history.replaceState({...state,pvRead:latest},'');}
 catch{history.replaceState(state,'');}
 location.reload();
}};
}catch(e){
 console.error(e);const loading=$('loading');
 if(loading){loading.textContent='Portföy açılamadı. Üstteki “Portföyü yeniden yükle” düğmesiyle tekrar deneyin.';loading.setAttribute('role','alert');}
 return null;
}})();

