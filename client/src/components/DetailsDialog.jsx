import React from 'react';
import { ExternalLink, X } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

const formatDate = value => value ? new Intl.DateTimeFormat('en', { dateStyle: 'long' }).format(new Date(value)) : 'Not set';
export default function DetailsDialog({ application, onClose, onEdit }) {
  if (!application) return null;
  const fields = [['Applied on', application.applicationDate], ['Deadline', application.deadline], ['Interview date', application.interviewDate], ['Follow-up date', application.followUpDate]];
  return <div className="overlay" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="dialog detail-dialog" role="dialog" aria-modal="true" aria-labelledby="detail-title"><header className="dialog-head"><div><span className="eyebrow">APPLICATION</span><h2 id="detail-title">{application.company}</h2><p>{application.role}</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></header><div className="detail-status"><span>Current status</span><StatusBadge status={application.status} /></div><div className="detail-grid">{fields.map(([label, value]) => <div key={label}><span>{label}</span><strong>{formatDate(value)}</strong></div>)}</div>{application.jobLink && <a className="detail-link" href={application.jobLink} target="_blank" rel="noreferrer">Open job listing <ExternalLink size={15} /></a>}<div className="notes-block"><span>Notes</span><p>{application.notes || 'No notes added.'}</p></div><footer className="dialog-actions"><button className="button button-quiet" onClick={onClose}>Close</button><button className="button button-primary" onClick={() => onEdit(application)}>Edit application</button></footer></section></div>;
}
