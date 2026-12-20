import React from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ExternalLink, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';

const date = value => value ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value)) : '—';
const initials = company => company.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();

export default function ApplicationsTable({ applications, sortBy, order, onSort, onView, onEdit, onDelete }) {
  const sortIcon = field => sortBy !== field ? <ArrowUpDown size={13} /> : order === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />;
  const sortable = (field, label) => <button className="sort-button" onClick={() => onSort(field)}>{label}{sortIcon(field)}</button>;
  if (!applications.length) return <div className="table-empty"><div className="empty-mark">✳</div><h3>No applications found</h3><p>Try changing your filters, or add an application to get started.</p></div>;
  return <div className="table-scroll"><table><thead><tr><th>COMPANY & ROLE</th><th>{sortable('applicationDate', 'APPLIED')}</th><th>STATUS</th><th>{sortable('deadline', 'DEADLINE')}</th><th>INTERVIEW</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{applications.map(app => <tr key={app._id}><td><button className="company-cell" onClick={() => onView(app)}><span className="company-avatar">{initials(app.company)}</span><span><strong>{app.company}</strong><small>{app.role}{app.jobLink && <a href={app.jobLink} target="_blank" rel="noreferrer" onClick={event => event.stopPropagation()} aria-label={`Open ${app.company} job link`}><ExternalLink size={12} /></a>}</small></span></button></td><td className="date-cell">{date(app.applicationDate)}</td><td><StatusBadge status={app.status} /></td><td className="date-cell">{date(app.deadline)}</td><td className="date-cell">{date(app.interviewDate)}</td><td><div className="row-actions"><button onClick={() => onView(app)} title="View details" aria-label="View details"><Eye size={16} /></button><button onClick={() => onEdit(app)} title="Edit" aria-label="Edit application"><Pencil size={16} /></button><button className="delete-action" onClick={() => onDelete(app)} title="Delete" aria-label="Delete application"><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div>;
}
