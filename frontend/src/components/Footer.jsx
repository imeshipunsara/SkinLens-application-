import React from 'react';

const Footer = () => {
  return (
    <footer style={{
      background: '#ffffff',
      borderTop: '1px solid #e2e8f0',
      padding: '1.5rem 0',
      marginTop: 'auto',
      color: '#64748b',
      fontSize: '0.85rem'
    }}>
      <div className="container flex-between" style={{ flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <img src="/logo.png" alt="SkinLense_AI" style={{ height: '24px', width: 'auto' }} />
          <span style={{ fontWeight: '700', color: '#0f172a' }}>SkinLense_AI Medical Diagnostics</span>
          <span>&copy; {new Date().getFullYear()}</span>
        </div>

        <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          <span><i className="fa-solid fa-shield-heart" style={{ color: '#0d9488' }}></i> Clinical Decision Support</span>
          <span><i className="fa-solid fa-database" style={{ color: '#06b6d4' }}></i> MySQL DB Connected</span>
          <span><i className="fa-solid fa-microscope" style={{ color: '#10b981' }}></i> AI Vision Models</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
