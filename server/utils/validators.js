export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

export function validateApplicationInput(input, { partial = false } = {}) {
  const errors = {};
  const fields = ['company', 'role', 'status', 'applicationDate', 'jobLink', 'deadline', 'interviewDate', 'followUpDate', 'notes'];
  if (!input || typeof input !== 'object' || Array.isArray(input)) return { _request: 'Request body must be a JSON object.' };
  for (const key of Object.keys(input)) if (!fields.includes(key)) errors[key] = 'This field is not supported.';

  for (const key of ['company', 'role']) {
    if ((!partial || key in input) && (typeof input[key] !== 'string' || !input[key].trim())) errors[key] = 'This field is required.';
    if (typeof input[key] === 'string' && input[key].trim().length > 120) errors[key] = 'Must be 120 characters or fewer.';
  }
  if ((!partial || 'status' in input) && !STATUSES.includes(input.status)) errors.status = `Choose one of: ${STATUSES.join(', ')}.`;
  const dateKeys = ['applicationDate', 'deadline', 'interviewDate', 'followUpDate'];
  for (const key of dateKeys) {
    const required = key === 'applicationDate';
    if ((!partial || key in input) && required && !input[key]) errors[key] = 'Application date is required.';
    if (input[key] !== undefined && input[key] !== '' && Number.isNaN(Date.parse(input[key]))) errors[key] = 'Enter a valid date.';
  }
  if (typeof input.jobLink === 'string' && input.jobLink.trim()) {
    try { const url = new URL(input.jobLink); if (!['http:', 'https:'].includes(url.protocol)) throw new Error(); }
    catch { errors.jobLink = 'Enter a valid http or https URL.'; }
  }
  if (typeof input.notes === 'string' && input.notes.length > 2000) errors.notes = 'Notes must be 2,000 characters or fewer.';

  const applicationDate = input.applicationDate && Date.parse(input.applicationDate);
  const deadline = input.deadline && Date.parse(input.deadline);
  if (applicationDate && deadline && deadline < applicationDate) errors.deadline = 'Deadline cannot be before the application date.';
  return errors;
}

export function cleanApplicationInput(input) {
  const result = { ...input };
  for (const key of ['company', 'role', 'jobLink', 'notes']) if (typeof result[key] === 'string') result[key] = result[key].trim();
  for (const key of ['deadline', 'interviewDate', 'followUpDate']) if (result[key] === '') result[key] = null;
  return result;
}
