import { useEffect, useState } from 'react';

const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const normalizedApiBaseUrl = configuredApiBaseUrl.replace(/\/+$/, '');
const API_URL = normalizedApiBaseUrl.endsWith('/api')
  ? `${normalizedApiBaseUrl}/auth`
  : `${normalizedApiBaseUrl}/api/auth`;
const USERNAME_KEY = 'authDemoUsername';

function getRoute() {
  return window.location.hash === '#/welcome' ? 'welcome' : 'login';
}

function LogoMark() {
  return <span className="brand-mark" aria-hidden="true">A</span>;
}

function Brand() {
  return <div className="brand"><LogoMark /><span>Auth Demo</span></div>;
}

function WelcomeModal({ username, onClose }) {
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-modal-title" onClick={(event) => event.stopPropagation()}>
        <button className="modal-close" type="button" aria-label="Close welcome message" onClick={onClose}>×</button>
        <div className="celebration-icon" aria-hidden="true">🎉</div>
        <p className="eyebrow">SIGN IN COMPLETE</p>
        <h2 id="welcome-modal-title">Welcome, {username}!</h2>
        <p>You've logged in successfully.</p>
        <button className="modal-continue" type="button" onClick={onClose}>Continue</button>
      </section>
    </div>
  );
}

function InfoCard({ icon, label, value, accent }) {
  return <article className="info-card"><div className={`info-icon ${accent}`} aria-hidden="true">{icon}</div><div><p>{label}</p><strong>{value}</strong></div></article>;
}

function Welcome({ username, onLogout, showPopup, onClosePopup }) {
  return (
    <main className="dashboard-shell">
      <nav className="top-nav" aria-label="Main navigation">
        <Brand />
        <div className="nav-actions">
          <span className="username-pill"><span className="avatar" aria-hidden="true">{username.charAt(0).toUpperCase()}</span>{username}</span>
          <button className="logout-button" type="button" onClick={onLogout}><span aria-hidden="true">↪</span> Logout</button>
        </div>
      </nav>
      <section className="dashboard-content">
        <div className="hero-card">
          <div className="hero-orb hero-orb-one" aria-hidden="true" /><div className="hero-orb hero-orb-two" aria-hidden="true" />
          <div className="hero-copy"><span className="hero-kicker"><span className="status-dot" aria-hidden="true" /> MEMBER DASHBOARD</span><h1>Welcome back, <span>{username}!</span></h1><p>You are successfully signed in to Auth Demo.</p></div>
          <div className="authenticated-badge"><span className="status-dot" aria-hidden="true" /> Authenticated</div>
        </div>
        <div className="section-heading"><div><p className="eyebrow">YOUR ACCOUNT</p><h2>Everything looks good.</h2></div><span className="secure-label">Protected session</span></div>
        <div className="info-grid"><InfoCard icon="✓" label="Session status" value="Active" accent="green" /><InfoCard icon="@" label="Account" value={username} accent="blue" /><InfoCard icon="⌁" label="Auth method" value="BCrypt + Spring Boot API" accent="purple" /></div>
        <p className="dashboard-footer">Frontend → Spring Boot API → MySQL</p>
      </section>
      {showPopup && <WelcomeModal username={username} onClose={onClosePopup} />}
    </main>
  );
}

function App() {
  const [route, setRoute] = useState(getRoute);
  const [username, setUsername] = useState(() => localStorage.getItem(USERNAME_KEY) || '');
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ username: '', password: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const [showWelcomePopup, setShowWelcomePopup] = useState(false);

  useEffect(() => { const handleHashChange = () => setRoute(getRoute()); window.addEventListener('hashchange', handleHashChange); return () => window.removeEventListener('hashchange', handleHashChange); }, []);
  useEffect(() => { if (route === 'welcome' && !username) window.location.hash = '#/login'; }, [route, username]);
  const goTo = (nextRoute) => { window.location.hash = `#/${nextRoute}`; };
  const logout = () => { localStorage.removeItem(USERNAME_KEY); setUsername(''); setShowWelcomePopup(false); setStatus({ type: '', text: '' }); setForm({ username: '', password: '' }); goTo('login'); };
  const updateField = (event) => { setForm({ ...form, [event.target.name]: event.target.value }); setStatus({ type: '', text: '' }); };

  async function submit(event) {
    event.preventDefault(); setLoading(true); setStatus({ type: '', text: '' });
    try {
      const response = await fetch(`${API_URL}/${mode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Request failed');
      if (mode === 'login') { const signedInUsername = data.username || form.username; localStorage.setItem(USERNAME_KEY, signedInUsername); setUsername(signedInUsername); setShowWelcomePopup(true); goTo('welcome'); }
      else { setStatus({ type: 'success', text: `${data.message}. Welcome, ${data.username}!` }); setForm({ username: '', password: '' }); }
    } catch (error) { setStatus({ type: 'error', text: error.message || 'Could not reach the backend' }); } finally { setLoading(false); }
  }

  if (route === 'welcome' && username) return <Welcome username={username} onLogout={logout} showPopup={showWelcomePopup} onClosePopup={() => setShowWelcomePopup(false)} />;
  return (
    <main className="page-shell"><section className="auth-card"><Brand /><p className="eyebrow">AUTH DEMO</p><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1><p className="subtitle">{mode === 'login' ? 'Sign in to continue.' : 'Register securely with a BCrypt-protected password.'}</p>
      <div className="tabs" role="tablist"><button className={mode === 'login' ? 'active' : ''} type="button" onClick={() => setMode('login')}>Login</button><button className={mode === 'register' ? 'active' : ''} type="button" onClick={() => setMode('register')}>Register</button></div>
      <form onSubmit={submit}><label htmlFor="username">Username</label><input id="username" name="username" value={form.username} onChange={updateField} maxLength="50" required placeholder="your username" /><label htmlFor="password">Password</label><input id="password" name="password" type="password" value={form.password} onChange={updateField} required placeholder="your password" /><button className="submit" type="submit" disabled={loading}>{loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}</button></form>
      {status.text && <p className={`status ${status.type}`}>{status.text}</p>}<p className="footnote">Frontend → Spring Boot API → MySQL</p>
    </section></main>
  );
}

export default App;
