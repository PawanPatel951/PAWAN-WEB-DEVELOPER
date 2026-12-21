import { useEffect, useRef, useState } from 'react';
import { FiActivity, FiArrowLeft, FiArrowRight, FiArrowUp, FiArrowDown, FiAward, FiBookOpen, FiBriefcase, FiCheckCircle, FiChevronDown, FiCode, FiDownload, FiEdit2, FiExternalLink, FiEye, FiEyeOff, FiFileText, FiFolder, FiGrid, FiKey, FiLayers, FiLock, FiLogOut, FiMail, FiMenu, FiPlus, FiRefreshCw, FiSave, FiSearch, FiShield, FiTrash2, FiUpload, FiUser, FiX } from 'react-icons/fi';
import { imageUrl, images } from '../data/content.js';
import './admin.css';

const tabs = {
  overview: { label: 'Dashboard', icon: FiGrid },
  hero: { label: 'Profile', icon: FiUser },
  about: { label: 'About Me', icon: FiFileText },
  expertise: { label: 'Expertise', icon: FiLayers },
  projects: { label: 'Projects', icon: FiFolder },
  services: { label: 'Services', icon: FiBriefcase },
  skills: { label: 'Skills', icon: FiCode },
  education: { label: 'Education', icon: FiBookOpen },
  certificates: { label: 'Certificates', icon: FiAward },
  resume: { label: 'Experience & Resume', icon: FiFileText },
  contact: { label: 'Contact', icon: FiMail }
};
const fields = {
  hero: ['name', 'role', 'heading', 'accent', 'description', 'portrait', 'button', 'profileText', 'internship', 'issuer'],
  about: ['heading', 'intro', 'description', 'extra', 'photo', 'location', 'available'],
  expertise: ['title', 'text', 'icon'],
  projects: ['title', 'image', 'live', 'tech', 'category', 'type', 'description'],
  skills: ['title', 'icon', 'description', 'skills'],
  services: ['title', 'icon', 'description', 'technologies'],
  education: ['title', 'year', 'institute'],
  certificates: ['title', 'issuer', 'year', 'category', 'image'],
  contact: ['email', 'phone', 'phoneLink', 'whatsapp', 'location', 'github', 'linkedin', 'instagram'],
  resume: ['summary', 'experienceTitle', 'experienceCompany', 'experienceDuration', 'experienceDetails', 'projectIds', 'showPhoto']
};
const single = new Set(['hero', 'about', 'contact', 'resume']);
const names = { heading: 'Heading', accent: 'Heading second line', description: 'Description', portrait: 'Profile image', photo: 'About photo', live: 'Live website URL (optional)', tech: 'Technology tags', type: 'Project type', projectIds: 'Projects on resume', experienceTitle: 'Internship / role', experienceCompany: 'Company', experienceDuration: 'Duration (optional)', experienceDetails: 'Work description', showPhoto: 'Show photo on resume', phoneLink: 'Telephone link', button: 'Main button text', skills: 'Technologies and tools', issuer: 'Organization', text: 'Description' };
const longFields = ['description', 'intro', 'extra', 'summary', 'experienceDetails', 'text'];
const titleOf = row => row.title || row.name || row.heading || row.email || 'Untitled';
const descriptionOf = row => row.category || row.company || row.institute || row.issuer || row.type || row.description || row.role || '';
const visible = row => row._enabled !== false;
// Fixed record templates also work if a saved section is completely empty.
const templates = {
  expertise: { title: '', text: '', icon: 'FiCode', number: '01', color: 'bg-blue-50 text-blue-600' },
  projects: { title: '', image: '', live: '', tech: [], category: '', type: '', description: '' },
  services: { title: '', description: '', technologies: [], icon: 'FiCode', number: '01', color: 'bg-blue-50 text-blue-600' },
  skills: { title: '', description: '', icon: 'FiCode', skills: [] },
  education: { year: '', title: '', institute: '' },
  certificates: { title: '', issuer: '', year: '', category: '', image: '' }
};
function fresh(section) {
  return { ...structuredClone(templates[section] || {}), id: crypto.randomUUID(), _enabled: true };
}
async function api(action, payload = {}) {
  let result;
  try {
    const response = await fetch('/api/admin', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, ...payload }) });
    result = await response.json();
    if (!response.ok || !result.success) { const error = new Error(result.error || 'Request failed.'); error.status = response.status; throw error; }
    return result;
  } catch (e) { if (e.status) throw e; throw new Error('Admin server is unavailable. Check the setup and try again.'); }
}
function downloadBackup(data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json' }));
  const a = document.createElement('a'); a.href = url; a.download = 'portfolio-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Logo() { return <div className="admin-brand"><span><FiCode size={26} /></span><div><b>Pawan<span>.</span></b><small>PORTFOLIO CMS</small></div></div>; }
function Login({ mode, initialError, onLogin }) {
  const [method, setMethod] = useState('email'), [step, setStep] = useState('login'), [email, setEmail] = useState(''), [secret, setSecret] = useState(''), [show, setShow] = useState(false), [otp, setOtp] = useState(''), [challengeId, setChallengeId] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState(initialError || ''), [seconds, setSeconds] = useState(0), [currentMode, setCurrentMode] = useState(mode || '');
  useEffect(() => { if (!seconds) return; const timer = setTimeout(() => setSeconds(s => Math.max(0, s - 1)), 1000); return () => clearTimeout(timer); }, [seconds]);
  function choose(next) { setMethod(next); setStep('login'); setSecret(''); setShow(false); setOtp(''); setChallengeId(''); setSeconds(0); setError(''); }
  async function submit(e) {
    e.preventDefault(); if (busy) return;
    setBusy(true); setError('');
    try {
      if (step === 'otp') {
        const result = await api('verifyOtp', { challengeId, otp }); setOtp(''); onLogin(result);
      } else if (method === 'secret') {
        const result = await api('loginKey', { email, secretKey: secret }); setSecret(''); onLogin(result);
      } else {
        const result = await api('requestOtp', { email });
        setChallengeId(result.challengeId); setOtp(''); setCurrentMode(result.mode); setSeconds(result.expiresIn || 300); setStep('otp');
      }
    } catch (e) { setError(e.message); if (e.status === 429 && step === 'otp') { setChallengeId(''); setOtp(''); setStep('login'); } }
    finally { setBusy(false); }
  }
  const isOtp = step === 'otp', isKey = method === 'secret';
  return <main className="admin-login"><div className="login-visual"><Logo /><div className="login-visual-inner"><div className="login-lock-art"><FiShield size={76} /><span><FiKey size={25} /></span><i /></div><h1>Your work.<br />Your control.</h1><p>One secure place to manage your portfolio, professional profile and resume.</p><div className="login-feature"><FiCheckCircle /> Email OTP login</div><div className="login-feature"><FiCheckCircle /> Private secret key login</div><div className="login-feature"><FiCheckCircle /> Protected content management</div></div><span className="login-copyright">Pawan Patel • Portfolio management</span></div>
    <div className="login-side"><a className="admin-back-site" href="/"><FiArrowLeft /> Back to portfolio</a><div className="login-panel"><span className="login-mini-icon">{isOtp ? <FiMail size={27} /> : <FiLock size={27} />}</span><h2>{isOtp ? 'Verify your OTP' : 'Admin login'}</h2><p>{isOtp ? ('Enter the six-digit code sent to your admin email.') : isKey ? 'Sign in with your email and your own secret key. No OTP needed.' : 'Choose how you want to sign in.'}</p>
      {!isOtp && <div className="login-methods" role="group" aria-label="Login method"><button type="button" disabled={busy} aria-pressed={!isKey} onClick={() => choose('email')}><FiMail /> Email OTP</button><button type="button" disabled={busy} aria-pressed={isKey} onClick={() => choose('secret')}><FiKey /> Secret Key</button></div>}
      {error && <div className="admin-alert error" role="alert">{error}</div>}
      <form onSubmit={submit}>
        {!isOtp ? <><label className="login-label">Email address<div className="login-input"><FiMail /><input type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter admin email" /></div></label>
          {isKey && <label className="login-label">Secret key<div className="login-input"><FiKey /><input type={show ? 'text' : 'password'} autoComplete="current-password" required maxLength={256} value={secret} onChange={e => setSecret(e.target.value)} placeholder="Your own secret key" /><button type="button" aria-label={show ? 'Hide secret key' : 'Show secret key'} onClick={() => setShow(!show)}>{show ? <FiEyeOff /> : <FiEye />}</button></div></label>}</> : <>
          <label className="login-label">Verification code<div className="login-input otp-input"><FiLock /><input inputMode="numeric" pattern="[0-9]{6}" autoComplete="one-time-code" required maxLength={6} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" /></div></label><div className="otp-meta"><span>{seconds > 0 ? 'Expires in ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') : 'Code expired'}</span><button className="link-button" type="button" disabled={busy} onClick={() => choose('email')}>Request a new code</button></div></>}
        <button className="admin-primary login-submit" disabled={busy || (isOtp && seconds === 0)}>{busy ? (isOtp ? 'Verifying…' : isKey ? 'Signing in…' : 'Sending code…') : (isOtp ? 'Verify & sign in' : isKey ? 'Sign in with secret key' : 'Send verification code')}<FiArrowRight /></button>
      </form>{isOtp && <button className="link-button login-back" disabled={busy} onClick={() => choose('secret')}><FiKey /> Use secret key instead</button>}
      <div className="login-security"><FiShield /> Private admin access only.</div></div></div></main>;
}
function Field({ field, record, data, update }) {
  const value = record[field]; const label = names[field] || field.replace(/^[a-z]/, c => c.toUpperCase());
  if (field === 'projectIds') return <fieldset className="admin-field wide"><legend>{label}</legend><div className="project-choices">{data.projects.map(p => <label className="admin-check" key={p.id}><input type="checkbox" checked={(value || []).includes(p.id)} onChange={e => update(field, e.target.checked ? [...(value || []), p.id] : (value || []).filter(id => id !== p.id))} />{p.title}{!visible(p) && <small>Hidden</small>}</label>)}</div></fieldset>;
  if (field === 'skills') return <fieldset className="admin-field wide"><legend>{label}</legend><div className="skill-edit-header"><span>Skill name</span><span>Icon name</span><span>Color</span><span /></div>{(value || []).map((s, i) => <div key={s.id || i} className="skill-edit"><input aria-label={'Skill name ' + (i + 1)} value={s.name} onChange={e => update(field, value.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} /><input aria-label={'Icon ' + (i + 1)} value={s.icon} onChange={e => update(field, value.map((x, j) => j === i ? { ...x, icon: e.target.value } : x))} /><input aria-label={'Color ' + (i + 1)} type="color" value={s.color} onChange={e => update(field, value.map((x, j) => j === i ? { ...x, color: e.target.value } : x))} /><button type="button" className="admin-icon danger" aria-label="Remove skill" onClick={() => update(field, value.filter((_, j) => i !== j))}><FiTrash2 /></button></div>)}<button type="button" className="admin-secondary" onClick={() => update(field, [...(value || []), { id: crypto.randomUUID(), name: 'New skill', icon: 'FiCode', color: '#2563eb' }])}><FiPlus /> Add skill</button></fieldset>;
  if (typeof value === 'boolean') return <label className="admin-check wide"><input type="checkbox" checked={value} onChange={e => update(field, e.target.checked)} />{label}</label>;
  if (['image', 'portrait', 'photo'].includes(field)) return <label className="admin-field wide">{label}<div className="asset-edit">{imageUrl(value) ? <img src={imageUrl(value)} alt="Image preview" /> : <span><FiFolder size={24} /></span>}<div><input value={value || ''} list="asset-list" placeholder="asset:filename or HTTPS image URL" onChange={e => update(field, e.target.value)} /><small>Choose an existing asset, enter a public HTTPS image, or a path in /images/.</small></div></div></label>;
  if (field === 'category' && 'tech' in record) return <label className="admin-field">{label}<select value={value || ''} onChange={e => update(field, e.target.value)}><option value="">Automatic</option><option>Full stack</option><option>Frontend</option></select></label>;
  return <label className={'admin-field ' + (longFields.includes(field) || Array.isArray(value) ? 'wide' : '')}>{label}{longFields.includes(field) || Array.isArray(value) ? <textarea rows={3} value={Array.isArray(value) ? value.join(', ') : value || ''} onChange={e => update(field, Array.isArray(value) ? e.target.value.split(',').map(s => s.trim()) : e.target.value)} /> : <input value={value || ''} onChange={e => update(field, e.target.value)} />}</label>;
}
function EditForm({ section, record, data, setRecord }) {
  return <div className="form-grid">{fields[section].map(field => <Field key={field} field={field} record={record} data={data} update={(key, value) => setRecord(r => ({ ...r, [key]: value }))} />)}{!single.has(section) && <label className="admin-check wide"><input type="checkbox" checked={visible(record)} onChange={e => setRecord(r => ({ ...r, _enabled: e.target.checked }))} />Visible on public website</label>}</div>;
}
function EditModal({ edit, data, onClose, onSave, busy }) {
  const ref = useRef(null); const [record, setRecord] = useState(() => structuredClone(edit.record)); const [error, setError] = useState('');
  useEffect(() => { const el = ref.current; el?.showModal(); return () => { if (el?.open) el.close(); }; }, []);
  async function submit(e) { e.preventDefault(); setError(''); try { await onSave(record); onClose(); } catch (e) { setError(e.message); } }
  return <dialog ref={ref} className="admin-dialog" aria-label={edit.index === -1 ? 'Add record' : 'Edit record'} onCancel={e => { e.preventDefault(); if (!busy) onClose(); }} onClick={e => { if (e.target === ref.current && !busy) onClose(); }}><form onSubmit={submit}><div className="modal-heading"><div><small>{tabs[edit.section].label}</small><h2>{edit.index === -1 ? 'Add record' : 'Edit ' + titleOf(edit.record)}</h2></div><button type="button" className="admin-icon" onClick={onClose} disabled={busy} aria-label="Close editor"><FiX /></button></div><div className="modal-content">{error && <div className="admin-alert error" role="alert">{error}</div>}<EditForm section={edit.section} record={record} data={data} setRecord={setRecord} /></div><div className="modal-footer"><button type="button" className="admin-secondary" onClick={onClose} disabled={busy}>Cancel</button><button type="submit" className="admin-primary" disabled={busy}><FiSave /> {busy ? 'Saving…' : 'Save changes'}</button></div></form></dialog>;
}
function Thumbnail({ row, Icon = FiFileText }) { const src = imageUrl(row.image || row.portrait || row.photo); return <span className="row-thumb">{src ? <img src={src} alt="" loading="lazy" /> : <Icon size={20} />}</span>; }
function Visibility({ row }) { return <span className={'admin-badge ' + (visible(row) ? 'visible' : 'hidden')}><i />{visible(row) ? 'Published' : 'Hidden'}</span>; }
function Dashboard({ data, revisions, mode, email, commit, onLogout, onRefresh, loading }) {
  const [tab, setTab] = useState('overview'), [search, setSearch] = useState(''), [mobileOpen, setMobileOpen] = useState(false), [edit, setEdit] = useState(null), [busy, setBusy] = useState(false), [notice, setNotice] = useState(null), [singleDraft, setSingleDraft] = useState(null);
  const section = tab === 'overview' ? null : tab;
  const current = section ? data[section] : [];
  const timer = useRef(null);
  function notify(message, kind = 'success') { setNotice({ message, kind }); clearTimeout(timer.current); timer.current = setTimeout(() => setNotice(null), 6000); }
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { setSearch(''); setSingleDraft(section && single.has(section) ? structuredClone(data[section][0]) : null); }, [section, data]);
  const go = s => { if (section && single.has(section) && singleDraft && JSON.stringify(singleDraft) !== JSON.stringify(data[section][0]) && !window.confirm('Discard unsaved changes?')) return; setTab(s); setMobileOpen(false); };
  async function save(section, rows) {
    if (busy) throw new Error('Please wait for the current save.');
    setBusy(true);
    try { const result = await commit(section, rows, revisions[section]); notify(result.message || 'Saved successfully.'); return result; }
    catch (e) { notify(e.message, 'error'); throw e; } finally { setBusy(false); }
  }
  const openEdit = (section, index) => setEdit({ section, index, record: index === -1 ? fresh(section) : data[section][index] });
  async function saveModal(record) { const { section, index } = edit; const rows = [...data[section]]; if (index === -1) rows.push(record); else rows[index] = record; await save(section, rows); }
  async function remove(section, index) { if (!window.confirm('Delete ' + titleOf(data[section][index]) + '? This changes the saved section.')) return; try { await save(section, data[section].filter((_, i) => i !== index)); } catch { } }
  async function move(section, index, dir) { const rows = [...data[section]], next = index + dir; if (next < 0 || next >= rows.length) return;[rows[index], rows[next]] = [rows[next], rows[index]]; try { await save(section, rows); } catch { } }
  async function toggle(section, index) { try { await save(section, data[section].map((row, i) => i === index ? { ...row, _enabled: !visible(row) } : row)); } catch { } }
  async function importSection(file) { if (!file || !section) return; try { const input = JSON.parse(await file.text()), rows = Array.isArray(input) ? input : input[section]; if (!Array.isArray(rows)) throw new Error('File does not contain this section.'); if (!window.confirm('Replace the saved ' + tabs[section].label + ' section with ' + rows.length + ' record(s) from this backup?')) return; await save(section, rows); } catch (e) { notify(e.message, 'error'); } }
  const stats = [{ label: 'Published projects', val: data.projects.filter(visible).length, icon: FiFolder, color: 'blue', tab: 'projects' }, { label: 'Skills & tools', val: data.skills.filter(visible).reduce((n, g) => n + (g.skills?.length || 0), 0), icon: FiCode, color: 'purple', tab: 'skills' }, { label: 'Services', val: data.services.filter(visible).length, icon: FiBriefcase, color: 'green', tab: 'services' }, { label: 'Certificates', val: data.certificates.filter(visible).length, icon: FiAward, color: 'amber', tab: 'certificates' }];
  const filtered = current.map((row, index) => ({ row, index })).filter(({ row }) => (titleOf(row) + ' ' + descriptionOf(row)).toLowerCase().includes(search.toLowerCase()));
  const modeLabel = 'Google Sheets • Online CMS';
  return <main className="admin-layout">
    {mobileOpen && <button className="admin-overlay" onClick={() => setMobileOpen(false)} aria-label="Close sidebar" />}
    <aside className={'admin-sidebar ' + (mobileOpen ? 'open' : '')}><Logo /><div className="sidebar-label">WORKSPACE</div><nav aria-label="Admin navigation">{Object.entries(tabs).map(([key, meta]) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => go(key)}><meta.icon size={18} /><span>{meta.label}</span>{key === 'projects' && <small>{data.projects.length}</small>}</button>)}</nav><div className="sidebar-bottom"><a href="/" target="_blank" rel="noreferrer"><FiExternalLink /> View website</a><button onClick={onLogout}><FiLogOut /> Sign out</button></div></aside>
    <div className="admin-workspace"><header className="admin-topbar"><div className="admin-breadcrumb"><button onClick={() => setMobileOpen(!mobileOpen)} className="admin-icon admin-menu" aria-label="Open admin menu"><FiMenu /></button><span>Portfolio CMS</span><span className="breadcrumb-divider">/</span><b>{tabs[tab].label}</b></div><div className="admin-account"><span className="connection"><i />{'Google Sheets'}</span><button className="account-avatar" aria-label="Sign out" title={email} onClick={onLogout}><FiUser size={18} /></button><div><b>Admin</b><small>{email}</small></div><FiChevronDown size={14} /></div></header>
      <div className="admin-content"><div className="admin-page-heading"><div><h1>{tab === 'overview' ? 'Dashboard' : tabs[tab].label}</h1><p>{tab === 'overview' ? 'Manage your portfolio content from one place.' : single.has(tab) ? 'Update the fields and save to apply your changes.' : 'Add, edit, hide or reorder records on your website.'}</p></div><div className="admin-actions"><button className="admin-secondary" disabled={busy || loading} onClick={async () => { if (section && single.has(section) && singleDraft && JSON.stringify(singleDraft) !== JSON.stringify(data[section][0]) && !window.confirm('Discard unsaved changes?')) return; try { await onRefresh(); notify('Content refreshed.'); } catch (e) { notify(e.message, 'error'); } }}><FiRefreshCw /> {loading ? 'Loading…' : 'Refresh'}</button>{tab === 'overview' ? <button className="admin-primary" onClick={() => downloadBackup(data)}><FiDownload /> Backup JSON</button> : !single.has(tab) ? <button className="admin-primary" onClick={() => openEdit(tab, -1)} disabled={busy}><FiPlus /> Add record</button> : <button className="admin-primary" disabled={busy || !singleDraft} onClick={async () => { try { await save(tab, [singleDraft]); } catch { } }}><FiSave /> {busy ? 'Saving…' : 'Save changes'}</button>}</div></div>
        {notice && <div className={'admin-alert toast ' + notice.kind} role="status">{notice.kind === 'success' ? <FiCheckCircle /> : <FiActivity />}<span>{notice.message}</span><button className="admin-icon" aria-label="Dismiss" onClick={() => setNotice(null)}><FiX /></button></div>}
        {tab === 'overview' ? <>
          <div className="welcome-banner"><div><p>PORTFOLIO MANAGEMENT</p><h2>Welcome back, Pawan!</h2><span>{modeLabel}</span></div><a href="/" className="admin-primary" target="_blank" rel="noreferrer">Preview website <FiExternalLink /></a></div>
          <div className="admin-stats">{stats.map(s => <button key={s.label} onClick={() => go(s.tab)} className="admin-stat"><span className={'stat-icon ' + s.color}><s.icon size={23} /></span><div><small>{s.label}</small><strong>{s.val}</strong></div><FiArrowRight className="stat-arrow" /></button>)}</div>
          <div className="dashboard-grid"><section className="admin-panel"><div className="panel-heading"><div><h3>Portfolio projects</h3><p>Quickly edit and preview your work.</p></div><button className="link-button" onClick={() => go('projects')}>All projects <FiArrowRight /></button></div><div className="overview-projects">{data.projects.slice(0, 5).map((row, index) => <button key={row.id} className="overview-project" onClick={() => openEdit('projects', index)}><Thumbnail row={row} /><span><b>{titleOf(row)}</b><small>{row.type || row.category || 'Project'}</small></span><Visibility row={row} /><FiEdit2 /></button>)}{!data.projects.length && <p className="admin-empty">No projects yet.</p>}</div></section><section className="admin-panel"><div className="panel-heading"><div><h3>Quick actions</h3><p>Frequently updated sections.</p></div></div><div className="quick-actions">{['hero', 'about', 'resume', 'skills', 'contact'].map(k => { const Meta = tabs[k]; return <button key={k} onClick={() => go(k)}><span><Meta.icon /></span><b>{Meta.label}</b><FiArrowRight /></button>; })}</div><div className="security-status"><FiShield /><div><b>Protected session</b><p>Your login session is verified.</p></div></div></section></div>
        </> : single.has(tab) ? <section className="admin-panel single-form"><div className="panel-heading"><div><h3>{tabs[tab].label} details</h3><p>{tab === 'resume' ? 'Resume uses the same profile, projects and education content.' : 'Use the fields below to edit this section.'}</p></div>{tab === 'resume' && <a className="admin-secondary" href="/resume" target="_blank" rel="noreferrer"><FiExternalLink /> Resume preview</a>}</div>{singleDraft && <form onSubmit={async e => { e.preventDefault(); try { await save(tab, [singleDraft]); } catch { } }}><EditForm section={tab} record={singleDraft} data={data} setRecord={setSingleDraft} /><div className="form-bottom"><button className="admin-primary" disabled={busy}><FiSave /> {busy ? 'Saving…' : 'Save changes'}</button></div></form>}</section> : <section className="admin-panel"><div className="panel-heading list-toolbar"><div><h3>{tabs[tab].label} list <span className="count-chip">{current.length}</span></h3><p>Published records appear on the public website.</p></div><div className="admin-actions"><label className="admin-search"><FiSearch /><input aria-label="Search records" placeholder="Search records…" value={search} onChange={e => setSearch(e.target.value)} /></label><label className="admin-secondary import-label"><FiUpload /> Import section<input type="file" accept=".json,application/json" disabled={busy} onChange={e => { importSection(e.target.files[0]); e.target.value = ''; }} /></label></div></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Name</th><th>Status</th><th>Order</th><th className="align-right">Actions</th></tr></thead><tbody>{filtered.map(({ row, index }) => <tr key={row.id}><td><button className="table-name" onClick={() => openEdit(tab, index)}><Thumbnail row={row} Icon={tabs[tab].icon} /><span><b>{titleOf(row)}</b><small>{descriptionOf(row) || 'Portfolio content'}</small></span></button></td><td><Visibility row={row} /></td><td><div className="order-buttons"><button className="admin-icon" title="Move up" aria-label={'Move ' + titleOf(row) + ' up'} disabled={busy || index === 0} onClick={() => move(tab, index, -1)}><FiArrowUp /></button><button className="admin-icon" title="Move down" aria-label={'Move ' + titleOf(row) + ' down'} disabled={busy || index === current.length - 1} onClick={() => move(tab, index, 1)}><FiArrowDown /></button></div></td><td><div className="table-actions"><button className="admin-icon" title={visible(row) ? 'Hide' : 'Publish'} aria-label={visible(row) ? 'Hide ' + titleOf(row) : 'Publish ' + titleOf(row)} disabled={busy} onClick={() => toggle(tab, index)}>{visible(row) ? <FiEye /> : <FiEyeOff />}</button><button className="admin-icon" title="Edit" aria-label={'Edit ' + titleOf(row)} onClick={() => openEdit(tab, index)} disabled={busy}><FiEdit2 /></button><button className="admin-icon danger" title="Delete" aria-label={'Delete ' + titleOf(row)} disabled={busy} onClick={() => remove(tab, index)}><FiTrash2 /></button></div></td></tr>)}</tbody></table>{!filtered.length && <div className="admin-empty">No matching records.</div>}</div></section>}
        <footer className="admin-footer">Pawan Portfolio CMS <span>{'Changes are saved to Google Sheets.'}</span></footer>
      </div></div>
    <datalist id="asset-list">{Object.keys(images).map(name => <option key={name} value={'asset:' + name} />)}</datalist>
    {edit && <EditModal key={edit.section + ':' + edit.index} edit={edit} data={data} onClose={() => setEdit(null)} onSave={saveModal} busy={busy} />}
  </main>;
}
export default function Admin() {
  const [state, setState] = useState('checking'), [mode, setMode] = useState(''), [email, setEmail] = useState(''), [data, setData] = useState(null), [revisions, setRevisions] = useState({}), [error, setError] = useState(''), [loading, setLoading] = useState(false);
  const reset = message => { setData(null); setRevisions({}); setEmail(''); setError(message || ''); setState('login'); };
  async function load() { setLoading(true); try { const result = await api('load'); setData(result.data); setRevisions(result.revisions); setMode(result.mode); setEmail(result.email); setState('dashboard'); return result; } catch (e) { if (e.status === 401) reset(e.message); throw e; } finally { setLoading(false); } }
  useEffect(() => { let alive = true; (async () => { try { const result = await api('status'); if (!alive) return; setMode(result.mode); if (result.authenticated) { await load(); } else setState('login'); } catch (e) { if (alive) reset(e.message); } })(); return () => { alive = false; }; }, []);
  async function signedIn(result) { setMode(result.mode); setEmail(result.email); setError(''); setState('checking'); try { await load(); } catch (e) { reset(e.message); } }
  async function commit(section, rows, revision) { try { const result = await api('saveSection', { section, rows, revision }); setData(prev => ({ ...prev, [section]: result.data })); setRevisions(prev => ({ ...prev, [section]: result.revision })); return result; } catch (e) { if (e.status === 401) reset(e.message); throw e; } }
  async function logout() { try { await api('logout'); reset(''); } catch (e) { window.alert('Could not end the server session. Please retry.'); } }
  if (state === 'checking') return <div className="admin-loading"><span className="admin-spinner" /><b>Loading secure workspace…</b></div>;
  if (state !== 'dashboard' || !data) return <Login mode={mode} initialError={error} onLogin={signedIn} />;
  return <Dashboard data={data} revisions={revisions} mode={mode} email={email} commit={commit} onLogout={logout} onRefresh={load} loading={loading} />;
}
