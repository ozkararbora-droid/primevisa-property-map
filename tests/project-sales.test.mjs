import test from 'node:test';
import assert from 'node:assert/strict';
import { createProjectSales, matchesStatus } from '../project-sales.js';

import { find, extremes } from '../alternatives.js';

const home = (id, status, extras = {}) => ({id, firm:'A', project:'Gardens', status, ...extras});

test('listed counts distinct IDs and sold subtracts only available pins, regardless of past status', () => {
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
  assert.deepEqual(sales.totals(records[0]), {listed:7, sold:6, available:1});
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
  assert.deepEqual(available.map(r => r.id), ['1','2']);
  for (const [shown, count] of [
    [pins, 2], [available, 2], [available.slice(1,2), 1],
    [pins.filter(r => matchesStatus(r, 'Sold')), 0], [[], 0], [pins, 2]
  ]) {
    sales.countPins(shown);
    assert.deepEqual(sales.totals(records[0]), {listed:8, sold:8-count, available:count});
  }
});

test('a narrower search changes sold and clearing the search restores the original difference', () => {
  const records = Array.from({length:72}, (_, i) =>
    home(String(i), i < 51 ? 'Available' : i < 71 ? 'Booked' : 'Sold'));
  const sales = createProjectSales({records});
  for (const [pins, sold] of [[records, 21], [records.slice(0, 1), 71], [[], 72], [records, 21]]) {
    sales.countPins(pins);
    assert.equal(sales.totals(records[0]).sold, sold);
  }
});

test('both pending statuses stay in inventory and never count as available, reserved or sold pins', () => {
  const records = [
    home('A8', 'Check', {firm:'Limar',project:'Terrace Heights'}),
    home('I8', 'Check', {firm:'Limar',project:'Terrace Heights'}),
    home('A1', 'Check Availability'),
    home('A2', 'Check Availability', {stockListed:false}),
    home('A3', 'Available')
  ];
  const ids = filter => records.filter(r=>matchesStatus(r,filter)).map(r=>r.id);
  assert.deepEqual(ids(''), ['A8','I8','A1','A2','A3']);
  assert.deepEqual(ids('Check'), ['A8','I8','A1']);
  assert.deepEqual(ids('Reserved'), []);
  assert.deepEqual(ids('Sold'), []);
  assert.deepEqual(ids('Available'), ['A3']);
  const sales=createProjectSales({records});
  sales.countPins(records);
  assert.deepEqual(sales.totals(records[0]), {listed:2,sold:2,available:0});
  assert.deepEqual(sales.totals(records[2]), {listed:3,sold:2,available:1});
  records[0].status='Available';
  sales.countPins(records);
  assert.deepEqual(sales.totals(records[0]), {listed:2,sold:1,available:1});
});

test('pending homes cannot be advertised as alternatives or used to set the price range', () => {
  const selected=home('A', 'Available', {price:250000});
  const pending=[
    home('B', 'Check', {price:250001}),
    home('C', 'Check Availability', {price:260000}),
    home('D', 'Available', {price:250002,stockListed:false})
  ];
  const confirmed=home('E', 'Available', {price:255000});
  assert.deepEqual(find(selected,pending), []);
  assert.deepEqual(extremes(selected,pending), []);
  const all=[selected,...pending,confirmed];
  assert.deepEqual(find(selected,all), [confirmed]);
  assert.deepEqual(extremes(selected,all), [selected,confirmed]);
});
