import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, NavLink, Link } from 'react-router-dom';
import './AdminLayout.css';

const navItems = [
  { to: '/admin', end: true, label: 'Overview', icon: 'grid' },
  { to: '/admin/products', label: 'Products', icon: 'box', permission: 'inventory' },
  { to: '/admin/inventory', label: 'Inventory', icon: 'layers', permission: 'inventory' },
  { to: '/admin/orders', label: 'Orders', icon: 'receipt' },
  { to: '/admin/customers', label: 'Customers', icon: 'users', superAdmin: true },
  { to: '/admin/content', label: 'Content', icon: 'file' },
  { to: '/admin/discounts', label: 'Discounts', icon: 'tag' },
  { to: '/admin/reviews', label: 'Reviews', icon: 'star' },
  { to: '/admin/reports', label: 'Reports', icon: 'chart', superAdmin: true },
];

function NavIcon({ name }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></>,
    box: <><path d="M21 8l-9-5-9 5 9 5 9-5z" /><path d="M3 8v8l9 5 9-5V8" /><path d="M12 13v8" /></>,
    layers: <><path d="M12 2l9 5-9 5-9-5 9-5z" /><path d="M3 12l9 5 9-5" /><path d="M3 17l9 5 9-5" /></>,
    receipt: <><path d="M6 2v20l3-2 3 2 3-2 3 2V2l-3 2-3-2-3 2-3-2z" /><path d="M9 9h6M9 13h6" /></>,
    users: <><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" /></>,
    file: <><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    tag: <><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" /><circle cx="7" cy="7" r="1" /></>,
    star: <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />,
    chart: <><path d="M3 3v18h18" /><path d="M7 16l4-5 4 3 5-7" /></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>;
}

export default function AdminLayout() {
  const [auth, setAuth] = useState('loading');
  const [sessionInfo, setSessionInfo] = useState({ role: 'admin', permissions: [] });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/admin/me')
      .then((r) => r.json())
      .then((data) => {
        if (data.authenticated) {
          setSessionInfo({ role: data.role || 'admin', permissions: data.permissions || [] });
          setAuth('yes');
        } else {
          setAuth('no');
        }
      })
      .catch(() => setAuth('no'));
  }, []);

  async function login(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSessionInfo({ role: data.role || 'admin', permissions: data.permissions || [] });
        setAuth('yes');
      } else {
        setError(data.error || 'Invalid administrator credentials');
      }
    } catch (err) {
      setError(err.message || 'Connection error');
    }
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuth('no');
    navigate('/admin');
  }

  if (auth === 'loading') {
    return (
        <div className="admin-app admin-loading">
          <div className="admin-loading-mark">KV</div>
          <span>Authenticating console access</span>
      </div>
    );
  }

  if (auth === 'no') {
    return (
        <div className="admin-app admin-login">
          <div className="admin-login-brand">
            <Link to="/" className="admin-wordmark">KITVERSE</Link>
            <span>Operations</span>
          </div>
          <main className="admin-login-panel">
            <div className="admin-login-heading">
              <span className="admin-eyebrow">Private console</span>
              <h1>Sign in to manage the store</h1>
              <p>Orders, stock, customers and fulfilment.</p>
            </div>
            {error && <div className="admin-alert" role="alert">{error}</div>}
            <form onSubmit={login} className="admin-login-form">
              <label htmlFor="adminEmail">
                <span>Email</span>
                <input id="adminEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
              </label>
              <label htmlFor="adminPass">
                <span>Password</span>
                <input id="adminPass" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
              </label>
              <button type="submit" className="admin-primary">Open console</button>
            </form>
            <Link className="admin-back-link" to="/">← Back to storefront</Link>
          </main>
        </div>
    );
  }

  return (
    <div className="admin-app admin-shell">
      <aside className="admin-rail" aria-label="Admin navigation">
        <Link to="/admin" className="admin-mark" aria-label="KITVERSE overview">KV</Link>
        <nav className="admin-nav">
          {navItems
            .filter((item) => {
              if (sessionInfo.role === 'admin') return true;
              if (item.superAdmin) return false;
              if (item.permission) return sessionInfo.permissions.includes(item.permission);
              return true;
            })
            .map((item) => (
            <NavLink
              key={item.to}
              end={item.end}
              to={item.to}
              className={({ isActive }) => `admin-nav-item${isActive ? ' is-active' : ''}`}
              title={item.label}
              aria-label={item.label}
            >
              <NavIcon name={item.icon} />
            </NavLink>
          ))}
        </nav>
        <div className="admin-rail-footer">
          <a href="/" target="_blank" rel="noopener noreferrer" className="admin-nav-item" title="View storefront" aria-label="View storefront">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h7v7M10 14L21 3M21 14v5a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h5" /></svg>
          </a>
          <button type="button" onClick={logout} className="admin-nav-item" title="Log out" aria-label="Log out">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 17l5-5-5-5M15 12H3M21 3v18" /></svg>
          </button>
        </div>
      </aside>
      <section className="admin-workspace">
        <header className="admin-topbar">
          <div>
            <strong>KITVERSE</strong>
            <span>Operations console</span>
          </div>
          <div className="admin-status"><i /> All systems connected</div>
        </header>
        <main className="admin-main">
          <Outlet context={sessionInfo} />
        </main>
      </section>
    </div>
  );
}
