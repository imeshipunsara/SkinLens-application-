import React from 'react';

const Navbar = ({ activeTab, setActiveTab, apiOnline }) => {
  return (
    <header style={{
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #e2e8f0',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
    }}>
      <div className="container flex-between" style={{ padding: '0.85rem 1rem' }}>
        {/* Brand Logo & Name */}
        <div
          onClick={() => setActiveTab('scan')}
          style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', cursor: 'pointer' }}
        >
          <img
            src="/logo.png"
            alt="SkinLense_AI Logo"
            style={{
              height: '42px',
              width: 'auto',
              objectFit: 'contain',
              filter: 'drop-shadow(0 2px 4px rgba(13,148,136,0.2))'
            }}
          />
          <div>
            <h1 style={{
              fontSize: '1.35rem',
              fontWeight: '800',
              background: 'linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.5px',
              margin: 0
            }}>
              SkinLense_AI
            </h1>
            <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '500' }}>
              Dermatology AI Clinical Assistant
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <button
            onClick={() => setActiveTab('scan')}
            className={`btn ${activeTab === 'scan' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          >
            <i className="fa-solid fa-camera"></i>
            <span>AI Scanner</span>
          </button>

          <button
            onClick={() => setActiveTab('admin')}
            className={`btn ${activeTab === 'admin' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
          >
            <i className="fa-solid fa-chart-line"></i>
            <span>Admin Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('scripts')}
            className={`btn ${activeTab === 'scripts' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            title="Standalone Python Inference Models"
          >
            <i className="fa-solid fa-terminal"></i>
            <span>Model Scripts</span>
          </button>

          {/* Connection Status Badge */}
          <div className={`badge ${apiOnline ? 'badge-success' : 'badge-danger'}`} style={{ marginLeft: '0.5rem' }}>
            <i className={`fa-solid ${apiOnline ? 'fa-circle-check' : 'fa-circle-exclamation'}`}></i>
            <span>{apiOnline ? 'Backend Ready' : 'Connecting...'}</span>
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
