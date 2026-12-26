import { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Papa from 'papaparse';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const normalizedApiBaseUrl = configuredApiBaseUrl.replace(/\/+$/, '');
const API_URL = normalizedApiBaseUrl.endsWith('/api') ? `${normalizedApiBaseUrl}/auth` : `${normalizedApiBaseUrl}/api/auth`;
const USERNAME_KEY = 'authDemoUsername';
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CHART_COLORS = ['#76a7ff', '#5ee1a7', '#c4aeff', '#ffb86b', '#ff8fa3', '#72d4e8'];

function LogoMark() { return <span className="brand-mark" aria-hidden="true">A</span>; }
function Brand() { return <div className="brand"><LogoMark /><span>Auth Demo</span></div>; }

function WelcomeModal({ username, onClose }) {
  return <div className="modal-backdrop" role="presentation" onClick={onClose}><section className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-modal-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" type="button" aria-label="Close welcome message" onClick={onClose}>×</button><div className="celebration-icon" aria-hidden="true">🎉</div><p className="eyebrow">SIGN IN COMPLETE</p><h2 id="welcome-modal-title">Welcome, {username}!</h2><p>You've logged in successfully.</p><button className="modal-continue" type="button" onClick={onClose}>Continue</button></section></div>;
}

function InfoCard({ icon, label, value, accent }) { return <article className="info-card"><div className={`info-icon ${accent}`} aria-hidden="true">{icon}</div><div><p>{label}</p><strong>{value}</strong></div></article>; }

function Welcome({ username, onLogout, showPopup, onClosePopup }) {
  const navigate = useNavigate();
  return <main className="dashboard-shell"><nav className="top-nav" aria-label="Main navigation"><Brand /><div className="nav-actions"><span className="username-pill"><span className="avatar" aria-hidden="true">{username.charAt(0).toUpperCase()}</span>{username}</span><button className="logout-button" type="button" onClick={onLogout}><span aria-hidden="true">↪</span> Logout</button></div></nav><section className="dashboard-content"><div className="hero-card"><div className="hero-orb hero-orb-one" aria-hidden="true" /><div className="hero-orb hero-orb-two" aria-hidden="true" /><div className="hero-copy"><span className="hero-kicker"><span className="status-dot" aria-hidden="true" /> MEMBER DASHBOARD</span><h1>Welcome, <span>{username}!</span></h1><p>You are successfully signed in to Auth Demo.</p></div><div className="authenticated-badge"><span className="status-dot" aria-hidden="true" /> Authenticated</div></div><button className="dashboard-launch" type="button" onClick={() => navigate('/dashboard')}>Load Sales Dashboard</button><div className="section-heading"><div><p className="eyebrow">YOUR ACCOUNT</p><h2>Everything looks good.</h2></div><span className="secure-label">Protected session</span></div><div className="info-grid"><InfoCard icon="✓" label="Session status" value="Active" accent="green" /><InfoCard icon="@" label="Account" value={username} accent="blue" /><InfoCard icon="⌁" label="Auth method" value="BCrypt + Spring Boot API" accent="purple" /></div><p className="dashboard-footer">Frontend → Spring Boot API → MySQL</p></section>{showPopup && <WelcomeModal username={username} onClose={onClosePopup} />}</main>;
}

function Login({ username, setUsername }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', password: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  if (username) return <Navigate to="/welcome" replace />;
  const updateField = (event) => { setForm({ ...form, [event.target.name]: event.target.value }); setStatus({ type: '', text: '' }); };
  async function submit(event) {
    event.preventDefault(); setLoading(true); setStatus({ type: '', text: '' });
    try {
      const response = await fetch(`${API_URL}/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Request failed');
      if (mode === 'login') { const signedInUsername = data.username || form.username; sessionStorage.setItem(USERNAME_KEY, signedInUsername); setUsername(signedInUsername); navigate('/welcome'); }
      else { setStatus({ type: 'success', text: `${data.message}. Welcome, ${data.username}!` }); setForm({ username: '', password: '' }); }
    } catch (error) { setStatus({ type: 'error', text: error.message || 'Could not reach the backend' }); } finally { setLoading(false); }
  }
  return <main className="page-shell"><section className="auth-card"><Brand /><p className="eyebrow">AUTH DEMO</p><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1><p className="subtitle">{mode === 'login' ? 'Sign in to continue.' : 'Register securely with a BCrypt-protected password.'}</p><div className="tabs" role="tablist"><button className={mode === 'login' ? 'active' : ''} type="button" onClick={() => setMode('login')}>Login</button><button className={mode === 'register' ? 'active' : ''} type="button" onClick={() => setMode('register')}>Register</button></div><form onSubmit={submit}><label htmlFor="username">Username</label><input id="username" name="username" value={form.username} onChange={updateField} maxLength="50" required placeholder="your username" /><label htmlFor="password">Password</label><input id="password" name="password" type="password" value={form.password} onChange={updateField} required placeholder="your password" /><button className="submit" type="submit" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}</button></form>{status.text && <p className={`status ${status.type}`}>{status.text}</p>}<p className="footnote">Frontend → Spring Boot API → MySQL</p></section></main>;
}

function parseOrderDate(value) {
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) return parsed;
  const parts = String(value || '').trim().split(/[/-]/).map(Number);
  if (parts.length === 3 && parts.every(Number.isFinite)) { const [month, day, year] = parts; const fallback = new Date(year, month - 1, day); if (!Number.isNaN(fallback.getTime())) return fallback; }
  return null;
}

function normalizeRow(row) {
  const date = parseOrderDate(row['Order Date']);
  const year = date ? date.getFullYear() : null;
  const month = date ? date.getMonth() + 1 : null;
  const toNumber = (value) => Number.isFinite(Number(value)) ? Number(value) : 0;
  return { orderId: String(row['Order ID'] || '').trim(), orderDate: date, dateKey: date ? date.toISOString().slice(0, 10) : 'Unknown', year, month, region: String(row.Region || '').trim() || 'Unknown', segment: String(row.Segment || '').trim() || 'Unknown', category: String(row.Category || '').trim() || 'Unknown', subCategory: String(row['Sub-Category'] || '').trim() || 'Unknown', sales: toNumber(row.Sales), profit: toNumber(row.Profit), quantity: toNumber(row.Quantity) };
}

function money(value) { return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value || 0); }
function number(value) { return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value || 0); }
function percentage(value) { return `${(value || 0).toFixed(1)}%`; }
function groupRows(rows, key) { const groups = new Map(); rows.forEach((row) => { const groupKey = key(row); const current = groups.get(groupKey) || { name: groupKey, sales: 0, profit: 0 }; current.sales += row.sales; current.profit += row.profit; groups.set(groupKey, current); }); return [...groups.values()]; }

function FilterSelect({ label, value, options, onChange, labels = {} }) { return <label className="filter-select">{label}<select value={value} onChange={(event) => onChange(event.target.value)}><option value="All">All</option>{options.map((option) => <option key={option} value={option}>{labels[option] || option}</option>)}</select></label>; }
function KpiCard({ label, value, accent }) { return <article className={`kpi-card ${accent}`}><span>{label}</span><strong>{value}</strong></article>; }
function EmptyState() { return <div className="empty-state">No sales rows match the selected filters.</div>; }
function ChartCard({ title, children, wide = false }) { return <article className={`chart-card${wide ? ' chart-wide' : ''}`}><h3>{title}</h3>{children}</article>; }

function OverviewTab({ data, totals }) {
  return <><div className="kpi-grid"><KpiCard label="Total Sales" value={money(totals.sales)} accent="blue" /><KpiCard label="Total Profit" value={money(totals.profit)} accent="green" /><KpiCard label="Order Count" value={number(totals.orderCount)} accent="purple" /><KpiCard label="Profit Margin" value={percentage(totals.margin)} accent="orange" /></div>{data.length === 0 ? <EmptyState /> : <div className="chart-grid"><ChartCard title="Sales & Profit by Year / Month" wide><ResponsiveContainer width="100%" height={300}><LineChart data={totals.monthTrend}><CartesianGrid strokeDasharray="3 3" stroke="#2b4163" /><XAxis dataKey="name" stroke="#8ca0be" /><YAxis stroke="#8ca0be" tickFormatter={(value) => `$${Math.round(value / 1000)}k`} /><Tooltip contentStyle={{ background: '#14233b', border: '1px solid #38547d', color: '#fff' }} formatter={(value) => money(value)} /><Legend /><Line type="monotone" dataKey="sales" name="Sales" stroke="#76a7ff" strokeWidth={3} dot={false} /><Line type="monotone" dataKey="profit" name="Profit" stroke="#5ee1a7" strokeWidth={3} dot={false} /></LineChart></ResponsiveContainer></ChartCard><ChartCard title="Sales by Region"><ResponsiveContainer width="100%" height={280}><BarChart data={totals.regions} layout="vertical" margin={{ left: 10, right: 20 }}><CartesianGrid strokeDasharray="3 3" stroke="#2b4163" /><XAxis type="number" stroke="#8ca0be" tickFormatter={(value) => `$${Math.round(value / 1000)}k`} /><YAxis type="category" dataKey="name" width={65} stroke="#8ca0be" /><Tooltip contentStyle={{ background: '#14233b', border: '1px solid #38547d', color: '#fff' }} formatter={(value) => money(value)} /><Bar dataKey="sales" name="Sales" fill="#76a7ff" radius={[0, 5, 5, 0]} /></BarChart></ResponsiveContainer></ChartCard><ChartCard title="Sales by Category"><ResponsiveContainer width="100%" height={280}><PieChart><Pie data={totals.categories} dataKey="sales" nameKey="name" innerRadius={62} outerRadius={100} paddingAngle={3}>{totals.categories.map((entry, index) => <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}</Pie><Tooltip contentStyle={{ background: '#14233b', border: '1px solid #38547d', color: '#fff' }} formatter={(value) => money(value)} /><Legend /></PieChart></ResponsiveContainer></ChartCard></div>}</>;
}

function AnalysisTab({ data, totals }) {
  if (data.length === 0) return <EmptyState />;
  return <div className="chart-grid"><ChartCard title="Order-date Sales & Profit Trend" wide><ResponsiveContainer width="100%" height={320}><LineChart data={totals.dailyTrend}><CartesianGrid strokeDasharray="3 3" stroke="#2b4163" /><XAxis dataKey="name" stroke="#8ca0be" minTickGap={30} /><YAxis stroke="#8ca0be" tickFormatter={(value) => `$${Math.round(value / 1000)}k`} /><Tooltip contentStyle={{ background: '#14233b', border: '1px solid #38547d', color: '#fff' }} formatter={(value) => money(value)} /><Legend /><Line type="monotone" dataKey="sales" name="Sales" stroke="#76a7ff" strokeWidth={3} dot={false} /><Line type="monotone" dataKey="profit" name="Profit" stroke="#5ee1a7" strokeWidth={3} dot={false} /></LineChart></ResponsiveContainer></ChartCard><ChartCard title="Sales & Profit by Sub-Category" wide><ResponsiveContainer width="100%" height={Math.max(320, totals.subCategories.length * 34)}><BarChart data={totals.subCategories} layout="vertical" margin={{ left: 20, right: 25 }}><CartesianGrid strokeDasharray="3 3" stroke="#2b4163" /><XAxis type="number" stroke="#8ca0be" tickFormatter={(value) => `$${Math.round(value / 1000)}k`} /><YAxis type="category" dataKey="name" width={105} stroke="#8ca0be" tick={{ fontSize: 12 }} /><Tooltip contentStyle={{ background: '#14233b', border: '1px solid #38547d', color: '#fff' }} formatter={(value) => money(value)} /><Legend /><Bar dataKey="sales" name="Sales" fill="#76a7ff" radius={[0, 4, 4, 0]} /><Bar dataKey="profit" name="Profit" fill="#5ee1a7" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer></ChartCard></div>;
}

function InsightsTab({ data, totals }) { if (data.length === 0) return <EmptyState />; return <div className="insights-grid"><KpiCard label="Top Region by Sales" value={totals.regions[0]?.name || '—'} accent="blue" /><KpiCard label="Top Category by Sales" value={totals.categories[0]?.name || '—'} accent="purple" /><KpiCard label="Most Profitable Sub-Category" value={totals.subCategoriesByProfit[0]?.name || '—'} accent="green" /><KpiCard label="Overall Profit Margin" value={percentage(totals.margin)} accent="orange" /></div>; }

function SalesDashboard({ username, onLogout }) {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loadState, setLoadState] = useState({ loading: true, error: '' });
  const [tab, setTab] = useState('Overview');
  const [filters, setFilters] = useState({ year: 'All', month: 'All', region: 'All', segment: 'All', category: 'All' });
  useEffect(() => { Papa.parse('/superstore.csv', { download: true, header: true, skipEmptyLines: true, transformHeader: (header) => header.trim(), complete: (results) => { setRows(results.data.map(normalizeRow)); setLoadState({ loading: false, error: '' }); }, error: (error) => setLoadState({ loading: false, error: error.message || 'Could not load sales data.' }) }); }, []);
  const options = useMemo(() => ({ years: [...new Set(rows.map((row) => row.year).filter(Boolean))].sort((a, b) => a - b).map(String), months: [...new Set(rows.map((row) => row.month).filter(Boolean))].sort((a, b) => a - b).map((month) => String(month)), regions: [...new Set(rows.map((row) => row.region))].sort(), segments: [...new Set(rows.map((row) => row.segment))].sort(), categories: [...new Set(rows.map((row) => row.category))].sort() }), [rows]);
  const filteredRows = useMemo(() => rows.filter((row) => (filters.year === 'All' || String(row.year) === filters.year) && (filters.month === 'All' || String(row.month) === filters.month) && (filters.region === 'All' || row.region === filters.region) && (filters.segment === 'All' || row.segment === filters.segment) && (filters.category === 'All' || row.category === filters.category)), [rows, filters]);
  const totals = useMemo(() => { const sales = filteredRows.reduce((sum, row) => sum + row.sales, 0); const profit = filteredRows.reduce((sum, row) => sum + row.profit, 0); const orderCount = new Set(filteredRows.map((row) => row.orderId).filter(Boolean)).size; const monthTrend = groupRows(filteredRows.filter((row) => row.year && row.month), (row) => `${row.year}-${String(row.month).padStart(2, '0')}`).sort((a, b) => a.name.localeCompare(b.name)).map((group) => ({ ...group, name: `${MONTH_NAMES[Number(group.name.slice(5)) - 1]} ${group.name.slice(0, 4)}` })); const dailyTrend = groupRows(filteredRows.filter((row) => row.dateKey !== 'Unknown'), (row) => row.dateKey).sort((a, b) => a.name.localeCompare(b.name)); const regions = groupRows(filteredRows, (row) => row.region).sort((a, b) => b.sales - a.sales); const categories = groupRows(filteredRows, (row) => row.category).sort((a, b) => b.sales - a.sales); const subCategories = groupRows(filteredRows, (row) => row.subCategory).sort((a, b) => b.sales - a.sales); return { sales, profit, orderCount, margin: sales ? (profit / sales) * 100 : 0, monthTrend, dailyTrend, regions, categories, subCategories, subCategoriesByProfit: [...subCategories].sort((a, b) => b.profit - a.profit) }; }, [filteredRows]);
  const setFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }));
  const resetFilters = () => setFilters({ year: 'All', month: 'All', region: 'All', segment: 'All', category: 'All' });
  return <main className="analytics-shell"><aside className="analytics-rail"><Brand /><p className="rail-label">SALES ANALYTICS</p><nav>{['Overview', 'Analysis', 'Insights'].map((item) => <button className={tab === item ? 'active' : ''} type="button" key={item} onClick={() => setTab(item)}>{item}</button>)}</nav></aside><section className="analytics-main"><header className="analytics-header"><div><p className="eyebrow">AUTH DEMO / SALES</p><h1>Welcome, {username}</h1></div><div className="analytics-actions"><button className="secondary-button" type="button" onClick={() => navigate('/welcome')}>Back to Welcome</button><button className="logout-button" type="button" onClick={onLogout}>↪ Logout</button></div></header><div className="filters-panel"><FilterSelect label="Year" value={filters.year} options={options.years} onChange={(value) => setFilter('year', value)} /><FilterSelect label="Month" value={filters.month} options={options.months} labels={Object.fromEntries(options.months.map((month) => [month, MONTH_NAMES[Number(month) - 1]]))} onChange={(value) => setFilter('month', value)} /><FilterSelect label="Region" value={filters.region} options={options.regions} onChange={(value) => setFilter('region', value)} /><FilterSelect label="Segment" value={filters.segment} options={options.segments} onChange={(value) => setFilter('segment', value)} /><FilterSelect label="Category" value={filters.category} options={options.categories} onChange={(value) => setFilter('category', value)} /><button className="reset-button" type="button" onClick={resetFilters}>Reset Filters</button></div>{loadState.loading && <div className="loading-state">Loading sales data…</div>}{loadState.error && <p className="status error inline-error">{loadState.error}</p>}{!loadState.loading && !loadState.error && <section className="tab-content"><div className="tab-title"><p className="eyebrow">{tab.toUpperCase()}</p><h2>{tab === 'Overview' ? 'Performance at a glance' : tab === 'Analysis' ? 'Explore sales performance' : 'What the data tells us'}</h2></div>{tab === 'Overview' && <OverviewTab data={filteredRows} totals={totals} />}{tab === 'Analysis' && <AnalysisTab data={filteredRows} totals={totals} />}{tab === 'Insights' && <InsightsTab data={filteredRows} totals={totals} />}</section>}</section></main>;
}

function ProtectedRoute({ username, children }) { return username ? children : <Navigate to="/" replace />; }

function App() {
  const [username, setUsername] = useState(() => sessionStorage.getItem(USERNAME_KEY) || '');
  const [showWelcomePopup, setShowWelcomePopup] = useState(false);
  const logout = () => { sessionStorage.removeItem(USERNAME_KEY); setUsername(''); setShowWelcomePopup(false); };
  return <Routes><Route path="/" element={<Login username={username} setUsername={(value) => { setUsername(value); setShowWelcomePopup(true); }} />} /><Route path="/welcome" element={<ProtectedRoute username={username}><Welcome username={username} onLogout={logout} showPopup={showWelcomePopup} onClosePopup={() => setShowWelcomePopup(false)} /></ProtectedRoute>} /><Route path="/dashboard" element={<ProtectedRoute username={username}><SalesDashboard username={username} onLogout={logout} /></ProtectedRoute>} /><Route path="*" element={<Navigate to={username ? '/welcome' : '/'} replace />} /></Routes>;
}

export default App;
