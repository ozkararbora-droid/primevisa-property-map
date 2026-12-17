/* Use the same availability rule for map pins, alternatives and price ranges. */
import { matchesStatus } from './project-sales.js?v=20261217-confirmed';

const norm=v=>String(v??'').normalize('NFKC').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g,' ');
const building=r=>r.buildingId??r.building??r.block??'';
const sameProject=(a,b)=>Boolean(norm(a.firm)&&norm(a.project))&&
  norm(a.firm)===norm(b.firm)&&norm(a.project)===norm(b.project);
const priced=r=>matchesStatus(r,'Available')&&Number.isFinite(r.price);
const byPrice=(a,b)=>a.price-b.price||String(a.unit??'').localeCompare(String(b.unit??''),'tr',{numeric:true});

export function sameBuilding(a,b) {
  if(!sameProject(a,b)||norm(building(a))!==norm(building(b)))return false;
  if(norm(a.address)&&norm(b.address)&&norm(a.address)!==norm(b.address))return false;
  return true;
}

export function find(selected,records) {
  if(!Number.isFinite(selected.price))return [];
  return records.filter(r=>r.id!==selected.id&&priced(r)&&sameBuilding(selected,r)&&
    r.price>=selected.price&&r.price<=selected.price+10000).sort(byPrice);
}

export function extremes(selected,records) {
  const list=records.filter(r=>priced(r)&&sameProject(selected,r)).sort(byPrice);
  return list.length?[list[0],list[list.length-1]]:[];
}
