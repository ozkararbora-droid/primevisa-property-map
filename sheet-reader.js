// The workbook is the sole inventory endpoint. Parse one consistent export per read.
// Only named tabs and known columns are projected. Never evaluate formulas or follow links.
(() => {
 'use strict';
 const sheet = 'https://docs.google.com/spreadsheets/d/1DU2OiGm86yy1-XLTquq-9s4lZpn2R1_9b5Z7z0tzIeY';
 const homes = {
   "Firma": "firm",
   "Proje": "project",
   "Daire": "unit",
   "Satış durumu": "status",
   "Fiyat (€)": "price",
   "Son kontrol (TR)": "lastCheckedAt",
   "Kaynak bağlantısı": "source",
   "Belge adı veya kaynak açıklaması": "sourceText",
   "Harita kartı": "card",
   "Stok kaydı": "register",
   "Bölge": "area",
   "Adres": "address",
   "Kat": "floor",
   "Oda düzeni": "layoutLabel",
   "Yatak odası": "bedrooms",
   "Banyo": "bathrooms",
   "Toplam (m²)": "total",
   "İç alan (m²)": "internal",
   "Dış alan (m²)": "outdoor",
   "Balkon (m²)": "balconyArea",
   "Çatı terası (m²)": "rooftopArea",
   "Konut tipi": "unitType",
   "Otopark": "parking",
   "Depo": "storage",
   "Projede otopark": "projectParking",
   "Isıtma": "heating",
   "Enerji sınıfı": "energyClass",
   "Teslim bilgisi": "delivery",
   "Teslim tarihi": "deliveryDate",
   "Kira koşulu": "rental",
   "Golden Visa": "gv",
   "Golden Visa notu": "visaNote",
   "Firmadaki durum": "sourceStatus",
   "Kaynak sekmesi": "sourceTab",
   "Belge tarihi": "sourceDocumentDate",
   "Firma listesinde mi?": "stockListed",
   "Stok dayanağı": "stockBasis",
   "Kaynak kontrol notu": "freshness",
   "Daire notu": "dataNote",
   "Belge notu": "sourceNote",
   "Önceki durum": "previousStatus",
   "Kaynak değişikliği (TR)": "sourceModifiedAt",
   "Broşür veya medya": "media",
   "Google Maps": "mapUrl",
   "Enlem": "lat",
   "Boylam": "lng",
   "Konum hassasiyeti": "precision",
   "Yaklaşık konum mu?": "locationApproximate",
   "Konum kaynağı": "locationSource",
   "Konum açıklaması": "locationDetails",
   "Şehir": "city",
   "Ülke": "country",
   "Sözleşme imzası": "contractSigning",
   "İnşaat başlangıcı": "constructionStart",
   "Kira başlangıcı": "rentalStart",
   "Kira bitişi": "rentalEnd",
   "Mülk yönetimi": "propertyManagement",
   "Kira kaynağı": "rentalSource",
   "Kalıcı kimlik": "id"
 };
 const pictures = {
   "Firma": "firm",
   "Proje": "project",
   "Daire": "unit",
   "Dış görünüm": "exterior",
   "İç mekân": "interior",
   "Ek görsel veya plan": "secondary",
   "Ek görsel adı": "secondaryLabel",
   "Görsel kaynağı": "source",
   "İç mekân kaynağı": "interiorSource",
   "Görsel türü": "sourceKind",
   "İç mekân türü": "interiorKind",
   "Gösterim sırası": "galleryOrder",
   "Görsel ayarı": "galleryFit"
 };
 const check = (ok, message) => { if (!ok) throw Error(message); };
 const text = v => String(v ?? '').trim();
 function number(v, name, low = 0, high = Infinity) {
  check(Number.isFinite(v) && low <= v && v <= high, name + ' geçersiz sayı');
  return v;
 }
 function link(v) {
  const url = new URL(v);
  check(['https:', 'http:'].includes(url.protocol) && !url.username && !url.password, 'Geçersiz bağlantı');
  return String(v);
 }
 // Google Sheets returns a standard ZIP with stored or raw-deflated OOXML entries.
 function archive(bytes) {
  const view = new DataView(bytes);
  const u16 = i => view.getUint16(i,true), u32 = i => view.getUint32(i,true);
  const decode = (offset,length) => new TextDecoder().decode(new Uint8Array(bytes,offset,length));
  let end = bytes.byteLength - 22;
  while (end >= Math.max(0,bytes.byteLength-65557) && u32(end) !== 0x06054b50) end--;
  check(end >= 0 && u32(end) === 0x06054b50, 'Google tablosu indirilemedi');
  let pos = u32(end+16), total = 0;
  const entries = new Map();
  for (let i=0; i<u16(end+10); i++) {
   check(u32(pos) === 0x02014b50, 'Çalışma kitabı bozuk');
   const length = u16(pos+28), name = decode(pos+46,length);
   const start = u32(pos+42), method = u16(pos+10), size = u32(pos+24);
   total += size;
   check(total < 128000000 && u32(start) === 0x04034b50, 'Çalışma kitabı geçersiz');
   entries.set(name, {method,size,offset:start+30+u16(start+26)+u16(start+28),length:u32(pos+20)});
   pos += 46 + length + u16(pos+30) + u16(pos+32);
  }
  return async name => {
   const f = entries.get(name);
   check(f && (f.method === 0 || f.method === 8), 'Eksik tablo bileşeni ' + name);
   const data = new Uint8Array(bytes,f.offset,f.length);
   const raw = f.method === 0 ? data : new Uint8Array(await new Response(
    new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
   ).arrayBuffer());
   check(raw.length === f.size, 'Eksik çalışma kitabı');
   const doc = new DOMParser().parseFromString(new TextDecoder().decode(raw),'application/xml');
   check(!doc.querySelector('parsererror'), 'Tablo çözülemedi');
   return doc;
  };
 }
 async function workbook(bytes) {
  const xml = archive(bytes);
  const [book,rels,strings] = await Promise.all(['xl/workbook.xml','xl/_rels/workbook.xml.rels','xl/sharedStrings.xml'].map(xml));
  const paths = new Map([...rels.querySelectorAll('Relationship')].map(node => {
   const path = node.getAttribute('Target');
   return [node.getAttribute('Id'),path.startsWith('/') ? path.slice(1) : 'xl/'+path];
  }));
  const names = new Map([...book.querySelectorAll('sheet')].map(s => [s.getAttribute('name'),paths.get(s.getAttribute('r:id'))]));
  const shared = [...strings.querySelectorAll('si')].map(s => s.textContent);
  async function tab(name) {
   const doc = await xml(names.get(name)), rows = new Map();
   for (const row of doc.querySelectorAll('sheetData > row')) {
    const index = Number(row.getAttribute('r')), line = Object.create(null);
    if (name === 'Source' && index !== 15) continue;
    for (const cell of row.children) {
     const ref = cell.getAttribute('r');
     if (!ref || !cell.firstElementChild) continue;
     const col = ref.replace(/\d+$/,'');
     if (name === 'Source' && !['A','B','E','F','G','H','I'].includes(col)) continue;
     if (name === 'Konutlar' && (col.length > 2 || col.length === 2 && col > 'BH')) continue;
     if (name === 'Firmalar' && !['B','I','J','K'].includes(col)) continue;
     const type = cell.getAttribute('t') || 'n';
     check(type !== 'e',name+' '+ref+' hücre hatası');
     const value = type === 'inlineStr' ? cell.textContent : cell.getElementsByTagName('v')[0]?.textContent;
     if (value == null || value === '') continue;
     const v = type === 's' ? shared[+value] : type === 'n' ? Number(value) : type === 'b' ? value === '1' : value;
     if (v !== '' && v != null) line[col] = v;
    }
    if (Object.keys(line).length) rows.set(index,line);
   }
   return rows;
  }
  return Promise.all(['Konutlar','Firmalar','Görseller','Koşullar','Satış geçmişi','Source'].map(tab));
 }
 function stockControlFrom(tab) {
  const row = tab.get(15);
  if (row?.A !== 'Harita kontrolü' || !/^https:\/\/script\.google\.com\/macros\/s\/AKfy[\w-]{32,160}\/exec$/.test(text(row.B))) return null;
  return {url:text(row.B),completed:row.E,read:row.F,changed:row.G,result:text(row.H),job:text(row.I)};
 }
 function salesHistoryFrom(tab) {
  const header = tab.get(1);
  check(header?.A === 'Kalıcı kimlik' && header.B === 'Firma' && header.C === 'Proje','Satış geçmişi başlıkları eksik');
  const sales = [];
  for (const [i,line] of tab) {
   if (i === 1 || !text(line.A)) continue;
   const id = text(line.A), firm = text(line.B), project = text(line.C);
   check(firm && project,'Satış geçmişi satır '+i+' eksik');
   sales.push({id,firm,project});
  }
  return sales;
 }
 function project(tab, schema) {
  const columns = Object.entries(tab.get(5) || {}).filter(([,name]) => Object.hasOwn(schema,name));
  check(columns.length === Object.keys(schema).length && new Set(columns.map(c=>c[1])).size === columns.length,'Eksik veya tekrarlanan sütun');
  const out = [];
  for (const [i,line] of tab) {
   if (i <= 5) continue;
   const row = {};
   for (const [col,name] of columns) {
    const key = schema[name];
    if (line[col] != null && key !== 'card' && key !== 'register') row[key] = line[col];
   }
   if (Object.keys(row).length) out.push(row);
  }
  return out;
 }
 function date(value, stamp=false) {
  if (value === 'undated') return value;
  if (typeof value === 'number') {
   const ms = Math.round((number(value,'Tarih',1,300000)-25569)*86400000);
   // Spreadsheet serials are Istanbul wall time. Date-only cells stay date-only.
   return stamp && ms%86400000 ? new Date(ms-10800000).toISOString() : new Date(ms).toISOString().slice(0,10);
  }
  const s = text(value).replace(/^(\d{2})\.(\d{2})\.(\d{4})$/,'$3-$2-$1');
  check(/^\d{4}-\d{2}-\d{2}/.test(s) && Number.isFinite(Date.parse(s)), 'Tarih geçersiz');
  return stamp && s.length>10 ? new Date(/[zZ]|[+-]\d\d:\d\d$/.test(s)?s:s+'+03:00').toISOString() : s.slice(0,10);
 }
 function location(r) {
  number(r.lat,'Enlem',-90,90); number(r.lng,'Boylam',-180,180);
 }
 function inventory(tab, labels) {
  const statuses = new Map(Object.entries(labels).map(([code,label])=>[label,code]));
  return project(tab,homes).map(r => {
   for (const k of ['firm','project','unit']) r[k] = text(r[k]);
   r.id = text(r.id) || [r.firm,r.project,r.unit].join('|');
   r.status = statuses.get(text(r.status)) || text(r.status);
   for (const k of ['bedrooms','bathrooms','total','internal','outdoor','balconyArea','rooftopArea','price']) {
    if (r[k] != null) number(r[k],r.id+' '+k);
   }
   r.price ??= null;
   if (r.lat == null && r.lng == null) Object.assign(r,{lat:null,lng:null,locationPending:true});
   else location(r);
   for (const k of ['stockListed','locationApproximate']) {
    if (r[k] == null) continue;
    if (r[k] === 'Evet' || r[k] === 'Hayır') r[k] = r[k] === 'Evet';
    check(typeof r[k] === 'boolean',r.id+' Evet veya Hayır girin');
   }
   for (const k of ['deliveryDate','lastCheckedAt','sourceDocumentDate','sourceModifiedAt']) {
    if (r[k] != null) r[k] = date(r[k],k.endsWith('At'));
   }
   if (!r.delivery && r.deliveryDate) r.delivery = r.deliveryDate.split('-').reverse().join('.');
   for (const k of ['delivery','contractSigning','constructionStart','rentalStart','rentalEnd']) {
    if (typeof r[k] === 'number') r[k] = date(r[k]).split('-').reverse().join('.');
   }
   for (const k of ['source','locationSource','mapUrl']) if (r[k]) link(r[k]);
   if (r.sourceText) {
    if (r.source) r.stockDocument = r.source;
    r.source = String(r.sourceText); delete r.sourceText;
   }
   for (const k of ['floor','rental','storage','parking','layoutLabel','address','area']) if (r[k] != null) r[k] = String(r[k]);
   return r;
  }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
 }
 function gallery(tab) {
  const projects = new Map();
  for (const item of project(tab,pictures)) {
   const firm=text(item.firm), projectName=text(item.project), unit=text(item.unit);
   check(firm && projectName,'Görseller sekmesinde proje eksik');
   const key=JSON.stringify([firm,projectName]);
   if (!projects.has(key)) projects.set(key,{firm,project:projectName,items:new Map()});
   const group=projects.get(key);
   check(!group.items.has(unit),'Tekrarlanan görsel kaydı');
   delete item.firm; delete item.project; delete item.unit;
   for (const k of ['exterior','interior','secondary','source','interiorSource']) if (item[k]) link(item[k]);
   if (item.galleryOrder) {
    item.galleryOrder = item.galleryOrder.split(',').map(text);
    check(item.galleryOrder.every(k=>['exterior','interior','secondary'].includes(k)),'Görsel sırası geçersiz');
   }
   group.items.set(unit,item);
  }
  return [...projects.values()].map(({firm,project,items})=>{
   const result = {firm,project,...items.get('')};
   items.delete('');
   if (items.size) result.unitImages=Object.fromEntries(items);
   return result;
  });
 }
 function settingsFrom(tab) {
  const statuses=Object.create(null), rentals=Object.create(null);
  for (let i=45;i<=53;i++) {
   const line=tab.get(i);
   check(line?.B && line?.C,'Satış kodu eksik');
   statuses[line.C]=line.B;
  }
  check(new Set(Object.values(statuses)).size===9,'Satış kodu tekrarlı');
  for (let i=6;i<=33;i++) {
   const r=tab.get(i);
   if (!r?.B) continue;
   check(!Object.hasOwn(rentals,r.B),'Kira koşulu tekrarlı');
   const rule={};
   if (r.C!=null) rule.rate=number(r.C,'Kira oranı',0,1);
   if (r.E!=null) rule.years=number(r.E,'Kira süresi');
   if (r.F!=null || r.G!=null) rule.monthlyRange=[number(r.F,'Kira'),number(r.G,'Kira',r.F)];
   if (r.D==='Harita varsayımı') rule.assumed=true;
   rentals[r.B]=rule;
  }
  const settings={statuses,rentals};
  ['defaultRent','costMin','costMax','support'].forEach((k,i)=>settings[k]=number(tab.get(35+i)?.C,k,0,1));
  check(settings.costMin<=settings.costMax,'Masraf aralığı geçersiz');
  settings.priceFloor=number(tab.get(39)?.C,'Fiyat sınırı');
  return settings;
 }
 async function read() {
  const response = await fetch(sheet+'/export?format=xlsx&v='+Date.now(),{
   cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(45000)
  });
  check(response.ok,'Ana tabloya ulaşılamadı');
  const bytes = await response.arrayBuffer();
  check(bytes.byteLength<=20000000,'Dosya çok büyük');
  const [units,companies,images,config,history,source] = await workbook(bytes);
  const settings = settingsFrom(config), records = inventory(units,settings.statuses);
  const firms = [...new Set(records.map(r=>r.firm))].sort();
  const firmColors=Object.create(null), firmSources=Object.create(null), pois=[];
  for (const [i,r] of companies) {
   if (i<=5 || !r.B) continue;
   if (r.B==='Toplam') break;
   if (r.J) (firmSources[r.B]??=[]).push({label:r.I || 'Firma bağlantısı',url:link(r.J)});
   if (r.K) {
    check(/^#[\da-f]{6}$/i.test(r.K),'Firma rengi geçersiz');
    firmColors[r.B]=r.K;
   }
  }
  check(config.get(58)?.B==='Haritadaki önemli noktalar','Konum başlığı eksik');
  for (const [i,r] of config) if (i>58 && r.B) {
   const point={name:r.B,lat:r.C,lng:r.D}; location(point); pois.push(point);
  }
  const result={schemaVersion:1,sourceSheet:sheet,unitCount:records.length,records,firms,
   firmSources,firmColors,pois,projectImages:gallery(images),settings,salesHistory:salesHistoryFrom(history)};
  const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(result)));
  result.revision = [...new Uint8Array(digest)].map(v=>v.toString(16).padStart(2,'0')).join('');
  // Read only the control row, never supplier URLs. Acknowledgements alone need no map reload.
  result.stockControl = stockControlFrom(source);
  result.generatedAt = new Date().toISOString();
  return result;
 }
 globalThis.PVSheet = Object.freeze({read,sheet});
})();
