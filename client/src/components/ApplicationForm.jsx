import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { getApiError } from '../services/api.js';

const statuses = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
const initial = { company: '', role: '', status: 'Applied', applicationDate: new Date().toISOString().slice(0, 10), jobLink: '', deadline: '', interviewDate: '', followUpDate: '', notes: '' };
const dateFields = [['applicationDate', 'Application date'], ['deadline', 'Deadline'], ['interviewDate', 'Interview date'], ['followUpDate', 'Follow-up date']];

export default function ApplicationForm({ application, onClose, onSave }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (application) setForm(Object.fromEntries(Object.keys(initial).map(key => {
      const value = application[key] ?? initial[key];
      return [key, value instanceof Date ? value.toISOString().slice(0, 10) : (['applicationDate', 'deadline', 'interviewDate', 'followUpDate'].includes(key) && value ? String(value).slice(0, 10) : value)];
    })));
  }, [application]);
  const update = event => setForm(current => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async event => {
    event.preventDefault(); setError(''); setSaving(true);
    try { await onSave(Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim?.() ?? value]))); }
    catch (err) { setError(getApiError(err)); }
    finally { setSaving(false); }
  };
  return <div className="overlay" role="presentation" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="dialog form-dialog" role="dialog" aria-modal="true" aria-labelledby="form-title"><header className="dialog-head"><div><span className="eyebrow">APPLICATION DETAILS</span><h2 id="form-title">{application ? 'Edit application' : 'Add application'}</h2><p>Keep the important details in one place.</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></header><form onSubmit={submit} className="application-form">
    <div className="form-grid"><label>Company name <b>*</b><input name="company" value={form.company} onChange={update} required maxLength="120" placeholder="e.g. Linear" autoFocus /></label><label>Job role <b>*</b><input name="role" value={form.role} onChange={update} required maxLength="120" placeholder="e.g. Product Designer" /></label><label>Application status <b>*</b><select name="status" value={form.status} onChange={update}>{statuses.map(status => <option key={status}>{status}</option>)}</select></label>{dateFields.map(([name, label]) => <label key={name}>{label}{name === 'applicationDate' && <> <b>*</b></>}<input type="date" name={name} value={form[name] || ''} onChange={update} required={name === 'applicationDate'} /></label>)}<label className="span-2">Job link<input type="url" name="jobLink" value={form.jobLink || ''} onChange={update} placeholder="https://company.com/careers/role" /></label><label className="span-2">Notes<textarea name="notes" value={form.notes || ''} onChange={update} rows="3" maxLength="2000" placeholder="Add a note to your future self…" /></label></div>
    {error && <div className="form-error" role="alert">{error}</div>}<footer className="dialog-actions"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : application ? 'Save changes' : 'Add application'}</button></footer>
  </form></section></div>;
}
