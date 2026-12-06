(()=>{
 const normalize=value=>String(value||'').trim().toLowerCase().replace(/\s+/g,' ');
 const supportedProjects=new Set(['meridia','meridia grand','boulevard']);
 const project=r=>{
  if(normalize(r.firm)!=='oikos')return null;
  const name=normalize(r.project).replace(/^the /,'');
  return supportedProjects.has(name)?name:null;
 };
 const available=r=>!!project(r)&&normalize(r.status)==='available';
 // Shared by portfolio cards, map popups and comparison offers. Rates are
 // percentages of the sale price; the supported buyer rate is set separately.
 const minRate=9,maxRate=11;
 const estimate=r=>{
  const price=Number(r.price);
  if(!Number.isFinite(price)||price<=0)return null;
  const min=price*minRate/100,max=price*maxRate/100,name=project(r);
  const covered=70,buyerShare=100-covered;
  const support=name?{
   project:name,original:max,payable:max*buyerShare/100,payableRate:maxRate*buyerShare/100,
   covered,buyerShare,
   message:'Satın alma masraflarının %'+covered+'’i proje firması tarafından karşılanır.'
  }:null;
  return {min,max,support};
 };
 globalThis.PVPurchaseCosts={estimate,minRate,maxRate};
 globalThis.PVBonus={project,available,expenses:r=>estimate(r)?.support??null};
})();
