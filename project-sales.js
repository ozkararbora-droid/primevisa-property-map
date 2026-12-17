// The status filter and the availability counter must classify every pin alike.
export const archived = r => r.stockListed === false;
export const statusGroup = status =>
  status === 'Available' ? 'Available' :
  status === 'Check' || status === 'Check Availability' ? 'Check' :
  status === 'Sold' ? 'Sold' : 'Reserved';
export const matchesStatus = (r, filter) =>
  !filter || (!archived(r) && statusGroup(r.status) === filter);

const normalize = value => value.trim().toLowerCase();
const projectKey = r => JSON.stringify([normalize(r.firm), normalize(r.project)]);

export function createProjectSales({records, salesHistory = []}) {
  const projects = new Map();
  function countsFor(r) {
    const key = projectKey(r);
    if (!projects.has(key)) projects.set(key, {listed: 0, available: 0});
    return projects.get(key);
  }

  // Keep the full project inventory, preferring current names for archived IDs.
  const seen = new Set();
  for (const r of [...records, ...salesHistory]) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    countsFor(r).listed++;
  }

  function countPins(shown) {
    for (const counts of projects.values()) counts.available = 0;
    for (const r of shown) {
      if (matchesStatus(r, 'Available')) countsFor(r).available++;
    }
  }
  function totals(r) {
    const {listed, available} = countsFor(r);
    return {listed, sold: listed - available, available};
  }
  return {totals, countPins};
}
