import React from 'react';
import { ArrowUpRight, BriefcaseBusiness, Check, ClipboardCheck, CircleX, Gift, MessagesSquare } from 'lucide-react';

const icons = { Total: BriefcaseBusiness, Applied: ClipboardCheck, Assessment: Check, Interview: MessagesSquare, Offer: Gift, Rejected: CircleX };
export default function StatsCard({ label, value, color }) {
  const Icon = icons[label] || ArrowUpRight;
  return <article className="stat-card"><span className={`stat-icon ${color}`}><Icon size={18} strokeWidth={2} /></span><div className="stat-label">{label}</div><div className="stat-value">{value ?? '—'}</div><div className="stat-foot">{label === 'Total' ? 'Applications tracked' : 'applications'}</div></article>;
}
