import React, { useState } from 'react';

const AdminAuth = ({ onLoginSuccess, apiBaseUrl }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);

    const endpoint = isLogin ? `${apiBaseUrl}/api/admin/login` : `${apiBaseUrl}/api/admin/signup`;
    const payload = isLogin 
      ? { username, password }
      : { username, email, password, full_name: fullName };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Authentication request failed.");
      }

      setLoading(false);

      if (isLogin) {
        localStorage.setItem("skinlense_admin_token", data.token);
        localStorage.setItem("skinlense_admin_user", JSON.stringify(data.admin));
        onLoginSuccess(data.admin);
      } else {
        setSuccessMessage("Admin account registered with password encryption! Please log in.");
        setIsLogin(true);
        setPassword('');
      }
    } catch (err) {
      console.error("Admin Auth Error:", err);
      setError(err.message || "Unable to connect to authentication server.");
      setLoading(false);
    }
  };

  const handleUseDefaultSeed = () => {
    setUsername('admin');
    setPassword('admin123');
    setIsLogin(true);
  };

  return (
    <div className="animate-fade" style={{ maxWidth: '480px', margin: '2.5rem auto' }}>
      <div className="card" style={{ padding: '2rem', boxShadow: '0 10px 25px rgba(13,148,136,0.15)' }}>
        {/* Header Branding */}
        <div className="text-center" style={{ marginBottom: '1.5rem' }}>
          <img 
            src="/logo.png" 
            alt="SkinLense_AI" 
            style={{ height: '48px', width: 'auto', marginBottom: '0.5rem' }} 
          />
          <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0f172a' }}>
            Admin Security Portal
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>
            {isLogin ? 'Sign in to access detection stats & MySQL logs' : 'Register a new encrypted Admin account'}
          </p>
        </div>

        {/* Login / Signup Tab Toggle */}
        <div style={{
          display: 'flex',
          background: '#f1f5f9',
          borderRadius: '10px',
          padding: '0.25rem',
          marginBottom: '1.5rem'
        }}>
          <button
            onClick={() => { setIsLogin(true); setError(null); setSuccessMessage(null); }}
            style={{
              flex: 1,
              padding: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: '700',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              background: isLogin ? '#ffffff' : 'transparent',
              color: isLogin ? '#0d9488' : '#64748b',
              boxShadow: isLogin ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <i className="fa-solid fa-lock" style={{ marginRight: '0.4rem' }}></i> Admin Login
          </button>

          <button
            onClick={() => { setIsLogin(false); setError(null); setSuccessMessage(null); }}
            style={{
              flex: 1,
              padding: '0.5rem',
              fontSize: '0.9rem',
              fontWeight: '700',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              background: !isLogin ? '#ffffff' : 'transparent',
              color: !isLogin ? '#0d9488' : '#64748b',
              boxShadow: !isLogin ? '0 2px 4px rgba(0,0,0,0.05)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <i className="fa-solid fa-user-plus" style={{ marginRight: '0.4rem' }}></i> Admin Signup
          </button>
        </div>

        {error && (
          <div className="badge badge-danger" style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', justifyContent: 'center' }}>
            <i className="fa-solid fa-triangle-exclamation"></i> {error}
          </div>
        )}

        {successMessage && (
          <div className="badge badge-success" style={{ width: '100%', padding: '0.75rem', marginBottom: '1rem', justifyContent: 'center' }}>
            <i className="fa-solid fa-circle-check"></i> {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label className="form-label">
                <i className="fa-solid fa-id-card" style={{ color: '#0d9488' }}></i> Full Name
              </label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Dr. Alex Rivera"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">
              <i className="fa-solid fa-user" style={{ color: '#0d9488' }}></i> {isLogin ? 'Username or Email' : 'Admin Username'}
            </label>
            <input 
              type="text" 
              className="form-input" 
              placeholder={isLogin ? "admin or admin@skinlense.ai" : "admin_username"}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label className="form-label">
                <i className="fa-solid fa-envelope" style={{ color: '#0d9488' }}></i> Admin Email
              </label>
              <input 
                type="email" 
                className="form-input" 
                placeholder="admin@skinlense.ai"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">
              <i className="fa-solid fa-key" style={{ color: '#0d9488' }}></i> Password (Encrypted)
            </label>
            <input 
              type="password" 
              className="form-input" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-lg" 
            style={{ width: '100%', marginTop: '1rem' }} 
            disabled={loading}
          >
            {loading ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i> Authenticating...
              </>
            ) : isLogin ? (
              <>
                <i className="fa-solid fa-right-to-bracket"></i> Login to Admin Dashboard
              </>
            ) : (
              <>
                <i className="fa-solid fa-user-plus"></i> Create Encrypted Admin Account
              </>
            )}
          </button>
        </form>

        {/* Demo Seed Credentials Hint Box */}
        <div style={{
          marginTop: '1.5rem',
          padding: '0.85rem',
          background: '#f8fafc',
          borderRadius: '10px',
          border: '1px dashed #cbd5e1',
          fontSize: '0.8rem',
          color: '#475569'
        }}>
          <div className="flex-between" style={{ marginBottom: '0.2rem' }}>
            <span style={{ fontWeight: '700', color: '#0f172a' }}>
              <i className="fa-solid fa-key" style={{ color: '#0d9488' }}></i> Default Seed Admin Credentials:
            </span>
            <button onClick={handleUseDefaultSeed} className="btn btn-secondary btn-sm" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
              Auto Fill
            </button>
          </div>
          <div><strong>Username:</strong> <code>admin</code></div>
          <div><strong>Password:</strong> <code>admin123</code> (Hashed with Werkzeug scrypt)</div>
        </div>
      </div>
    </div>
  );
};

export default AdminAuth;
