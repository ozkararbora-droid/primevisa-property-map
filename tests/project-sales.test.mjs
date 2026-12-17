import test from 'node:test';
import assert from 'node:assert/strict';
import { createProjectSales, matchesStatus } from '../project-sales.js';

const home = (id, status, extras = {}) => ({id, firm:'A', project:'Gardens', status, ...extras});

test('cumulative sales use distinct IDs across current, previous and historical data', () => {
  const records = [
    home('1', 'Sold', {stockListed:false, previousStatus:'Satıldı'}),
    home('2', 'Available', {previousStatus:'Sold'}),
    home('3', 'Booked'), home('4', 'Reserved'), home('5', 'On Hold'),
    home('6', 'Available', {stockListed:false}), home('7', 'Sold', {firm:'B'}),
    home('8', 'Available', {project:'Park'})
  ];
  const salesHistory = [
    home('1'), home('2'), home('3', null, {project:'Old name'}),
    home('deleted'), home('deleted')
  ];
  const sales = createProjectSales({records, salesHistory});
  sales.countPins(records);
  assert.deepEqual(sales.totals(records[0]), {listed:7, sold:4, available:1});
  assert.deepEqual(sales.totals(records[6]), {listed:1, sold:1, available:0});
  assert.deepEqual(sales.totals(records[7]), {listed:1, sold:0, available:1});
});

test('available count follows visible unit pins, including clustered units, on each filter change', () => {
  const records = [
    home('1', 'Available'), home('2', 'Available'), home('3', 'Check'),
    home('4', 'Check Availability'), home('5', 'Available', {stockListed:false}),
    home('6', 'Sold'), home('7', 'Booked'), home('8', 'Available', {locationPending:true})
  ];
  const sales = createProjectSales({records});
  const pins = records.filter(r => !r.locationPending);
  const available = pins.filter(r => matchesStatus(r, 'Available'));
  assert.deepEqual(available.map(r => r.id), ['1','2','3','4']);
  for (const [shown, count] of [
    [pins, 4], [available, 4], [available.slice(1,2), 1],
    [pins.filter(r => matchesStatus(r, 'Sold')), 0], [[], 0], [pins, 4]
  ]) {
    sales.countPins(shown);
    assert.deepEqual(sales.totals(records[0]), {listed:8, sold:1, available:count});
  }
});
