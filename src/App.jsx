import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import HostEvent from './pages/HostEvent';
import AdminDashboard from './pages/AdminDashboard';
import { ShieldCheck, PlusCircle, Calendar, ArrowRight, ExternalLink } from 'lucide-react';

function Logo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <img 
        src="/logo.png" 
        alt="Fermah Logo" 
        style={{ 
          width: '36px', 
          height: '36px', 
          borderRadius: '8px', 
          objectFit: 'contain',
          filter: 'drop-shadow(0 0 10px rgba(0, 242, 195, 0.4))'
        }} 
      />
      <span style={{ 
        fontFamily: "'Space Grotesk', sans-serif", 
        fontSize: '1.45rem', 
        fontWeight: '800', 
        letterSpacing: '1.5px',
        color: '#FFFFFF' 
      }}>
        FERMAH
      </span>
    </div>
  );
}

function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleAdminClick = () => {
    const session = localStorage.getItem('fermah_admin_session');
    if (session) {
      navigate('/admin/dashboard');
    } else {
      navigate('/admin/login');
    }
  };

  return (
    <nav className="nav">
      <div className="container nav-container">
        <Link to="/" className="brand-logo-wrap">
          <Logo />
        </Link>
        
        <div className="nav-links">
          <Link to="/" className="nav-link" style={{ color: location.pathname === '/' ? 'var(--brand-cyan)' : 'var(--text-secondary)' }}>
            <Calendar size={15} /> Events
          </Link>
          <Link to="/host-event" className="nav-link" style={{ color: location.pathname === '/host-event' ? 'var(--brand-cyan)' : 'var(--text-secondary)' }}>
            <PlusCircle size={15} /> Host Event
          </Link>
          <a href="https://docs.fermah.xyz" target="_blank" rel="noreferrer" className="nav-link">
            Docs <ExternalLink size={13} style={{ opacity: 0.7 }} />
          </a>
          <button 
            className="btn btn-primary" 
            style={{ padding: '0.45rem 1.1rem', fontSize: '0.85rem' }} 
            onClick={handleAdminClick}
          >
            <ShieldCheck size={14} /> Admin
          </button>
        </div>
      </div>
    </nav>
  );
}

function AdminLogin() {
  const navigate = useNavigate();

  // Auto-redirect if already logged in (Persistent Session)
  useEffect(() => {
    const session = localStorage.getItem('fermah_admin_session');
    if (session) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [navigate]);
  
  const handleLogin = (e) => {
    e.preventDefault();
    const user = e.target.username.value.trim();
    const pass = e.target.password.value.trim();
    
    const validUser = import.meta.env.VITE_ADMIN_USER || 'admin';
    const validPass = import.meta.env.VITE_ADMIN_PASS || 'fermah2026';

    if (user === validUser && pass === validPass) {
      // Store persistent session indefinitely until cache is cleared
      localStorage.setItem('fermah_admin_session', JSON.stringify({
        authenticated: true,
        user: validUser,
        timestamp: Date.now()
      }));
      navigate('/admin/dashboard', { replace: true });
    } else {
      alert('Invalid credentials. Default is admin / fermah2026 (or configure VITE_ADMIN_USER & VITE_ADMIN_PASS).');
    }
  };

  return (
    <div className="container" style={{ paddingTop: '5rem', paddingBottom: '5rem', maxWidth: '440px' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="hero-tag" style={{ margin: '0 auto 1rem auto' }}>FERMAH • CONTROL PORTAL</div>
          <h2 style={{ fontSize: '1.9rem', color: '#FFFFFF', marginBottom: '0.5rem' }}>Admin Access</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Sign in to manage and broadcast Fermah protocol events.</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input name="username" className="form-control" placeholder="admin" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input name="password" type="password" className="form-control" placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn btn-solid-cyan" style={{ width: '100%', marginTop: '1rem', padding: '0.8rem' }}>
            Authenticate <ArrowRight size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Navigation />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/host-event" element={<HostEvent />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
