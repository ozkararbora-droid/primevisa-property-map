// The status filter and the availability counter must classify every pin alike.
export const archived = r => r.stockListed === false;
export const statusGroup = status =>
  ['Available', 'Check', 'Check Availability'].includes(status) ? 'Available' :
  status === 'Sold' ? 'Sold' : 'Reserved';
export const matchesStatus = (r, filter) =>
  !filter || (!archived(r) && statusGroup(r.status) === filter);

const normalize = value => value.trim().toLowerCase();
const projectKey = r => JSON.stringify([normalize(r.firm), normalize(r.project)]);

export function createProjectSales({records, salesHistory = [], settings}) {
  const projects = new Map();
  function totals(r) {
    const key = projectKey(r);
    if (!projects.has(key)) projects.set(key, {listed: 0, sold: 0, available: 0});
    return projects.get(key);
  }

  // A sale belongs to a permanent unit ID, even after a rename or a delisting.
  const history = new Map(salesHistory.map(r => [r.id, r]));
  const soldLabels = new Set(['sold', 'satıldı', normalize(settings?.statuses?.Sold || 'Satıldı')]);
  for (const r of records) {
    const counts = totals(r);
    const recordedSale = history.delete(r.id);
    counts.listed++;
    if (recordedSale || r.status === 'Sold' || soldLabels.has(normalize(String(r.previousStatus || '')))) {
      counts.sold++;
    }
  }
  for (const pastSale of history.values()) {
    const counts = totals(pastSale);
    counts.listed++;
    counts.sold++;
  }

  function countPins(shown) {
    for (const counts of projects.values()) counts.available = 0;
    for (const r of shown) {
      if (matchesStatus(r, 'Available')) totals(r).available++;
    }
  }
  return {totals, countPins};
}
