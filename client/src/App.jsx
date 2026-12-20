import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, BriefcaseBusiness, CalendarDays, ChevronDown, Command, FileText, LayoutDashboard, Plus, Search, SlidersHorizontal, Sparkles } from 'lucide-react';
import StatsCard from './components/StatsCard.jsx';
import ApplicationsTable from './components/ApplicationsTable.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import DetailsDialog from './components/DetailsDialog.jsx';
import { applicationsApi, getApiError } from './services/api.js';

const statuses = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];
const month = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });
const dayLabel = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' });

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All statuses');
  const [sortBy, setSortBy] = useState('applicationDate');
  const [order, setOrder] = useState('desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState(null);
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [showFilters, setShowFilters] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const params = useMemo(() => ({ search: query.trim(), status: status === 'All statuses' ? '' : status, sortBy, order }), [query, status, sortBy, order]);
  const refresh = useCallback(() => setReloadKey(key => key + 1), []);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    Promise.all([applicationsApi.list(params), applicationsApi.stats()]).then(([list, summary]) => {
      if (active) { setApplications(list.data); setStats(summary.data); }
    }).catch(err => { if (active) setError(getApiError(err)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params, reloadKey]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(''), 3200); return () => clearTimeout(timer); }, [toast]);

  const save = async form => {
    if (modal.type === 'edit') await applicationsApi.update(modal.application._id, form);
    else await applicationsApi.create(form);
    setModal(null); setToast(modal.type === 'edit' ? 'Application updated' : 'Application added'); refresh();
  };
  const remove = async application => {
    if (!window.confirm(`Delete the ${application.role} application at ${application.company}? This cannot be undone.`)) return;
    try { await applicationsApi.remove(application._id); setToast('Application deleted'); refresh(); }
    catch (err) { setError(getApiError(err)); }
  };
  const sort = field => { if (sortBy === field) setOrder(current => current === 'asc' ? 'desc' : 'asc'); else { setSortBy(field); setOrder(field === 'company' ? 'asc' : 'desc'); } };

  const cards = [
    ['Total', stats?.total, 'total'],
    ['Applied', stats?.counts?.Applied, 'applied'],
    ['Assessment', stats?.counts?.Assessment, 'assessment'],
    ['Interview', stats?.counts?.Interview, 'interview'],
    ['Offer', stats?.counts?.Offer, 'offer'],
    ['Rejected', stats?.counts?.Rejected, 'rejected']
  ];
  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><span className="brand-mark"><Command size={20} strokeWidth={2.4} /></span><span>applytrack<span className="brand-period">.</span></span></div><div className="workspace-pill"><span className="workspace-avatar">A</span><span className="workspace-copy"><b>My workspace</b><small>Personal account</small></span><ChevronDown size={15} /></div><div className="side-label">WORKSPACE</div><nav className="side-nav">{[[LayoutDashboard, 'Dashboard'], [BriefcaseBusiness, 'Applications']].map(([Icon, label]) => <button key={label} className={activeNav === label ? 'active' : ''} onClick={() => { setActiveNav(label); if (label === 'Dashboard') setStatus('All statuses'); }}><Icon size={17} /><span>{label}</span>{label === 'Applications' && <span className="nav-count">{stats?.total ?? '—'}</span>}</button>)}</nav><div className="sidebar-bottom"><div className="tip-card"><span className="tip-icon"><Sparkles size={15} /></span><b>A little progress adds up.</b><p>Keep your job search moving, one application at a time.</p></div><div className="profile-row"><span className="profile-avatar">AP</span><span><b>Ameer Pasha</b><small>Free workspace</small></span><MoreHorizontalIcon /></div><div className="version">APPLYTRACK <span>v1.0.0</span></div></div></aside>
    <main className="main-area"><header className="topbar"><div className="mobile-brand"><span className="brand-mark"><Command size={17} /></span>applytrack<span className="brand-period">.</span></div><div className="breadcrumb"><span>Workspace</span><span>/</span><b>{activeNav}</b></div><div className="top-actions"><span className="today"><CalendarDays size={15} />{dayLabel.format(new Date())}</span><button className="notification-button" aria-label="Notifications" onClick={() => setToast('You’re all caught up')}><Bell size={17} /><i /></button><span className="top-avatar">AP</span></div></header>
      <div className="page-content"><section className="welcome-row"><div><div className="eyebrow welcome-date">YOUR JOB SEARCH, IN ONE PLACE</div><h1>Good morning, Ameer <span>✳</span></h1><p>A clear view of where things stand and what’s next.</p></div><button className="button button-primary add-top" onClick={() => setModal({ type: 'create' })}><Plus size={17} />Add application</button></section>
        <section className="stats-section"><div className="section-heading"><div><h2>Your overview</h2><p>A snapshot of your job search</p></div><span className="period-label"><CalendarDays size={14} />{month.format(new Date())}</span></div><div className="stats-grid">{cards.map(([label, value, color]) => <StatsCard key={label} label={label} value={stats ? value ?? 0 : '—'} color={color} />)}</div></section>
        <section className="applications-section"><div className="section-heading application-heading"><div><h2>Applications</h2><p>Keep every opportunity within reach.</p></div><button className="button button-outline add-secondary" onClick={() => setModal({ type: 'create' })}><Plus size={16} />Add application</button></div><div className="table-card"><div className="table-toolbar"><div className="table-tabs"><button className={activeNav === 'Dashboard' ? 'selected' : ''} onClick={() => setActiveNav('Dashboard')}>All applications <span>{stats?.total ?? '—'}</span></button><button onClick={() => setStatus('Interview')}>Interviews <span>{stats?.counts?.Interview ?? '—'}</span></button></div><div className="table-controls"><label className="search-box"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search companies…" aria-label="Search by company" /><kbd>⌘ K</kbd></label><button className={`filter-button ${showFilters ? 'pressed' : ''}`} onClick={() => setShowFilters(value => !value)}><SlidersHorizontal size={15} />Filter</button></div></div>{showFilters && <div className="filter-row"><label>Status<select value={status} onChange={event => setStatus(event.target.value)}><option>All statuses</option>{statuses.map(value => <option key={value}>{value}</option>)}</select></label><label>Sort by<select value={sortBy} onChange={event => setSortBy(event.target.value)}><option value="applicationDate">Application date</option><option value="company">Company name</option><option value="deadline">Deadline</option></select></label><button onClick={() => { setStatus('All statuses'); setQuery(''); setSortBy('applicationDate'); setOrder('desc'); }}>Reset filters</button></div>}{error && <div className="api-error" role="alert"><span>{error}</span><button onClick={refresh}>Try again</button></div>}{loading ? <div className="loading-state"><span className="spinner" />Loading applications…</div> : <ApplicationsTable applications={applications} sortBy={sortBy} order={order} onSort={sort} onView={application => setModal({ type: 'view', application })} onEdit={application => setModal({ type: 'edit', application })} onDelete={remove} />}<footer className="table-footer"><span>Showing <b>{applications.length}</b> {applications.length === 1 ? 'application' : 'applications'}</span><span>Sorted by {sortBy === 'applicationDate' ? 'application date' : sortBy}{order === 'desc' ? ' · newest first' : ' · oldest first'}</span></footer></div></section><footer className="page-footer"><span>Made for the next opportunity.</span><span><FileText size={13} /> Your data stays in your workspace</span></footer>
      </div></main>
    {modal?.type === 'create' || modal?.type === 'edit' ? <ApplicationForm application={modal.application} onClose={() => setModal(null)} onSave={save} /> : modal?.type === 'view' ? <DetailsDialog application={modal.application} onClose={() => setModal(null)} onEdit={application => setModal({ type: 'edit', application })} /> : null}
    {toast && <div className="toast" role="status">{toast}</div>}
  </div>;
}

function MoreHorizontalIcon() { return <span className="profile-more">•••</span>; }
