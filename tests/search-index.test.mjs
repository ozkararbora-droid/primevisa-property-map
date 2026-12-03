import test from 'node:test';
import assert from 'node:assert/strict';
import { createIndex, fold } from '../search-index.js';

test('one saved project per firm; availability counts do not erase sold inventory', () => {
  const rows = [
    { id:'A1', firm:'A', project:'Alētheia Gardens', area:'Thessaloniki', lat:40.62, lng:22.95 },
    { id:'A2', firm:'A', project:'Alētheia Gardens', area:'Thessaloniki', lat:40.62, lng:22.95 },
    { id:'B1', firm:'B', project:'Alētheia Gardens', area:'Thessaloniki', lat:40.62, lng:22.95 }
  ];
  const index = createIndex(rows), available = new Set(['A1']);
  const projects = index.suggest('gard', available);
  assert.equal(projects.length, 2);
  assert.deepEqual([...projects[0].entry.ids], ['A1','A2']);
  assert.deepEqual(projects.map(x => x.count), [1,0]);
  assert.equal(index.suggest('aletheia')[0].entry.label, 'Alētheia Gardens');
  assert.deepEqual(['S','Thess','Θεσσαλ'].map(q => index.suggest(q)[0].entry.label), ['Selanik','Selanik','Selanik']);
  assert.equal(index.matches(rows[0], fold('SELAnİK')), true);
  assert.deepEqual(index.suggest('Atina'), []); // An alias alone cannot invent a map record.
});

test('municipality search follows map geometry, including holes and separate islands', () => {
  const rows = [
    {id:'inside', lat:1, lng:1}, {id:'same-building', lat:1, lng:1},
    {id:'hole', lat:5, lng:5}, {id:'island', lat:20.5, lng:20.5}, {id:'outside', lat:15, lng:15}
  ];
  const arcs = [
    [[0,0],[10,0],[10,10]], [[0,0],[0,10],[10,10]],
    [[4,4],[4,6],[6,6],[6,4],[4,4]], [[20,20],[20,21],[21,21],[21,20],[20,20]]
  ];
  const index = createIndex(rows);
  index.addMunicipalities([{id:91,type:'MultiPolygon',arcs:[[[0,~1],[2]],[[3]]],
    properties:{name:'Fixture City',anchor:[1,1],population:10}}], arcs);
  const [hit] = index.suggest('fixture');
  assert.deepEqual([...hit.entry.ids].sort(), ['inside','island','same-building']);
  assert.equal(hit.count, 3);
  assert.equal(index.matches(rows[2], 'fixture'), false);
  assert.equal(index.matches(rows[3], 'fixture'), true);
});
