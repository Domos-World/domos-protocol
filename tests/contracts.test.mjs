import test from 'node:test';
import assert from 'node:assert/strict';
import { taskStatuses, canTransition, assertTransition, InvalidTransitionError } from '../dist/task-state.js';
import { agentTemplates, templateBySlug } from '../dist/employees.js';
import { describeTaskError } from '../dist/task-errors.js';
test('all 36 task transitions match the persisted lifecycle contract', () => {
 const permitted = new Set(['CREATED:QUEUED','CREATED:CANCELLED','QUEUED:RUNNING','QUEUED:CANCELLED','RUNNING:COMPLETED','RUNNING:FAILED','RUNNING:CANCELLED','RUNNING:QUEUED']);
 for (const from of taskStatuses) for (const to of taskStatuses) {
  assert.equal(canTransition(from,to),permitted.has(`${from}:${to}`));
  if (permitted.has(`${from}:${to}`)) assert.doesNotThrow(()=>assertTransition(from,to));
  else assert.throws(()=>assertTransition(from,to),InvalidTransitionError);
 }
});
test('six provisionable roles have unique identities and explicit tool limitations',()=>{
 assert.equal(agentTemplates.length,6); assert.equal(new Set(agentTemplates.map(t=>t.slug)).size,6);
 for(const t of agentTemplates) {assert.equal(templateBySlug(t.slug),t);assert.match(t.defaultInstructions,/cannot browse the internet/);assert.match(t.defaultInstructions,/delegate/);}
 assert.equal(templateBySlug('unknown'),undefined);
});
test('unknown provider errors never echo arbitrary upstream text',()=>{
 assert.equal(describeTaskError('private upstream message'),'The task did not complete.');
 assert.equal(describeTaskError(null),'The task did not complete.');
 assert.match(describeTaskError('OUTCOME_UNKNOWN'),/not repeated/);
});
