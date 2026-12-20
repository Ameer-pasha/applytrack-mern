import test from 'node:test';
import assert from 'node:assert/strict';
import Application from './Application.js';

const valid = { company: 'Acme', role: 'Engineer', status: 'Applied', applicationDate: '2026-12-18' };
test('Mongoose schema accepts valid application values without a database', async () => {
  await assert.doesNotReject(() => new Application(valid).validate());
});
test('Mongoose schema rejects an unsupported status and invalid job link', async () => {
  await assert.rejects(() => new Application({ ...valid, status: 'Pending', jobLink: 'company careers' }).validate(), error => {
    assert.ok(error.errors.status);
    assert.ok(error.errors.jobLink);
    return true;
  });
});
test('Mongoose schema rejects a deadline before the application date', async () => {
  await assert.rejects(() => new Application({ ...valid, deadline: '2026-12-17' }).validate(), error => {
    assert.ok(error.errors.deadline);
    return true;
  });
});
