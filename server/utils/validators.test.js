import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanApplicationInput, validateApplicationInput } from './validators.js';

const valid = { company: 'Acme', role: 'Engineer', status: 'Applied', applicationDate: '2026-12-18' };
test('accepts a valid application', () => assert.deepEqual(validateApplicationInput(valid), {}));
test('rejects missing required values and invalid statuses', () => {
  const errors = validateApplicationInput({ ...valid, company: '  ', status: 'Pending' });
  assert.ok(errors.company);
  assert.ok(errors.status);
});
test('rejects invalid URLs and deadlines before application date', () => {
  const errors = validateApplicationInput({ ...valid, jobLink: 'not a URL', deadline: '2026-12-17' });
  assert.ok(errors.jobLink);
  assert.ok(errors.deadline);
});
test('rejects a non-date applicationDate', () => {
  const errors = validateApplicationInput({ ...valid, applicationDate: 'not a date' });
  assert.ok(errors.applicationDate);
});
test('rejects ftp:// job links', () => {
  const errors = validateApplicationInput({ ...valid, jobLink: 'ftp://example.com/careers' });
  assert.ok(errors.jobLink);
});
test('trims strings and converts blank optional dates to null', () => {
  assert.deepEqual(cleanApplicationInput({ company: ' Acme ', jobLink: ' ', deadline: '' }), { company: 'Acme', jobLink: '', deadline: null });
});
